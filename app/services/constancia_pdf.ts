import { fileURLToPath } from 'node:url'
import PDFDocument from 'pdfkit'
import QRCode from 'qrcode'

type Constancia = {
  nombre: string
  documento: string
  evento: string
  cuando: string
  lugar: string | null
  folio: string
  codigo: string
  verificacionUrl?: string
}

const ANCHO = 841.89
const ALTO = 595.28
const NAVY = '#0E2A57'
const ROJO = '#E10613'
const TINTA = '#24344F'
const SUAVE = '#5C6B82'

function marca(nombre: string) {
  return fileURLToPath(new URL(`../../resources/brand/${nombre}`, import.meta.url))
}

function ajustar(doc: PDFKit.PDFDocument, texto: string, maximo: number, inicio: number) {
  let tamano = inicio
  doc.fontSize(tamano)
  while (tamano > 11 && doc.widthOfString(texto) > maximo) {
    tamano -= 0.5
    doc.fontSize(tamano)
  }
  return tamano
}

function centrado(doc: PDFKit.PDFDocument, texto: string, y: number, color: string) {
  doc.fillColor(color).text(texto, 56, y, { width: ANCHO - 112, align: 'center', lineBreak: false })
}

export async function renderConstancia(datos: Constancia) {
  const verificacion =
    datos.verificacionUrl ??
    `https://sinnova-frontend.onrender.com/constancia/verificar?codigo=${encodeURIComponent(datos.codigo)}`
  const qr = await QRCode.toBuffer(verificacion, {
    type: 'png',
    margin: 0,
    width: 240,
    errorCorrectionLevel: 'M',
    color: { dark: NAVY, light: '#F4F7FB' },
  })
  const nombre = datos.nombre.toLocaleUpperCase('es-CO')

  return new Promise<Buffer>((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', layout: 'landscape', margin: 0, compress: false })
    const partes: Buffer[] = []

    doc.on('data', (parte: Buffer) => partes.push(parte))
    doc.on('end', () => resolve(Buffer.concat(partes)))
    doc.on('error', reject)

    doc.rect(0, 0, ANCHO, ALTO).fill('#FFFFFF')
    cintas(doc)
    ondas(doc)
    sello(doc, ANCHO - 78, 36)
    encabezado(doc)
    cuerpo(doc, { ...datos, nombre })
    pie(doc, datos, qr)
    doc.end()
  })
}

function cintas(doc: PDFKit.PDFDocument) {
  doc.save()
  doc.moveTo(0, 0).lineTo(168, 0).lineTo(0, 118).fill(ROJO)
  doc.moveTo(0, 0).lineTo(108, 0).lineTo(0, 82).fill(NAVY)
  doc.moveTo(0, 0).lineTo(42, 0).lineTo(0, 32).fill('#FFFFFF')
  doc.moveTo(ANCHO, ALTO).lineTo(ANCHO - 190, ALTO).lineTo(ANCHO, ALTO - 128).fill(ROJO)
  doc.moveTo(ANCHO, ALTO).lineTo(ANCHO - 118, ALTO).lineTo(ANCHO, ALTO - 84).fill(NAVY)
  doc.restore()
}

function ondas(doc: PDFKit.PDFDocument) {
  doc.save()
  doc.strokeColor('#D5DEEA').lineWidth(1.1).opacity(0.9)
  for (let indice = 0; indice < 4; indice += 1) {
    const y = 430 + indice * 16
    doc.moveTo(36, y).bezierCurveTo(120, y - 18, 210, y + 16, 280, y).stroke()
  }
  for (let indice = 0; indice < 4; indice += 1) {
    const y = 70 + indice * 16
    doc.moveTo(ANCHO - 280, y).bezierCurveTo(ANCHO - 190, y + 16, ANCHO - 110, y - 14, ANCHO - 36, y).stroke()
  }
  doc.restore()
}

function sello(doc: PDFKit.PDFDocument, x: number, y: number) {
  doc.save()
  doc.circle(x, y, 26).fill('#C6A15B')
  doc.circle(x, y, 21).fill(NAVY)
  doc.fillColor('#FFFFFF').font('Helvetica-Bold').fontSize(16)
  doc.text('S', x - 16, y - 7, { width: 32, align: 'center', lineBreak: false })
  doc.moveTo(x - 14, y + 22).lineTo(x - 4, y + 40).lineTo(x + 2, y + 24).fill(ROJO)
  doc.moveTo(x + 14, y + 22).lineTo(x + 4, y + 40).lineTo(x - 2, y + 24).fill('#B90C10')
  doc.restore()
}

function encabezado(doc: PDFKit.PDFDocument) {
  const x = ANCHO / 2 - 78
  doc.roundedRect(x, 28, 30, 30, 7).fill(ROJO)
  doc.fillColor('#FFFFFF').font('Helvetica-Bold').fontSize(16)
  doc.text('S', x, 35, { width: 30, align: 'center', lineBreak: false })
  doc.fillColor(NAVY).font('Helvetica-Bold').fontSize(22)
  doc.text('SINOVA', x + 38, 33, { lineBreak: false })
  doc.font('Helvetica').fontSize(8).fillColor(NAVY)
  doc.text('REGISTRO DE ASISTENCIA', 56, 68, {
    width: ANCHO - 112,
    align: 'center',
    characterSpacing: 1.8,
    lineBreak: false,
  })
}

function cuerpo(
  doc: PDFKit.PDFDocument,
  datos: Constancia & { nombre: string },
) {
  doc.font('Helvetica-Bold').fontSize(32).fillColor(NAVY)
  centrado(doc, 'CERTIFICADO', 92, NAVY)

  const pastilla = 168
  const izquierda = (ANCHO - pastilla) / 2
  doc.roundedRect(izquierda, 132, pastilla, 20, 10).fill(ROJO)
  doc.moveTo(70, 142).lineTo(izquierda - 12, 142).lineWidth(1.4).strokeColor(ROJO).stroke()
  doc.moveTo(izquierda + pastilla + 12, 142).lineTo(ANCHO - 70, 142).stroke()
  doc.font('Helvetica-Bold').fontSize(9).fillColor('#FFFFFF')
  doc.text('DE PARTICIPACIÓN', izquierda, 137, { width: pastilla, align: 'center', lineBreak: false })

  doc.font('Helvetica').fontSize(11)
  centrado(doc, 'Se deja constancia de que', 164, SUAVE)

  doc.font('Helvetica-Bold')
  const tamano = ajustar(doc, datos.nombre, ANCHO - 160, 20)
  doc.fontSize(tamano)
  centrado(doc, datos.nombre, 186, NAVY)
  doc.moveTo(ANCHO / 2 - 170, 214).lineTo(ANCHO / 2 + 170, 214).lineWidth(1).strokeColor('#D5DDE8').stroke()

  doc.font('Helvetica').fontSize(11)
  centrado(doc, datos.documento, 222, TINTA)
  centrado(doc, 'participó en', 244, SUAVE)

  doc.font('Helvetica-Bold')
  const evento = ajustar(doc, datos.evento, ANCHO - 160, 18)
  doc.fontSize(evento)
  centrado(doc, datos.evento, 264, NAVY)

  const detalle = datos.lugar ? `${datos.cuando}   |   ${datos.lugar}` : datos.cuando
  doc.font('Helvetica').fontSize(11)
  centrado(doc, detalle, 296, TINTA)
}

function pie(doc: PDFKit.PDFDocument, datos: Constancia, qr: Buffer) {
  const x = 48
  const y = 338
  const ancho = ANCHO - 96
  doc.roundedRect(x, y, ancho, 92, 14).fill('#F4F7FB')
  doc.circle(x + 28, y + 32, 12).fill(NAVY)
  doc.strokeColor('#FFFFFF').lineWidth(1.6)
  doc.moveTo(x + 22, y + 32).lineTo(x + 26, y + 37).lineTo(x + 35, y + 27).stroke()
  doc.fillColor(NAVY).font('Helvetica-Bold').fontSize(11)
  doc.text(`Folio: ${datos.folio}`, x + 48, y + 22, { lineBreak: false })
  doc.font('Helvetica').fontSize(8).fillColor(TINTA)
  doc.text(`Código de verificación: ${datos.codigo}`, x + 48, y + 42, {
    width: ancho - 150,
    lineBreak: false,
  })
  doc.image(qr, x + ancho - 78, y + 14, { width: 64, height: 64 })

  try {
    doc.image(marca('sindesena-cauca.png'), 56, 452, { height: 34 })
  } catch {
    /* la constancia sigue siendo válida si falta el archivo */
  }
  try {
    doc.image(marca('logo-fabrica.png'), ANCHO - 230, 456, { height: 30 })
  } catch {
    /* la constancia sigue siendo válida si falta el archivo */
  }
  doc.font('Helvetica').fontSize(8).fillColor('#7C8AA0')
  doc.text('SINOVA  ·  Tecnología que conecta', 56, 508, {
    width: ANCHO - 112,
    align: 'center',
    lineBreak: false,
  })
}
