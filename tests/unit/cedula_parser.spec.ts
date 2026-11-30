import { test } from '@japa/runner'
import { interpretarCodigo } from '#services/codigo_parser'
import { parseLecturaCedula } from '#services/cedula_parser'

function pdf417() {
  const bytes = Array.from({ length: 160 }, () => '\0')
  const put = (start: number, value: string) => {
    for (let index = 0; index < value.length; index++) bytes[start + index] = value[index]
  }

  put(0, 'PubDSK_1')
  put(24, '0001234567')
  put(34, 'GARCIA')
  put(57, 'LOPEZ')
  put(80, 'ANA')
  put(103, 'MARIA')
  put(127, 'F')
  put(128, '19900115')
  return bytes.join('')
}

test.group('lectura de cédula', () => {
  test('lee el nombre en el pdf417', ({ assert }) => {
    const cedula = parseLecturaCedula(pdf417())

    assert.equal(cedula?.numeroDocumento, '1234567')
    assert.equal(cedula?.nombres, 'ANA MARIA')
    assert.equal(cedula?.apellidos, 'GARCIA LOPEZ')

    const lectura = interpretarCodigo(pdf417(), 'PDF417')
    assert.isFalse(lectura.esIlegible)
    assert.isTrue(lectura.puedeCrearPersona)
    assert.include(lectura.numeros, '1234567')
  })

  test('no convierte bytes dañados en una persona', ({ assert }) => {
    const basura = 'µ:ú&¦d X^yfmÖXB )¼À 0000000102'

    assert.isNull(parseLecturaCedula(basura))

    const lectura = interpretarCodigo(basura, 'PDF417')
    assert.isTrue(lectura.esIlegible)
    assert.isFalse(lectura.puedeCrearPersona)
    assert.deepEqual(lectura.numeros, [])
    assert.deepEqual(lectura.claves, [])
  })

  test('sigue leyendo un número con nombre en texto', ({ assert }) => {
    const cedula = parseLecturaCedula('1234567890 GARCIA LOPEZ ANA')

    assert.equal(cedula?.numeroDocumento, '1234567890')
    assert.equal(cedula?.apellidos, 'GARCIA LOPEZ')
    assert.equal(cedula?.nombres, 'ANA')
  })
})
