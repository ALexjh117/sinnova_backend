import { BaseTransformer } from '@adonisjs/core/transformers'
import type Evento from '#models/evento'

function hora(value: string) {
  return String(value).slice(0, 5)
}

export default class EventoTransformer extends BaseTransformer<Evento> {
  toObject() {
    const creador = this.resource.creador

    return {
      id: this.resource.id,
      nombre: this.resource.nombre,
      descripcion: this.resource.descripcion,
      lugar: this.resource.lugar,
      fecha: this.resource.fecha.toISODate(),
      horaInicio: hora(this.resource.horaInicio),
      horaFin: hora(this.resource.horaFin),
      estado: this.resource.estado,
      idCformacion: this.resource.idCformacion,
      creador: creador
        ? { id: creador.id, fullName: creador.fullName }
        : null,
    }
  }
}
