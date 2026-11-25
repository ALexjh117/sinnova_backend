import { BaseTransformer } from '@adonisjs/core/transformers'
import type Perfil from '#models/perfil'

export default class PerfilTransformer extends BaseTransformer<Perfil> {
  toObject() {
    return {
      id: this.resource.id,
      codigo: this.resource.codigo,
      nombre: this.resource.nombre,
      descripcion: this.resource.descripcion,
    }
  }
}
