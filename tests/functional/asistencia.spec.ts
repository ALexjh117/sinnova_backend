import { test } from '@japa/runner'
import type { ApiClient } from '@japa/api-client'
import Centro from '#models/centro'
import Evento from '#models/evento'
import Perfil from '#models/perfil'
import Regional from '#models/regional'
import Usuario from '#models/usuario'

async function seed() {
  const suffix = `${Date.now()}${Math.floor(Math.random() * 1000)}`
  const regional = await Regional.create({ nombre: `Regional ${suffix}`, estado: true })
  const centro = await Centro.create({
    idRegional: regional.id,
    nombre: `Centro ${suffix}`,
    estado: true,
  })
  const adminPerfil = await Perfil.findByOrFail('codigo', 'administrador')
  const organizadorPerfil = await Perfil.findByOrFail('codigo', 'organizador')

  const admin = await Usuario.create({
    idCformacion: centro.id,
    idPerfil: adminPerfil.id,
    nombres: 'Ana',
    apellidos: 'Admin',
    tipoDocumento: 'CC',
    numeroDocumento: `1${suffix}`.slice(0, 20),
    email: `admin.${suffix}@ejemplo.com`,
    password: 'secreto123',
    estado: true,
  })

  const organizador = await Usuario.create({
    idCformacion: centro.id,
    idPerfil: organizadorPerfil.id,
    nombres: 'Omar',
    apellidos: 'Organizador',
    tipoDocumento: 'CC',
    numeroDocumento: `2${suffix}`.slice(0, 20),
    email: `org.${suffix}@ejemplo.com`,
    password: 'secreto123',
    estado: true,
  })

  return { centro, admin, organizador }
}

async function login(client: ApiClient, email: string) {
  const response = await client.post('/api/v1/auth/login').json({
    usuario: email,
    password: 'secreto123',
  })

  return response.body().data.token
}

test.group('Asistencia sindical', () => {
  test('el organizador no crea usuarios', async ({ client, assert }) => {
    const { organizador } = await seed()
    const token = await login(client, organizador.email)

    const response = await client.post('/api/v1/usuarios').bearerToken(token).json({
      nombres: 'Luis',
      apellidos: 'Perez',
      tipoDocumento: 'CC',
      numeroDocumento: '999999',
      email: 'luis@ejemplo.com',
      password: 'secreto123',
      passwordConfirmation: 'secreto123',
      idPerfil: 1,
    })

    response.assertStatus(403)
    assert.equal(response.body().code, 'E_FORBIDDEN')
  })

  test('rechaza un horario invertido', async ({ client }) => {
    const { organizador } = await seed()
    const token = await login(client, organizador.email)

    const response = await client.post('/api/v1/eventos').bearerToken(token).json({
      nombre: 'Evento sindical',
      fecha: '2026-11-21',
      horaInicio: '12:00',
      horaFin: '08:00',
    })

    response.assertStatus(422)
  })

  test('registra la entrada una sola vez y emite la constancia', async ({ client, assert }) => {
    const { centro, organizador } = await seed()
    const token = await login(client, organizador.email)

    const created = await client.post('/api/v1/eventos').bearerToken(token).json({
      nombre: 'Evento sindical',
      fecha: '2026-11-21',
      horaInicio: '08:00',
      horaFin: '12:00',
    })
    created.assertStatus(200)
    const eventoId = created.body().data.id

    const cerrado = await client
      .post(`/api/v1/eventos/${eventoId}/asistencias`)
      .bearerToken(token)
      .json({
        metodo: 'manual',
        tipoDocumento: 'CC',
        numeroDocumento: '1099888777',
        nombres: 'Luis',
        apellidos: 'Perez',
      })
    cerrado.assertStatus(409)

    await client
      .patch(`/api/v1/eventos/${eventoId}/estado`)
      .bearerToken(token)
      .json({ estado: 'en_curso' })

    const entrada = await client
      .post(`/api/v1/eventos/${eventoId}/asistencias`)
      .bearerToken(token)
      .json({
        metodo: 'codigo_barras',
        lecturaCruda: '1099888777GARCIA<LOPEZ<<LUIS<ANDRES',
      })
    entrada.assertStatus(200)
    assert.equal(entrada.body().data.persona.numeroDocumento, '1099888777')
    assert.equal(entrada.body().data.metodo, 'codigo_barras')

    const repetida = await client
      .post(`/api/v1/eventos/${eventoId}/asistencias`)
      .bearerToken(token)
      .json({
        metodo: 'manual',
        tipoDocumento: 'CC',
        numeroDocumento: '1099888777',
        nombres: 'Luis',
        apellidos: 'Perez',
      })
    repetida.assertStatus(409)

    const certificados = await client
      .post(`/api/v1/eventos/${eventoId}/certificados`)
      .bearerToken(token)
    certificados.assertStatus(200)
    assert.lengthOf(certificados.body().data, 1)
    assert.equal(certificados.body().data[0].estado, 'emitido')

    const codigo = certificados.body().data[0].codigoVerificacion
    const verificacion = await client.get(`/api/v1/certificados/${codigo}`)
    verificacion.assertStatus(200)
    assert.equal(verificacion.body().data.persona.fullName, 'LUIS ANDRES GARCIA LOPEZ')
    assert.equal(verificacion.body().data.evento.nombre, 'Evento sindical')

    const descarga = await client.get(`/api/v1/certificados/${codigo}/descarga`)
    descarga.assertStatus(200)
    assert.include(String(descarga.header('content-type')), 'application/pdf')
    assert.include(String(descarga.header('content-disposition')), `constancia-${certificados.body().data[0].folio}.pdf`)
    const archivo = descarga.body()
    assert.instanceOf(archivo, Buffer)
    assert.equal(archivo.subarray(0, 5).toString(), '%PDF-')

    const guardado = await Evento.query().where('id', eventoId).where('idCformacion', centro.id).firstOrFail()
    assert.equal(guardado.fecha.toISODate(), '2026-11-21')
    assert.equal(String(guardado.horaInicio).slice(0, 5), '08:00')
    assert.equal(String(guardado.horaFin).slice(0, 5), '12:00')
  })

  test('la persona genera su constancia cuando ya tiene asistencia', async ({ client, assert }) => {
    const { organizador } = await seed()
    const token = await login(client, organizador.email)

    const created = await client.post('/api/v1/eventos').bearerToken(token).json({
      nombre: 'Evento de la persona',
      fecha: '2026-11-21',
      horaInicio: '08:00',
      horaFin: '12:00',
    })
    const eventoId = created.body().data.id

    await client
      .patch(`/api/v1/eventos/${eventoId}/estado`)
      .bearerToken(token)
      .json({ estado: 'en_curso' })

    const entrada = await client.post(`/api/v1/eventos/${eventoId}/asistencias`).bearerToken(token).json({
      metodo: 'manual',
      tipoDocumento: 'CC',
      numeroDocumento: '1099111222',
      nombres: 'ANA',
      apellidos: 'PEREZ',
    })
    entrada.assertStatus(200)
    assert.equal(entrada.body().data.constancia.estado, 'emitido')
    assert.isString(entrada.body().data.constancia.codigoVerificacion)

    const sinRegistro = await client.post('/api/v1/certificados/generar').json({
      idEvento: eventoId,
      numeroDocumento: '0000000000',
    })
    sinRegistro.assertStatus(404)

    const generada = await client.post('/api/v1/certificados/generar').json({
      idEvento: eventoId,
      numeroDocumento: '1099111222',
    })
    generada.assertStatus(200)
    assert.equal(generada.body().data.persona.fullName, 'ANA PEREZ')
    assert.equal(generada.body().data.estado, 'emitido')

    const otraVez = await client.post('/api/v1/certificados/generar').json({
      idEvento: eventoId,
      numeroDocumento: '1099111222',
    })
    otraVez.assertStatus(200)
    assert.equal(otraVez.body().data.folio, generada.body().data.folio)

    const descarga = await client.get(
      `/api/v1/certificados/${generada.body().data.codigoVerificacion}/descarga`
    )
    descarga.assertStatus(200)
    assert.include(String(descarga.header('content-type')), 'application/pdf')
    assert.equal(
      generada.body().data.codigoVerificacion,
      entrada.body().data.constancia.codigoVerificacion
    )

    const anulada = await client
      .patch(`/api/v1/certificados/${generada.body().data.id}/estado`)
      .bearerToken(token)
      .json({ estado: 'anulado' })
    anulada.assertStatus(200)
    assert.equal(anulada.body().data.estado, 'anulado')

    const repetida = await client
      .patch(`/api/v1/certificados/${generada.body().data.id}/estado`)
      .bearerToken(token)
      .json({ estado: 'anulado' })
    repetida.assertStatus(409)

    const bloqueada = await client.get(
      `/api/v1/certificados/${generada.body().data.codigoVerificacion}/descarga`
    )
    bloqueada.assertStatus(409)
  })

  test('registra la entrada con las líneas de la cédula nueva', async ({ client, assert }) => {
    const { organizador } = await seed()
    const token = await login(client, organizador.email)

    const created = await client.post('/api/v1/eventos').bearerToken(token).json({
      nombre: 'Evento con cédula nueva',
      fecha: '2026-11-21',
      horaInicio: '08:00',
      horaFin: '12:00',
    })
    const eventoId = created.body().data.id

    await client
      .patch(`/api/v1/eventos/${eventoId}/estado`)
      .bearerToken(token)
      .json({ estado: 'en_curso' })

    const entrada = await client
      .post(`/api/v1/eventos/${eventoId}/asistencias`)
      .bearerToken(token)
      .json({
        metodo: 'codigo_barras',
        lecturaCruda: [
          'ICCOL000000000011001<<<<<<<<<<<',
          '9003151M3001011COL1002003001<0',
          'GARCIA<LOPEZ<<JUAN<CARLOS<<<<<<',
        ].join('\n'),
      })

    entrada.assertStatus(200)
    assert.equal(entrada.body().data.persona.numeroDocumento, '1002003001')
    assert.equal(entrada.body().data.persona.fullName, 'JUAN CARLOS GARCIA LOPEZ')
  })

  test('si la persona ya está registrada, conserva su nombre aunque la cámara lo lea distinto', async ({
    client,
    assert,
  }) => {
    const { organizador } = await seed()
    const token = await login(client, organizador.email)

    const primero = await client.post('/api/v1/eventos').bearerToken(token).json({
      nombre: 'Registro previo',
      fecha: '2026-11-21',
      horaInicio: '08:00',
      horaFin: '10:00',
    })
    const primerEvento = primero.body().data.id
    await client
      .patch(`/api/v1/eventos/${primerEvento}/estado`)
      .bearerToken(token)
      .json({ estado: 'en_curso' })

    const registro = await client
      .post(`/api/v1/eventos/${primerEvento}/asistencias`)
      .bearerToken(token)
      .json({
        metodo: 'manual',
        tipoDocumento: 'CC',
        numeroDocumento: '1002003001',
        nombres: 'JUAN CARLOS',
        apellidos: 'GARCIA LOPEZ',
      })
    registro.assertStatus(200)

    const segundo = await client.post('/api/v1/eventos').bearerToken(token).json({
      nombre: 'Lectura posterior',
      fecha: '2026-11-21',
      horaInicio: '10:00',
      horaFin: '12:00',
    })
    const segundoEvento = segundo.body().data.id
    await client
      .patch(`/api/v1/eventos/${segundoEvento}/estado`)
      .bearerToken(token)
      .json({ estado: 'en_curso' })

    const entrada = await client
      .post(`/api/v1/eventos/${segundoEvento}/asistencias`)
      .bearerToken(token)
      .json({
        metodo: 'codigo_barras',
        lecturaCruda: [
          '9003151M3001011C0L1002003001<2 Ee',
          'GARCIA<LOPEZ<<PEDRO<LUIS bss',
        ].join('\n'),
      })

    entrada.assertStatus(200)
    assert.equal(entrada.body().data.persona.numeroDocumento, '1002003001')
    assert.equal(entrada.body().data.persona.fullName, 'JUAN CARLOS GARCIA LOPEZ')
  })

  test('una cuenta inactiva no inicia sesión', async ({ client }) => {
    const { admin } = await seed()
    admin.estado = false
    await admin.save()

    const response = await client.post('/api/v1/auth/login').json({
      usuario: admin.email,
      password: 'secreto123',
    })

    response.assertStatus(403)
  })

  test('la persona encuentra sus eventos sin saber el número', async ({ client, assert }) => {
    const { organizador } = await seed()
    const token = await login(client, organizador.email)

    const created = await client.post('/api/v1/eventos').bearerToken(token).json({
      nombre: 'Asamblea del centro',
      fecha: '2026-11-21',
      horaInicio: '08:00',
      horaFin: '12:00',
    })
    const eventoId = created.body().data.id

    await client
      .patch(`/api/v1/eventos/${eventoId}/estado`)
      .bearerToken(token)
      .json({ estado: 'en_curso' })

    await client.post(`/api/v1/eventos/${eventoId}/asistencias`).bearerToken(token).json({
      metodo: 'manual',
      tipoDocumento: 'CC',
      numeroDocumento: '1099222333',
      nombres: 'MARIA',
      apellidos: 'LOPEZ',
    })

    const vacio = await client.post('/api/v1/certificados/opciones').json({
      numeroDocumento: '0000000000',
    })
    vacio.assertStatus(200)
    assert.lengthOf(vacio.body().data, 0)

    const opciones = await client.post('/api/v1/certificados/opciones').json({
      numeroDocumento: '1099222333',
    })
    opciones.assertStatus(200)
    assert.equal(opciones.body().data[0].idEvento, eventoId)
    assert.equal(opciones.body().data[0].nombre, 'Asamblea del centro')

    const resumen = await client.get(`/api/v1/certificados/eventos/${eventoId}`)
    resumen.assertStatus(200)
    assert.equal(resumen.body().data.nombre, 'Asamblea del centro')
  })

  test('un carné desconocido no registra hasta asociarlo a la persona', async ({ client, assert }) => {
    const { organizador } = await seed()
    const token = await login(client, organizador.email)

    const created = await client.post('/api/v1/eventos').bearerToken(token).json({
      nombre: 'Evento con carné',
      fecha: '2026-11-21',
      horaInicio: '08:00',
      horaFin: '12:00',
    })
    const eventoId = created.body().data.id
    await client.patch(`/api/v1/eventos/${eventoId}/estado`).bearerToken(token).json({ estado: 'en_curso' })

    await client.post(`/api/v1/eventos/${eventoId}/asistencias`).bearerToken(token).json({
      metodo: 'manual',
      tipoDocumento: 'CC',
      numeroDocumento: '12345678',
      nombres: 'ANA',
      apellidos: 'RUIZ',
    })

    const ajeno = await client.post(`/api/v1/eventos/${eventoId}/asistencias`).bearerToken(token).json({
      metodo: 'codigo_barras',
      formato: 'CODE_128',
      lecturaCruda: 'CARNET-12345678',
    })
    ajeno.assertStatus(422)
    assert.equal(ajeno.body().code, 'E_CODIGO_SIN_USUARIO')
    assert.equal(ajeno.body().lectura.formato, 'CODE_128')
    assert.equal(ajeno.body().lectura.visible, 'CARNET-12345678')

    const asociado = await client
      .post(`/api/v1/eventos/${eventoId}/asistencias/asociar`)
      .bearerToken(token)
      .json({
        lecturaCruda: 'CARNET-SENA-00912',
        formato: 'CODE_128',
        tipoDocumento: 'CC',
        numeroDocumento: '1099555666',
        nombres: 'MARTA',
        apellidos: 'DIAZ',
      })
    asociado.assertStatus(200)
    assert.equal(asociado.body().data.persona.fullName, 'MARTA DIAZ')

    const repetido = await client.post(`/api/v1/eventos/${eventoId}/asistencias`).bearerToken(token).json({
      metodo: 'codigo_barras',
      formato: 'CODE_128',
      lecturaCruda: 'carnet-sena-00912',
    })
    repetido.assertStatus(409)

    const cruce = await client
      .post(`/api/v1/eventos/${eventoId}/asistencias/asociar`)
      .bearerToken(token)
      .json({
        lecturaCruda: 'CARNET-SENA-00912',
        formato: 'CODE_128',
        tipoDocumento: 'CC',
        numeroDocumento: '1099000001',
        nombres: 'OTRA',
        apellidos: 'PERSONA',
      })
    cruce.assertStatus(409)

    const segundo = await client.post('/api/v1/eventos').bearerToken(token).json({
      nombre: 'Otro evento con carné',
      fecha: '2026-11-22',
      horaInicio: '08:00',
      horaFin: '12:00',
    })
    const segundoId = segundo.body().data.id
    await client.patch(`/api/v1/eventos/${segundoId}/estado`).bearerToken(token).json({ estado: 'en_curso' })

    const reconocida = await client.post(`/api/v1/eventos/${segundoId}/asistencias`).bearerToken(token).json({
      metodo: 'codigo_barras',
      formato: 'QR_CODE',
      lecturaCruda: 'CARNET-SENA-00912',
    })
    reconocida.assertStatus(200)
    assert.equal(reconocida.body().data.persona.numeroDocumento, '1099555666')
    assert.equal(reconocida.body().data.persona.fullName, 'MARTA DIAZ')
  })

  test('el código con el documento de un usuario registra a esa persona', async ({ client, assert }) => {
    const { organizador } = await seed()
    const token = await login(client, organizador.email)

    const created = await client.post('/api/v1/eventos').bearerToken(token).json({
      nombre: 'Evento de funcionarios',
      fecha: '2026-11-21',
      horaInicio: '08:00',
      horaFin: '12:00',
    })
    const eventoId = created.body().data.id
    await client.patch(`/api/v1/eventos/${eventoId}/estado`).bearerToken(token).json({ estado: 'en_curso' })

    const entrada = await client.post(`/api/v1/eventos/${eventoId}/asistencias`).bearerToken(token).json({
      metodo: 'codigo_barras',
      formato: 'CODE_39',
      lecturaCruda: organizador.numeroDocumento,
    })

    entrada.assertStatus(200)
    assert.equal(entrada.body().data.persona.numeroDocumento, organizador.numeroDocumento)
    assert.equal(entrada.body().data.persona.fullName, 'Omar Organizador')

    const repetida = await client.post(`/api/v1/eventos/${eventoId}/asistencias`).bearerToken(token).json({
      metodo: 'codigo_barras',
      formato: 'QR_CODE',
      lecturaCruda: `CC ${organizador.numeroDocumento}`,
    })
    repetida.assertStatus(409)
  })

  test('el usuario cambia su propia contraseña', async ({ client, assert }) => {
    const { organizador } = await seed()
    const token = await login(client, organizador.email)

    const mala = await client.patch('/api/v1/account/password').bearerToken(token).json({
      currentPassword: 'incorrecta',
      password: 'nuevaClave1',
      passwordConfirmation: 'nuevaClave1',
    })
    mala.assertStatus(422)

    const ok = await client.patch('/api/v1/account/password').bearerToken(token).json({
      currentPassword: 'secreto123',
      password: 'nuevaClave1',
      passwordConfirmation: 'nuevaClave1',
    })
    ok.assertStatus(200)
    assert.equal(ok.body().data.email, organizador.email)

    const nueva = await client.post('/api/v1/auth/login').json({
      usuario: organizador.email,
      password: 'nuevaClave1',
    })
    nueva.assertStatus(200)
    assert.isString(nueva.body().data.token)
  })
})
