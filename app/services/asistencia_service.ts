import { Exception } from '@adonisjs/core/exceptions'
import db from '@adonisjs/lucid/services/db'
import { DateTime } from 'luxon'
import Asistencia from '#models/asistencia'
import Persona from '#models/persona'
import { assertCan, type AccessScope } from '#services/access_control'
import { parseLecturaCedula } from '#services/cedula_parser'
import CertificadoService from '#services/certificado_service'
import EventoService from '#services/evento_service'
import { rethrowDatabaseError } from '#services/database_error'
import { resolvePage } from '#services/pagination'

type RegistrarAsistencia = {
  metodo: 'codigo_barras' | 'manual'
  lecturaCruda?: string
  tipoDocumento?: string
  numeroDocumento?: string
  nombres?: string
  apellidos?: string
}

type Identity = {
  tipoDocumento: string
  numeroDocumento: string
  nombres: string | null
  apellidos: string | null
  sexo: string | null
  fechaNacimiento: string | null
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

    if (evento.estado !== 'en_curso') {
      throw new Exception('El evento no está en curso', { status: 409, code: 'E_CONFLICT' })
    }

    const identity = this.resolveIdentity(payload)

    let asistencia: Asistencia

    try {
      asistencia = await db.transaction(async (trx) => {
        let persona = await Persona.query({ client: trx })
          .where('tipoDocumento', identity.tipoDocumento)
          .where('numeroDocumento', identity.numeroDocumento)
          .first()

        if (!persona) {
          if (!identity.nombres || !identity.apellidos) {
            throw new Exception(
              'No se pudieron leer los nombres. Envíalos junto con el documento.',
              { status: 422, code: 'E_VALIDATION' }
            )
          }

          persona = await Persona.create(
            {
              tipoDocumento: identity.tipoDocumento,
              numeroDocumento: identity.numeroDocumento,
              nombres: identity.nombres,
              apellidos: identity.apellidos,
              sexo: identity.sexo,
              fechaNacimiento: identity.fechaNacimiento
                ? DateTime.fromISO(identity.fechaNacimiento)
                : null,
              estado: true,
            },
            { client: trx }
          )
        }

        const asistencia = await Asistencia.create(
          {
            idEvento: evento.id,
            idPersona: persona.id,
            idUsuarioRegistra: scope.idUsuario,
            metodo: payload.metodo,
            lecturaCruda: payload.lecturaCruda?.replace(/\0/g, '') || null,
          },
          { client: trx }
        )

        await new CertificadoService().crearConstancia(trx, evento, asistencia.id, scope.idUsuario)
        return asistencia
      })
    } catch (error) {
      if (error instanceof Exception) {
        throw error
      }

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

  private resolveIdentity(payload: RegistrarAsistencia): Identity {
    if (payload.metodo === 'manual') {
      return {
        tipoDocumento: payload.tipoDocumento ?? 'CC',
        numeroDocumento: payload.numeroDocumento!,
        nombres: payload.nombres ?? null,
        apellidos: payload.apellidos ?? null,
        sexo: null,
        fechaNacimiento: null,
      }
    }

    const parsed = parseLecturaCedula(payload.lecturaCruda ?? '')
    if (!parsed) {
      throw new Exception('No se pudo leer el número de documento en el código', {
        status: 422,
        code: 'E_VALIDATION',
      })
    }

    return {
      tipoDocumento: payload.tipoDocumento ?? 'CC',
      numeroDocumento: parsed.numeroDocumento,
      nombres: payload.nombres ?? parsed.nombres,
      apellidos: payload.apellidos ?? parsed.apellidos,
      sexo: parsed.sexo,
      fechaNacimiento: parsed.fechaNacimiento,
    }
  }
}
