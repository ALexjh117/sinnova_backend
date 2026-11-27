import { BaseTransformer } from '@adonisjs/core/transformers';
export default class RegionalTransformer extends BaseTransformer {
    toObject() {
        return {
            id: this.resource.id,
            nombre: this.resource.nombre,
            estado: this.resource.estado,
        };
    }
}
//# sourceMappingURL=regional_transformer.js.map