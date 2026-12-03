import {
  numerosMrz,
  pareceMrz,
  pareceSerialReverso,
  parseLecturaCedula,
  type ParsedCedula,
} from '#services/cedula_parser'

export type LecturaCodigo = {
  formato: string
  contenido: string
  visible: string
  clavePrincipal: string
  claves: string[]
  numeros: string[]
  cedula: ParsedCedula | null
  esCedulaOpaca: boolean
  esIlegible: boolean
  puedeCrearPersona: boolean
}

const ALIAS: Record<string, string> = {
  PDF417: 'PDF417',
  QRCODE: 'QR_CODE',
  MICROQRCODE: 'QR_CODE',
  RMQRCODE: 'QR_CODE',
  AZTEC: 'AZTEC',
  DATAMATRIX: 'DATA_MATRIX',
  MAXICODE: 'MAXICODE',
  CODE128: 'CODE_128',
  CODE39: 'CODE_39',
  CODE93: 'CODE_93',
  CODABAR: 'CODABAR',
  EAN13: 'EAN_13',
  EAN8: 'EAN_8',
  ITF: 'ITF',
  UPCA: 'UPC_A',
  UPCE: 'UPC_E',
  DATABAR: 'DATABAR',
  DATABAREXPANDED: 'DATABAR_EXPANDED',
  DATABARLIMITED: 'DATABAR_LIMITED',
  MRZ: 'MRZ',
  DESCONOCIDO: 'DESCONOCIDO',
}

export function canonFormato(formato: string | null | undefined, contenido: string) {
  const clave = (formato ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '')
  if (clave && ALIAS[clave]) return ALIAS[clave]
  if (contenido.includes('PubDSK_')) return 'PDF417'
  if (pareceMrz(contenido)) return 'MRZ'
  if (pareceSerialReverso(contenido)) return 'SERIAL_REVERSO'
  if (clave) return clave.slice(0, 40)
  return 'DESCONOCIDO'
}

function normalizar(valor: string) {
  return valor.replace(/\0/g, ' ').replace(/\s+/g, ' ').trim().toUpperCase()
}

function pareceBasura(raw: string) {
  let raros = 0
  for (const ch of raw) {
    const code = ch.charCodeAt(0)
    if (code < 32 && code !== 9 && code !== 10 && code !== 13) {
      raros++
      continue
    }
    if (code > 126 && !'ÁÉÍÓÚÑáéíóúñ'.includes(ch)) raros++
  }
  if (raros >= 8) return true
  return raros >= 3 && raros / Math.max(raw.length, 1) > 0.12
}

function nombreReal(valor: string | null | undefined) {
  if (!valor) return false
  return (
    /^[A-Za-zÁÉÍÓÚÑáéíóúñ ]+$/.test(valor) &&
    valor.replace(/[^A-Za-zÁÉÍÓÚÑáéíóúñ]/g, '').length >= 2
  )
}

/**
 * El lector de la puerta cierra cédula, carné y QR con un punto.
 * Ese punto no hace parte del código. En un PDF417 sí puede ser un byte del documento.
 */
function sinSufijoLector(raw: string) {
  if (raw.includes('\0') || raw.includes('PubDSK_')) return raw
  return raw.replace(/[\r\n]+$/g, '').replace(/(?:\.[ \t]*)+$/g, '').trimEnd()
}

function numeroPlano(raw: string) {
  const limpio = raw.replace(/\0/g, '').trim()
  const esNumero =
    /^(?:CC|CE|PA|PPT|TI)[\s:.\-]*[\d\s.\-_/]+$/i.test(limpio) || /^[\d\s.\-_/]+$/.test(limpio)
  if (!esNumero) return null

  const digitos = limpio
    .replace(/^(?:CC|CE|PA|PPT|TI)[\s:.\-]*/i, '')
    .replace(/[\s.\-_/]/g, '')
    .replace(/^0+/, '')

  return /^\d{5,20}$/.test(digitos) ? digitos : null
}

function agregarClave(claves: Set<string>, valor: string) {
  const limpio = valor.trim().toUpperCase()
  if (limpio.length < 1 || limpio.length > 500) return
  claves.add(limpio)
}

function clavesDeUrl(valor: string, claves: Set<string>) {
  let url: URL
  try {
    url = new URL(valor.trim())
  } catch {
    return
  }

  const ultimo = decodeURIComponent(url.pathname.split('/').filter(Boolean).pop() ?? '')
  if (ultimo.length >= 4 && !/\.(?:html?|php|png|jpe?g|svg|pdf)$/i.test(ultimo)) {
    agregarClave(claves, ultimo)
  }

  for (const item of url.searchParams.values()) {
    const limpio = item.trim()
    if (limpio.length >= 4 && limpio.length <= 120) agregarClave(claves, limpio)
  }
}

function visibleDe(raw: string, cedula: ParsedCedula | null, identidad: boolean) {
  if (
    identidad &&
    cedula?.numeroDocumento &&
    (raw.includes('PubDSK_') || raw.includes('\0') || pareceMrz(raw) || pareceSerialReverso(raw))
  ) {
    return cedula.numeroDocumento
  }

  const texto = raw
    .replace(/\0/g, ' ')
    .replace(/[\u0001-\u001F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

  if (!texto) return cedula?.numeroDocumento ?? 'Código sin texto'
  return texto.length > 300 ? `${texto.slice(0, 300)}…` : texto
}

/**
 * Identifica el formato, conserva el contenido y prepara las claves con las
 * que se busca a la persona. Una cédula estructurada sigue interpretándose
 * como documento. Un carné u otro código no se parte para adivinar la cédula.
 */
export function interpretarCodigo(entrada: string, formato?: string | null): LecturaCodigo {
  const raw = sinSufijoLector(entrada)
  const contenido = raw.replace(/\0/g, '').trim().slice(0, 2000)
  const cedula = parseLecturaCedula(raw)
  const serial = pareceSerialReverso(raw)
  const identidad =
    raw.includes('PubDSK_') ||
    pareceMrz(raw) ||
    serial ||
    Boolean(cedula?.nombres && cedula?.apellidos)
  const plano = numeroPlano(raw)
  const numeros = new Set<string>()

  if ((identidad || serial) && cedula?.numeroDocumento) numeros.add(cedula.numeroDocumento)
  if (pareceMrz(raw)) {
    for (const numero of numerosMrz(raw)) numeros.add(numero)
  }
  if (plano) {
    numeros.add(plano)
    const compacto = contenido.replace(/^(?:CC|CE|PA|PPT|TI)[\s:.\-]*/i, '').replace(/[^\d]/g, '')
    if (/^\d{5,20}$/.test(compacto)) numeros.add(compacto)
  }

  const claves = new Set<string>()
  const basura = pareceBasura(raw)
  const binario = raw.includes('PubDSK_') || raw.includes('\0') || pareceMrz(raw) || serial || basura
  const normalizado = normalizar(contenido)

  if (!binario && normalizado) {
    agregarClave(claves, normalizado)
    agregarClave(claves, normalizado.replace(/[\s\-–—_/\\|.]+/g, ''))
    clavesDeUrl(contenido, claves)
  }

  for (const numero of numeros) {
    agregarClave(claves, numero)
    agregarClave(claves, `DOC:${numero}`)
  }

  const esIlegible = basura && !cedula
  const clavePrincipal = claves.has(normalizado)
    ? normalizado
    : cedula?.numeroDocumento
      ? `DOC:${cedula.numeroDocumento}`
      : esIlegible
        ? ''
        : normalizado.slice(0, 500)

  if (clavePrincipal) agregarClave(claves, clavePrincipal)

  return {
    formato: canonFormato(formato, raw),
    contenido,
    visible: visibleDe(raw, cedula, identidad),
    clavePrincipal,
    claves: [...claves],
    numeros: [...numeros],
    cedula,
    esCedulaOpaca: (raw.includes('PubDSK_') || pareceMrz(raw)) && !cedula,
    esIlegible,
    puedeCrearPersona: nombreReal(cedula?.nombres) && nombreReal(cedula?.apellidos),
  }
}
