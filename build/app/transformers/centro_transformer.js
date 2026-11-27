import { BaseTransformer } from '@adonisjs/core/transformers';
export default class CentroTransformer extends BaseTransformer {
    toObject() {
        const regional = this.resource.regional;
        return {
            id: this.resource.id,
            nombre: this.resource.nombre,
            estado: this.resource.estado,
            idRegional: this.resource.idRegional,
            regional: regional ? { id: regional.id, nombre: regional.nombre } : null,
        };
    }
}
//# sourceMappingURL=centro_transformer.js.map