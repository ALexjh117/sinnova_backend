import { BaseTransformer } from '@adonisjs/core/transformers';
export default class PerfilTransformer extends BaseTransformer {
    toObject() {
        return {
            id: this.resource.id,
            codigo: this.resource.codigo,
            nombre: this.resource.nombre,
            descripcion: this.resource.descripcion,
        };
    }
}
//# sourceMappingURL=perfil_transformer.js.map