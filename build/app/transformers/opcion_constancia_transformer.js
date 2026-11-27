import { BaseTransformer } from '@adonisjs/core/transformers';
export default class OpcionConstanciaTransformer extends BaseTransformer {
    toObject() {
        return {
            idEvento: this.resource.idEvento,
            nombre: this.resource.nombre,
            fecha: this.resource.fecha,
            lugar: this.resource.lugar,
            estadoConstancia: this.resource.estadoConstancia,
        };
    }
}
//# sourceMappingURL=opcion_constancia_transformer.js.map