import { Exception } from '@adonisjs/core/exceptions'
import db from '@adonisjs/lucid/services/db'
import type { TransactionClientContract } from '@adonisjs/lucid/types/database'
import Asistencia from '#models/asistencia'
import Afiliado from '#models/afiliado'
import Evento from '#models/evento'
import Persona from '#models/persona'
import PersonaIdentificador from '#models/persona_identificador'
import { assertCan, type AccessScope } from '#services/access_control'
import AfiliadoService from '#services/afiliado_service'
import CodigoSinUsuarioException from '#exceptions/codigo_sin_usuario_exception'
import NoAfiliadoException from '#exceptions/no_afiliado_exception'
import { interpretarCodigo, type LecturaCodigo } from '#services/codigo_parser'
import CertificadoService from '#services/certificado_service'
import EventoService from '#services/evento_service'
import { rethrowDatabaseError } from '#services/database_error'
import { resolvePage } from '#services/pagination'

type RegistrarAsistencia = {
  metodo: 'codigo_barras' | 'manual'
  lecturaCruda?: string
  formato?: string
  tipoDocumento?: string
  numeroDocumento?: string
  nombres?: string
  apellidos?: string
}

type AsociarAsistencia = {
  lecturaCruda: string
  formato?: string
  tipoDocumento: string
  numeroDocumento: string
  nombres?: string
  apellidos?: string
}

export default class AsistenciaService {
  async index(scope: AccessScope, eventoId: number, page?: number, perPage?: number) {
    assertCan(scope, 'asistencias.ver')
    const evento = await new EventoService().findOwned(scope, eventoId)
    const paging = resolvePage(page, perPage)

    return Asistencia.query()
      .where('idEvento', evento.id)
      .preload('persona')
      .preload('registrador')
      .preload('certificado')
      .orderBy('fecha_hora_entrada', 'desc')
      .paginate(paging.page, paging.perPage)
  }

  async registrar(scope: AccessScope, eventoId: number, payload: RegistrarAsistencia) {
    assertCan(scope, 'asistencias.registrar')
    const evento = await new EventoService().findOwned(scope, eventoId)
    this.assertEnCurso(evento)

    let persona: Persona
    try {
      persona = await db.transaction(async (trx) => {
        const persona = await this.resolverPersona(trx, evento, payload)
        if (payload.metodo === 'codigo_barras') {
          await this.recordar(trx, persona.id, interpretarCodigo(payload.lecturaCruda ?? '', payload.formato))
        } else {
          await this.recordarDocumento(trx, persona)
        }
        return persona
      })
    } catch (error) {
      if (error instanceof Exception) throw error
      rethrowDatabaseError(error, 'No se pudo registrar la entrada')
    }

    return this.abrirEntrada(scope, evento, persona, payload.metodo, payload.lecturaCruda)
  }

  async asociar(scope: AccessScope, eventoId: number, payload: AsociarAsistencia) {
    assertCan(scope, 'asistencias.registrar')
    const evento = await new EventoService().findOwned(scope, eventoId)
    this.assertEnCurso(evento)
    const lectura = interpretarCodigo(payload.lecturaCruda, payload.formato)
    if (lectura.esIlegible || (lectura.esCedulaOpaca && lectura.numeros.length === 0)) {
      throw new Exception('No se pudo leer la cédula. Enfócala de nuevo, sin reflejo.', {
        status: 422,
        code: 'E_VALIDATION',
      })
    }

    const afiliado = await this.requireAfiliado(
      evento.idCformacion,
      payload.tipoDocumento,
      payload.numeroDocumento,
      {
        formato: lectura.formato,
        contenido: lectura.contenido,
        visible: lectura.visible,
      }
    )

    let persona: Persona
    try {
      persona = await db.transaction(async (trx) => {
        await this.assertCodigoLibre(trx, lectura, afiliado.tipoDocumento, afiliado.numeroDocumento)
        const persona = await this.personaDesdeAfiliado(trx, afiliado)
        await this.recordar(trx, persona.id, lectura)
        await this.recordarDocumento(trx, persona)
        return persona
      })
    } catch (error) {
      if (error instanceof Exception) throw error
      rethrowDatabaseError(error, 'No se pudo registrar la entrada')
    }

    return this.abrirEntrada(scope, evento, persona, 'codigo_barras', payload.lecturaCruda)
  }

  private assertEnCurso(evento: Evento) {
    if (evento.estado !== 'en_curso') {
      throw new Exception('El evento no está en curso', { status: 409, code: 'E_CONFLICT' })
    }
  }

  private async abrirEntrada(
    scope: AccessScope,
    evento: Evento,
    persona: Persona,
    metodo: 'codigo_barras' | 'manual',
    lecturaCruda?: string
  ) {
    let asistencia: Asistencia

    try {
      asistencia = await db.transaction(async (trx) => {
        const creada = await Asistencia.create(
          {
            idEvento: evento.id,
            idPersona: persona.id,
            idUsuarioRegistra: scope.idUsuario,
            metodo,
            lecturaCruda: lecturaCruda?.replace(/\0/g, '') || null,
          },
          { client: trx }
        )

        await new CertificadoService().crearConstancia(trx, evento, creada.id, scope.idUsuario)
        return creada
      })
    } catch (error) {
      if (error instanceof Exception) throw error

      const constraint = (error as { constraint?: string }).constraint
      if (constraint === 'asistencia_evento_persona_uidx') {
        throw new Exception('Esta persona ya ingresó a este evento', {
          status: 409,
          code: 'E_DUPLICATE',
        })
      }

      rethrowDatabaseError(error, 'No se pudo registrar la entrada', 'Esta persona ya ingresó a este evento')
    }

    await asistencia.load('persona')
    await asistencia.load('registrador')
    await asistencia.load('certificado')
    return asistencia
  }

  private async resolverPersona(
    trx: TransactionClientContract,
    evento: Evento,
    payload: RegistrarAsistencia
  ) {
    if (payload.metodo === 'manual') {
      const afiliado = await this.requireAfiliado(
        evento.idCformacion,
        payload.tipoDocumento ?? 'CC',
        payload.numeroDocumento!
      )
      return this.personaDesdeAfiliado(trx, afiliado)
    }

    const lectura = interpretarCodigo(payload.lecturaCruda ?? '', payload.formato)
    if (lectura.esIlegible || (lectura.esCedulaOpaca && lectura.numeros.length === 0)) {
      throw new Exception('No se pudo leer la cédula. Enfócala de nuevo, sin reflejo.', {
        status: 422,
        code: 'E_VALIDATION',
      })
    }

    const numeros = this.numerosCandidatos(lectura)
    if (numeros.length === 0) {
      throw new CodigoSinUsuarioException({
        formato: lectura.formato,
        contenido: lectura.contenido,
        visible: lectura.visible,
      })
    }

    const afiliado = await new AfiliadoService().encontrarActivoPorDocumentos(
      evento.idCformacion,
      numeros
    )

    if (!afiliado) {
      throw new NoAfiliadoException({
        numeroDocumento: numeros[0] ?? null,
        lectura: {
          formato: lectura.formato,
          contenido: lectura.contenido,
          visible: lectura.visible,
        },
      })
    }

    return this.personaDesdeAfiliado(trx, afiliado)
  }

  private async requireAfiliado(
    idCformacion: number,
    tipoDocumento: string,
    numeroDocumento: string,
    lectura?: { formato: string; contenido: string; visible: string }
  ) {
    const afiliado = await new AfiliadoService().encontrarActivoPorDocumento(
      idCformacion,
      tipoDocumento,
      numeroDocumento
    )

    if (!afiliado) {
      throw new NoAfiliadoException({
        numeroDocumento,
        lectura: lectura ?? null,
      })
    }

    return afiliado
  }

  private async personaDesdeAfiliado(trx: TransactionClientContract, afiliado: Afiliado) {
    const persona = await Persona.query({ client: trx })
      .where('tipoDocumento', afiliado.tipoDocumento)
      .where('numeroDocumento', afiliado.numeroDocumento)
      .first()

    if (persona) {
      persona.merge({
        nombres: afiliado.nombres,
        apellidos: afiliado.apellidos,
        sexo: afiliado.genero === 'M' || afiliado.genero === 'F' ? afiliado.genero : persona.sexo,
        estado: true,
      })
      await persona.useTransaction(trx).save()
      return persona
    }

    return Persona.create(
      {
        tipoDocumento: afiliado.tipoDocumento,
        numeroDocumento: afiliado.numeroDocumento,
        nombres: afiliado.nombres,
        apellidos: afiliado.apellidos,
        sexo: afiliado.genero === 'M' || afiliado.genero === 'F' ? afiliado.genero : null,
        estado: true,
      },
      { client: trx }
    )
  }

  private numerosCandidatos(lectura: LecturaCodigo) {
    const desdeCedula = lectura.cedula?.numeroDocumento
      ? [lectura.cedula.numeroDocumento.replace(/\D/g, '')]
      : []
    return [...new Set([...lectura.numeros.map((n) => n.replace(/\D/g, '')), ...desdeCedula].filter(Boolean))]
  }

  private async assertCodigoLibre(
    trx: TransactionClientContract,
    lectura: LecturaCodigo,
    tipoDocumento: string,
    numeroDocumento: string
  ) {
    if (!lectura.clavePrincipal) return

    const ocupado = await PersonaIdentificador.query({ client: trx })
      .where('valor', lectura.clavePrincipal)
      .first()

    if (!ocupado) return

    const duena = await Persona.query({ client: trx }).where('id', ocupado.idPersona).first()
    if (!duena) return
    if (duena.tipoDocumento === tipoDocumento && duena.numeroDocumento === numeroDocumento) return

    throw new Exception('Este código ya está asociado a otra persona', {
      status: 409,
      code: 'E_DUPLICATE',
    })
  }

  private async recordar(trx: TransactionClientContract, idPersona: number, lectura: LecturaCodigo) {
    for (const valor of lectura.claves) {
      const existente = await PersonaIdentificador.query({ client: trx }).where('valor', valor).first()
      if (existente) continue

      try {
        await PersonaIdentificador.create(
          {
            idPersona,
            formato: lectura.formato,
            valor,
            contenido: lectura.visible,
          },
          { client: trx }
        )
      } catch (error) {
        if ((error as { code?: string }).code === '23505') continue
        throw error
      }
    }
  }

  private async recordarDocumento(trx: TransactionClientContract, persona: Persona) {
    await this.recordar(trx, persona.id, {
      formato: 'DOCUMENTO',
      contenido: persona.numeroDocumento,
      visible: persona.numeroDocumento,
      clavePrincipal: persona.numeroDocumento,
      claves: [persona.numeroDocumento, `DOC:${persona.numeroDocumento}`],
      numeros: [persona.numeroDocumento],
      cedula: null,
      esCedulaOpaca: false,
      esIlegible: false,
      puedeCrearPersona: false,
    })
  }
}
