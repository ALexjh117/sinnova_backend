import { BaseTransformer } from '@adonisjs/core/transformers'
import type Regional from '#models/regional'

export default class RegionalTransformer extends BaseTransformer<Regional> {
  toObject() {
    return {
      id: this.resource.id,
      nombre: this.resource.nombre,
      estado: this.resource.estado,
    }
  }
}
