import { BaseTransformer } from '@adonisjs/core/transformers';
function hora(value) {
    return String(value).slice(0, 5);
}
export default class CertificadoTransformer extends BaseTransformer {
    toObject() {
        const asistencia = this.resource.$preloaded.asistencia;
        const persona = asistencia?.$preloaded.persona;
        const evento = asistencia?.$preloaded.evento;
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
        };
    }
}
//# sourceMappingURL=certificado_transformer.js.map