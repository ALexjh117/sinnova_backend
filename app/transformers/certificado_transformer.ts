import { BaseTransformer } from '@adonisjs/core/transformers'
import type Asistencia from '#models/asistencia'
import type Certificado from '#models/certificado'
import type Evento from '#models/evento'
import type Persona from '#models/persona'

function hora(value: string) {
  return String(value).slice(0, 5)
}

export default class CertificadoTransformer extends BaseTransformer<Certificado> {
  toObject() {
    const asistencia = this.resource.$preloaded.asistencia as Asistencia | undefined
    const persona = asistencia?.$preloaded.persona as Persona | undefined
    const evento = asistencia?.$preloaded.evento as Evento | undefined

    return {
      id: this.resource.id,
      folio: this.resource.folio,
      codigoVerificacion: this.resource.codigoVerificacion,
      fechaEmision: this.resource.fechaEmision.toISO(),
      estado: this.resource.estado,
      persona: persona
        ? {
            nombres: persona.nombres,
            apellidos: persona.apellidos,
            fullName: persona.fullName,
            tipoDocumento: persona.tipoDocumento,
            numeroDocumento: persona.numeroDocumento,
          }
        : null,
      evento: evento
        ? {
            id: evento.id,
            nombre: evento.nombre,
            fecha: evento.fecha.toISODate(),
            horaInicio: hora(evento.horaInicio),
            horaFin: hora(evento.horaFin),
            lugar: evento.lugar,
          }
        : null,
    }
  }
}
