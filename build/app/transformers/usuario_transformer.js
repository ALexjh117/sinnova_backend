import { BaseTransformer } from '@adonisjs/core/transformers';
export default class UsuarioTransformer extends BaseTransformer {
    toObject() {
        const perfil = this.resource.perfil;
        const centro = this.resource.centro;
        const regional = centro?.regional;
        return {
            id: this.resource.id,
            nombres: this.resource.nombres,
            apellidos: this.resource.apellidos,
            fullName: this.resource.fullName,
            initials: this.resource.initials,
            tipoDocumento: this.resource.tipoDocumento,
            numeroDocumento: this.resource.numeroDocumento,
            email: this.resource.email,
            estado: this.resource.estado,
            isAdmin: perfil?.codigo === 'administrador' || perfil?.codigo === 'administrador_general' || perfil?.codigo === 'administrador_centro',
            perfil: perfil
                ? { id: perfil.id, codigo: perfil.codigo, nombre: perfil.nombre }
                : null,
            centro: centro ? { id: centro.id, nombre: centro.nombre } : null,
            regional: regional ? { id: regional.id, nombre: regional.nombre } : null,
        };
    }
}
//# sourceMappingURL=usuario_transformer.js.map