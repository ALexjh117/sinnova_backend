import { test } from '@japa/runner'
import { parseLecturaCedula } from '#services/cedula_parser'

function pdf417Vieja() {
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
  return chars.join('')
}

const vacio = { sexo: null, fechaNacimiento: null }

test.group('Lectura de cédula', () => {
  test('acepta el número solo', ({ assert }) => {
    assert.deepEqual(parseLecturaCedula('1234567890'), {
      numeroDocumento: '1234567890',
      nombres: null,
      apellidos: null,
      ...vacio,
    })
  })

  test('separa campos con barra', ({ assert }) => {
    assert.deepEqual(parseLecturaCedula('1234567890|GARCIA LOPEZ|JUAN CARLOS'), {
      numeroDocumento: '1234567890',
      apellidos: 'GARCIA LOPEZ',
      nombres: 'JUAN CARLOS',
      ...vacio,
    })
  })

  test('lee apellidos y nombres junto al número', ({ assert }) => {
    assert.deepEqual(parseLecturaCedula('1234567890GARCIA<LOPEZ<<JUAN<CARLOS'), {
      numeroDocumento: '1234567890',
      apellidos: 'GARCIA LOPEZ',
      nombres: 'JUAN CARLOS',
      ...vacio,
    })
  })

  test('separa el nombre cuando el lector comprime los bytes nulos', ({ assert }) => {
    const lectura = ['PubDSK_1', '\0', '0012345678GARCIA', '\0', 'LOPEZ', '\0', 'JUAN', '\0', 'CARLOS', '\0', 'M19900315'].join(
      ''
    )

    assert.deepEqual(parseLecturaCedula(lectura), {
      numeroDocumento: '12345678',
      apellidos: 'GARCIA LOPEZ',
      nombres: 'JUAN CARLOS',
      sexo: 'M',
      fechaNacimiento: '1990-03-15',
    })
  })

  test('lee el código del reverso de la cédula vieja', ({ assert }) => {
    assert.deepEqual(parseLecturaCedula(pdf417Vieja()), {
      numeroDocumento: '12345678',
      apellidos: 'GARCIA LOPEZ',
      nombres: 'JUAN CARLOS',
      sexo: 'M',
      fechaNacimiento: '1990-03-15',
    })
  })

  test('tolera la lectura borrosa de las tres líneas', ({ assert }) => {
    const lectura =
      'ICCOLO000000000011001<<<C<C<<CCCLKL 9003151M3001011C0L1002003001<2 GARCIA<LOPEZ<<JUAN<CARLOS'

    assert.deepEqual(parseLecturaCedula(lectura), {
      numeroDocumento: '1002003001',
      apellidos: 'GARCIA LOPEZ',
      nombres: 'JUAN CARLOS',
      sexo: 'M',
      fechaNacimiento: '1990-03-15',
    })
  })

  test('no pega al nombre la basura de las líneas vecinas', ({ assert }) => {
    const lectura = [
      'me',
      'ICCOL000000000011001 <cecceeess',
      '9003151M3001011C0L1002003001<2 Ee',
      'GARCIA<LOPEZ<<JUAN<CARLOS bss',
      '| Ee',
    ].join('\n')

    assert.deepEqual(parseLecturaCedula(lectura), {
      numeroDocumento: '1002003001',
      apellidos: 'GARCIA LOPEZ',
      nombres: 'JUAN CARLOS',
      sexo: 'M',
      fechaNacimiento: '1990-03-15',
    })
  })

  test('lee las tres líneas del reverso de la cédula nueva', ({ assert }) => {
    const lectura = [
      'ICCOL000000000011001<<<<<<<<<<<',
      '9003151M3001011COL1002003001<0',
      'GARCIA<LOPEZ<<JUAN<CARLOS<<<<<<',
    ].join('\n')

    assert.deepEqual(parseLecturaCedula(lectura), {
      numeroDocumento: '1002003001',
      apellidos: 'GARCIA LOPEZ',
      nombres: 'JUAN CARLOS',
      sexo: 'M',
      fechaNacimiento: '1990-03-15',
    })
  })
})
