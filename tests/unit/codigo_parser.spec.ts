import { test } from '@japa/runner'
import { interpretarCodigo } from '#services/codigo_parser'
import { parseLecturaCedula } from '#services/cedula_parser'

test.group('Lector universal', () => {
  test('conserva la cédula vieja', ({ assert }) => {
    const chars = Array.from({ length: 180 }, () => '\0')
    const put = (index: number, value: string) => {
      for (const [offset, char] of [...value].entries()) chars[index + offset] = char
    }
    put(24, 'PubDSK_1')
    put(48, '0012345678')
    put(58, 'GARCIA')
    put(81, 'LOPEZ')
    put(104, 'JUAN')
    put(127, 'CARLOS')
    put(151, 'M')
    put(152, '1990')
    put(156, '03')
    put(158, '15')

    const lectura = interpretarCodigo(chars.join(''), 'PDF417')
    assert.equal(lectura.formato, 'PDF417')
    assert.equal(lectura.cedula?.numeroDocumento, '12345678')
    assert.equal(lectura.cedula?.nombres, 'JUAN CARLOS')
    assert.isTrue(lectura.puedeCrearPersona)
    assert.isFalse(lectura.esCedulaOpaca)
    assert.include(lectura.claves, '12345678')
    assert.notInclude(lectura.claves.join(' '), 'PUBDSK')
  })

  test('conserva la cédula nueva', ({ assert }) => {
    const raw = [
      'ICCOL000000000011001<<<<<<<<<<<',
      '9003151M3001011COL1002003001<0',
      'GARCIA<LOPEZ<<JUAN<CARLOS<<<<<<',
    ].join('\n')

    const lectura = interpretarCodigo(raw)
    assert.equal(lectura.formato, 'MRZ')
    assert.deepEqual(parseLecturaCedula(raw)?.numeroDocumento, '1002003001')
    assert.equal(lectura.cedula?.numeroDocumento, '1002003001')
    assert.isTrue(lectura.puedeCrearPersona)
  })

  test('normaliza un CODE 128 sin confundirlo con una cédula', ({ assert }) => {
    const lectura = interpretarCodigo('carnet-12345678', 'Code128')
    assert.equal(lectura.formato, 'CODE_128')
    assert.include(lectura.claves, 'CARNET-12345678')
    assert.include(lectura.claves, 'CARNET12345678')
    assert.deepEqual(lectura.numeros, [])
    assert.isFalse(lectura.puedeCrearPersona)
  })

  test('reconoce los formatos pedidos', ({ assert }) => {
    const formatos = [
      ['PDF417', 'PDF417'],
      ['QRCode', 'QR_CODE'],
      ['Code39', 'CODE_39'],
      ['EAN-13', 'EAN_13'],
      ['EAN-8', 'EAN_8'],
      ['ITF', 'ITF'],
      ['Codabar', 'CODABAR'],
      ['UPC-A', 'UPC_A'],
      ['UPC-E', 'UPC_E'],
      ['DataMatrix', 'DATA_MATRIX'],
      ['Aztec', 'AZTEC'],
    ] as const

    for (const [entrada, esperado] of formatos) {
      assert.equal(interpretarCodigo('CODIGO-INSTITUCIONAL', entrada).formato, esperado)
    }
  })

  test('un número de documento sigue siendo buscable', ({ assert }) => {
    const lectura = interpretarCodigo('001099888777')
    assert.include(lectura.numeros, '1099888777')
    assert.include(lectura.claves, '1099888777')
    assert.isFalse(lectura.puedeCrearPersona)
  })

  test('extrae un identificador desde un QR con enlace', ({ assert }) => {
    const lectura = interpretarCodigo('https://sena.edu.co/carnet/ABC12345?id=EMP-55', 'QRCode')
    assert.equal(lectura.formato, 'QR_CODE')
    assert.include(lectura.claves, 'ABC12345')
    assert.include(lectura.claves, 'EMP-55')
  })
})
