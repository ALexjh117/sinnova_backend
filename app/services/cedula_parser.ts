export type ParsedCedula = {
  numeroDocumento: string
  nombres: string | null
  apellidos: string | null
  sexo: string | null
  fechaNacimiento: string | null
}

const DOCUMENT = /^\d{6,12}$/

function texto(valor: string | null) {
  if (!valor) return null
  const limpio = valor
    .replace(/\0/g, ' ')
    .replace(/[\u0001-\u001F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 120)
  return limpio || null
}

function identidad(
  numeroDocumento: string,
  nombres: string | null,
  apellidos: string | null,
  sexo: string | null = null,
  fechaNacimiento: string | null = null
): ParsedCedula {
  return {
    numeroDocumento: numeroDocumento.replace(/\0/g, '').trim(),
    nombres: texto(nombres),
    apellidos: texto(apellidos),
    sexo: sexo === 'M' || sexo === 'F' ? sexo : null,
    fechaNacimiento,
  }
}

function namesFromTokens(tokens: string[]): Pick<ParsedCedula, 'nombres' | 'apellidos'> {
  if (tokens.length >= 3) {
    return {
      apellidos: tokens.slice(0, 2).join(' '),
      nombres: tokens.slice(2).join(' '),
    }
  }

  if (tokens.length === 2) {
    return { apellidos: tokens[0], nombres: tokens[1] }
  }

  if (tokens.length === 1) {
    return { apellidos: tokens[0], nombres: null }
  }

  return { apellidos: null, nombres: null }
}

function esTextoPlano(text: string) {
  for (const ch of text) {
    const code = ch.charCodeAt(0)
    if (code === 9 || code === 10 || code === 13) continue
    if (code >= 32 && code <= 126) continue
    if ('ÁÉÍÓÚÑáéíóúñ'.includes(ch)) continue
    return false
  }
  return true
}

function letterTokens(value: string) {
  return value
    .replace(/\0/g, ' ')
    .replace(/<+/g, ' ')
    .split(/\s+/)
    .map((token) => token.replace(/[^A-Za-zÁÉÍÓÚÑáéíóúñ]/g, ''))
    .filter((token) => token.length >= 2)
}

function campo(raw: string, start: number, end: number) {
  return raw
    .slice(start, end)
    .replace(/\0/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function nombreLimpio(value: string) {
  return value
    .replace(/<+/g, ' ')
    .replace(/[^A-Za-zÁÉÍÓÚÑáéíóúñ ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function documentoLimpio(value: string) {
  const numero = value.replace(/\D/g, '').replace(/^0+/, '')
  return DOCUMENT.test(numero) ? numero : null
}

function fechaIso(anio: string, mes: string, dia: string) {
  if (!/^\d{4}$/.test(anio) || !/^\d{2}$/.test(mes) || !/^\d{2}$/.test(dia)) return null
  const year = Number(anio)
  const month = Number(mes)
  const day = Number(dia)
  if (year < 1900 || year > 2100 || month < 1 || month > 12 || day < 1 || day > 31) return null
  const fecha = new Date(Date.UTC(year, month - 1, day))
  if (fecha.getUTCFullYear() !== year || fecha.getUTCMonth() !== month - 1 || fecha.getUTCDate() !== day) {
    return null
  }
  return `${anio}-${mes}-${dia}`
}

function mejorNombre(raw: string) {
  const regex = /([A-Z]+(?:<[A-Z]+)*)<<([A-Z]+(?:<[A-Z]+)*)/g
  let mejor: RegExpMatchArray | null = null
  let puntaje = 0

  const normalizado = raw
    .toUpperCase()
    .replace(/[«‹]/g, '<')
    .replace(/[^A-Z0-9<\n\r ]+/g, ' ')
    .replace(/\s*<\s*<\s*/g, '<<')
    .replace(/[ \t]+/g, '<')
    .replace(/<{3,}/g, '<<')

  for (const linea of normalizado.split(/\r?\n/)) {
    for (const match of linea.matchAll(regex)) {
      const letras = (match[1] + match[2]).replace(/</g, '').length
      if (letras > puntaje) {
        puntaje = letras
        mejor = match
      }
    }
  }

  return puntaje >= 8 ? mejor : null
}

/** TD1 colombiano: corrige OCR típico en la cabecera ICCOL / I<COL. */
function compactMrz(raw: string) {
  return raw
    .toUpperCase()
    .replace(/[«‹]/g, '<')
    .replace(/[^A-Z0-9<]/g, '')
    .replace(/ICCO[I1]/g, 'ICCOL')
    .replace(/I<CO[I1]/g, 'I<COL')
}

function fechaCorta(yymmdd: string) {
  const anioCorto = Number(yymmdd.slice(0, 2))
  const siglo = anioCorto > new Date().getFullYear() % 100 ? 1900 : 2000
  return fechaIso(String(siglo + anioCorto), yymmdd.slice(2, 4), yymmdd.slice(4, 6))
}

function esColaPdf417(parte: string) {
  return /^[MF](?:19|20)\d{6}/.test(parte)
}

function datosColaPdf417(parte: string) {
  const sexo = parte[0] === 'M' || parte[0] === 'F' ? parte[0] : null
  const fecha = parte.match(/(19|20)(\d{2})(\d{2})(\d{2})/)
  return {
    sexo,
    fechaNacimiento: fecha ? fechaIso(`${fecha[1]}${fecha[2]}`, fecha[3], fecha[4]) : null,
  }
}

/**
 * PDF417 del reverso de la cédula amarilla. Con el relleno nulo completo, los
 * campos van en posiciones fijas. Si el lector comprime esos nulos, quedan
 * separados por un byte nulo y el número va pegado al primer apellido.
 */
function parsePdf417(raw: string): ParsedCedula | null {
  const texto = raw.replaceAll('\uFFFD', '\0')
  const mark = texto.indexOf('PubDSK_')
  if (mark < 0) return null

  if (texto.length >= mark + 136) {
    const fijo = parsePdf417Fijo(texto, mark)
    if (fijo) return fijo
  }

  return parsePdf417PorNulos(texto)
}

function parsePdf417Fijo(raw: string, mark: number): ParsedCedula | null {
  const numero = documentoLimpio(campo(raw, mark + 24, mark + 34))
  if (!numero) return null

  const apellido1 = nombreLimpio(campo(raw, mark + 34, mark + 56))
  const apellido2 = nombreLimpio(campo(raw, mark + 57, mark + 80))
  const nombre1 = nombreLimpio(campo(raw, mark + 80, mark + 103))
  const nombre2 = nombreLimpio(campo(raw, mark + 103, mark + 126))
  const sexo = campo(raw, mark + 127, mark + 128)
  const nacimiento = fechaIso(
    campo(raw, mark + 128, mark + 132),
    campo(raw, mark + 132, mark + 134),
    campo(raw, mark + 134, mark + 136)
  )

  return identidad(
    numero,
    [nombre1, nombre2].filter(Boolean).join(' ') || null,
    [apellido1, apellido2].filter(Boolean).join(' ') || null,
    sexo === 'M' || sexo === 'F' ? sexo : null,
    nacimiento
  )
}

function parsePdf417PorNulos(raw: string): ParsedCedula | null {
  const partes = raw
    .split(/\0+/)
    .map((parte) => parte.trim())
    .filter(Boolean)
  const indice = partes.findIndex((parte) => /\d{6,12}[A-Za-zÁÉÍÓÚÑ]/.test(parte) || /^\d{6,12}$/.test(parte))
  if (indice < 0) return null

  const bloque = partes[indice]
  const corte = bloque.search(/[A-Za-zÁÉÍÓÚÑ]/)
  const numero =
    corte >= 0 ? documentoLimpio(bloque.slice(0, corte)) : documentoLimpio(bloque)
  if (!numero) return null

  const apellido1 = corte >= 0 ? nombreLimpio(bloque.slice(corte)) : ''
  const siguientes = partes.slice(indice + 1)
  const colaIndice = siguientes.findIndex((parte) => esColaPdf417(parte))
  const nombres = (colaIndice < 0 ? siguientes : siguientes.slice(0, colaIndice))
    .map((parte) => nombreLimpio(parte))
    .filter(Boolean)

  if (!apellido1 || nombres.length === 0) {
    return identidad(numero, null, apellido1 || null)
  }

  const cola = colaIndice < 0 ? '' : siguientes[colaIndice]
  const { sexo, fechaNacimiento } = datosColaPdf417(cola)
  const apellido2 = nombres.length > 1 ? nombres[0] : ''
  const nombresPersona = (nombres.length > 1 ? nombres.slice(1) : nombres).join(' ')

  return identidad(numero, nombresPersona, [apellido1, apellido2].filter(Boolean).join(' '), sexo, fechaNacimiento)
}

/**
 * Línea impresa bajo el PDF417 de la cédula amarilla, p. ej.:
 * P-1200100-37137222-M-1065574383-20050519
 * P/A/R = emisión, luego códigos de producción, sexo, NUIP y fecha de lote.
 * La fecha final NO es la de nacimiento; solo usamos sexo y documento.
 */
function compactSerialReverso(raw: string) {
  return raw
    .toUpperCase()
    .replace(/[–—]/g, '-')
    .replace(/[^A-Z0-9-]/g, '')
}

export function pareceSerialReverso(raw: string) {
  const compact = compactSerialReverso(raw)
  return (
    /^[PAR]-?\d/.test(compact) &&
    /[MF]-?\d{6,12}-?(?:19|20)\d{6}/.test(compact)
  )
}

function parseSerialReverso(raw: string): ParsedCedula | null {
  const compact = compactSerialReverso(raw)
  const estricto = compact.match(
    /^[PAR]-?\d{4,12}-?\d{4,12}-?([MF])-?(\d{6,12})-?((?:19|20)\d{6})$/
  )
  if (estricto) {
    const numero = documentoLimpio(estricto[2])
    if (!numero) return null
    return identidad(numero, null, null, estricto[1], null)
  }

  // OCR con basura alrededor: …M-1065574383-20050519…
  if (!/^[PAR]/.test(compact) && !/\d{4,}[PAR]/.test(compact)) return null
  const suelto = compact.match(/([MF])-?(\d{6,12})-?((?:19|20)\d{6})/)
  if (!suelto) return null
  const numero = documentoLimpio(suelto[2])
  if (!numero) return null
  return identidad(numero, null, null, suelto[1], null)
}

/**
 * Tres líneas del reverso de la cédula nueva (TD1).
 * Línea 1: número del documento tras COL.
 * Línea 2: fecha, sexo y NUIP opcional tras COL (el que suele usarse en Colombia).
 * Línea 3: apellidos << nombres.
 */
function parseMrz(raw: string): ParsedCedula | null {
  const compact = compactMrz(raw)
  const nombresMatch = mejorNombre(raw)
  if (!nombresMatch) return null

  const linea1 = compact.match(/I[C<]COL([0-9O]{6,9})/)
  const datos = compact.match(/(\d{6})[0-9O]([MF<])(\d{6})[0-9O]COL([0-9O<]{6,})/)

  const numeroLinea1 = linea1 ? documentoLimpio(linea1[1].replaceAll('O', '0')) : null
  const cola = (datos?.[4] ?? '').replaceAll('O', '0').replaceAll('<', '')
  const numeroLinea2 = documentoLimpio(cola.length >= 11 ? cola.slice(0, -1) : cola)
  // Preferir NUIP de línea 2 cuando la línea 1 quedó muy corta (ceros de relleno).
  const numero =
    numeroLinea2 && (!numeroLinea1 || numeroLinea1.length < 6 || numeroLinea2.length > numeroLinea1.length)
      ? numeroLinea2
      : (numeroLinea1 ?? numeroLinea2)

  const apellidos = nombreLimpio(nombresMatch[1])
  const nombres = nombreLimpio(nombresMatch[2])
  if (!numero || !apellidos || !nombres) return null

  const sexo = datos?.[2]
  return identidad(
    numero,
    nombres,
    apellidos,
    sexo === 'M' || sexo === 'F' ? sexo : null,
    datos ? fechaCorta(datos[1]) : null
  )
}

export function pareceMrz(raw: string) {
  const compact = compactMrz(raw)
  return (
    compact.includes('ICCOL') ||
    compact.includes('I<COL') ||
    (compact.includes('<<') && /\d{6}\d[MF<]\d{6}/.test(compact))
  )
}

/** Números útiles del MRZ para buscar persona (línea 1 y opcional de línea 2). */
export function numerosMrz(raw: string) {
  const compact = compactMrz(raw)
  const hallados = new Set<string>()
  const linea1 = compact.match(/I[C<]COL([0-9O]{6,9})/)
  if (linea1) {
    const numero = documentoLimpio(linea1[1].replaceAll('O', '0'))
    if (numero) hallados.add(numero)
  }
  const datos = compact.match(/(\d{6})[0-9O]([MF<])(\d{6})[0-9O]COL([0-9O<]{6,})/)
  if (datos) {
    const cola = datos[4].replaceAll('O', '0').replaceAll('<', '')
    const numero = documentoLimpio(cola.length >= 11 ? cola.slice(0, -1) : cola)
    if (numero) hallados.add(numero)
  }
  return [...hallados]
}

/**
 * Lee el reverso de la cédula. Acepta el PDF417 de la cédula vieja, las tres
 * líneas de la cédula nueva, la línea P-/A-/R- bajo el PDF417, el número solo
 * y un texto con apellidos y nombres.
 */
export function parseLecturaCedula(raw: string): ParsedCedula | null {
  const text = raw.trim()
  if (!text) return null

  if (text.includes('PubDSK_')) return parsePdf417(text)
  if (pareceMrz(text)) return parseMrz(text)
  if (pareceSerialReverso(text)) return parseSerialReverso(text)
  if (!esTextoPlano(text)) return null

  if (DOCUMENT.test(text)) return identidad(text, null, null)

  const parts = text
    .split(/[|;]/)
    .map((part) => part.trim())
    .filter(Boolean)

  if (parts.length >= 2 && DOCUMENT.test(parts[0])) {
    const names = namesFromTokens(parts.slice(1))
    return identidad(parts[0], names.nombres, names.apellidos)
  }

  const document = text.match(/(?:^|\D)(\d{6,12})(?=\D|$)/)
  if (!document) return null

  const rest = text.replace(document[1], ' ')
  const names = namesFromTokens(letterTokens(rest))
  return identidad(document[1], names.nombres, names.apellidos)
}
