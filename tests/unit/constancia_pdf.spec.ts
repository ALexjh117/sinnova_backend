import { test } from '@japa/runner'
import { renderConstancia } from '#services/constancia_pdf'

test.group('Constancia en PDF', () => {
  test('deja el nombre y el evento dentro del archivo', async ({ assert }) => {
    const archivo = await renderConstancia({
      nombre: 'LUIS ANDRES GARCIA LOPEZ',
      documento: 'CC 1099888777',
      evento: 'Evento sindical',
      cuando: '2026-11-21 de 08:00 a 12:00',
      lugar: 'Auditorio',
      folio: '2026-1-0001',
      codigo: 'abc123',
    })

    const texto = archivo.toString('latin1').toLowerCase()
    const hex = (valor: string) => Buffer.from(valor, 'latin1').toString('hex')
    assert.equal(archivo.subarray(0, 5).toString(), '%PDF-')
    assert.include(texto, hex('LUIS ANDRES GARCIA LOPEZ'))
    assert.include(texto, hex('2026-1-0001'))
  })
})