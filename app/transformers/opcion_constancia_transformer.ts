import { BaseTransformer } from '@adonisjs/core/transformers'

export type OpcionConstancia = {
  idEvento: number
  nombre: string
  fecha: string | null
  lugar: string | null
  estadoConstancia: 'pendiente' | 'emitido' | 'anulado'
}

export default class OpcionConstanciaTransformer extends BaseTransformer<OpcionConstancia> {
  toObject() {
    return {
      idEvento: this.resource.idEvento,
      nombre: this.resource.nombre,
      fecha: this.resource.fecha,
      lugar: this.resource.lugar,
      estadoConstancia: this.resource.estadoConstancia,
    }
  }
}
