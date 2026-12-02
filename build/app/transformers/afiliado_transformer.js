import { BaseTransformer } from '@adonisjs/core/transformers';
export default class AfiliadoTransformer extends BaseTransformer {
    toObject() {
        const centro = this.resource.centro;
        return {
            id: this.resource.id,
            idCformacion: this.resource.idCformacion,
            tipoDocumento: this.resource.tipoDocumento,
            numeroDocumento: this.resource.numeroDocumento,
            nombres: this.resource.nombres,
            apellidos: this.resource.apellidos,
            fullName: this.resource.fullName,
            genero: this.resource.genero,
            correo: this.resource.correo,
            telefono: this.resource.telefono,
            cargo: this.resource.cargo,
            centroNombre: this.resource.centroNombre,
            estado: this.resource.estado,
            centro: centro ? { id: centro.id, nombre: centro.nombre } : null,
        };
    }
}
//# sourceMappingURL=afiliado_transformer.js.map