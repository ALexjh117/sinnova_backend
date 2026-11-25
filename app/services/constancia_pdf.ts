import PDFDocument from 'pdfkit'

type Constancia = {
  nombre: string
  documento: string
  evento: string
  cuando: string
  lugar: string | null
  folio: string
  codigo: string
}

export function renderConstancia(datos: Constancia) {
  return new Promise<Buffer>((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', margin: 64, compress: false })
    const partes: Buffer[] = []

    doc.on('data', (parte: Buffer) => partes.push(parte))
    doc.on('end', () => resolve(Buffer.concat(partes)))
    doc.on('error', reject)

    doc.fontSize(22).text('Constancia de participación', { align: 'center' })
    doc.moveDown(1.4)
    doc.fontSize(12).text('Se deja constancia de que', { align: 'center' })
    doc.moveDown(0.6)
    doc.fontSize(18).text(datos.nombre, { align: 'center' })
    doc.moveDown(0.3)
    doc.fontSize(12).text(datos.documento, { align: 'center' })
    doc.moveDown(1.2)
    doc.text('participó en', { align: 'center' })
    doc.moveDown(0.5)
    doc.fontSize(16).text(datos.evento, { align: 'center' })
    doc.moveDown(0.8)
    doc.fontSize(12).text(datos.cuando, { align: 'center' })
    if (datos.lugar) {
      doc.moveDown(0.3)
      doc.text(datos.lugar, { align: 'center' })
    }
    doc.moveDown(2)
    doc.fontSize(11).text(`Folio ${datos.folio}`, { align: 'center' })
    doc.moveDown(0.3)
    doc.text(`Código de verificación ${datos.codigo}`, { align: 'center' })

    doc.end()
  })
}
