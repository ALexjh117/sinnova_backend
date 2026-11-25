import { BaseTransformer } from '@adonisjs/core/transformers'
import type Asistencia from '#models/asistencia'
import type Certificado from '#models/certificado'

export default class AsistenciaTransformer extends BaseTransformer<Asistencia> {
  toObject() {
    const persona = this.resource.persona
    const registrador = this.resource.registrador
    const certificado = this.resource.$preloaded.certificado as Certificado | undefined

    return {
      id: this.resource.id,
      idEvento: this.resource.idEvento,
      fechaHoraEntrada: this.resource.fechaHoraEntrada.toISO(),
      metodo: this.resource.metodo,
      persona: persona
        ? {
            id: persona.id,
            tipoDocumento: persona.tipoDocumento,
            numeroDocumento: persona.numeroDocumento,
            nombres: persona.nombres,
            apellidos: persona.apellidos,
            fullName: persona.fullName,
          }
        : null,
      registrador: registrador
        ? { id: registrador.id, fullName: registrador.fullName }
        : null,
      constancia: certificado
        ? {
            id: certificado.id,
            folio: certificado.folio,
            codigoVerificacion: certificado.codigoVerificacion,
            estado: certificado.estado,
          }
        : null,
    }
  }
}
