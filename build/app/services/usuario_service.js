import { Exception } from '@adonisjs/core/exceptions';
import hash from '@adonisjs/core/services/hash';
import Centro from '#models/centro';
import Perfil from '#models/perfil';
import Usuario from '#models/usuario';
import { assertCan } from '#services/access_control';
import { rethrowDatabaseError } from '#services/database_error';
import { resolvePage } from '#services/pagination';
export default class UsuarioService {
    async index(scope, query) {
        assertCan(scope, 'usuarios.ver');
        const { page, perPage } = resolvePage(query.page, query.perPage);
        const users = Usuario.query()
            .where('idCformacion', scope.idCformacion)
            .preload('perfil')
            .preload('centro', (centro) => centro.preload('regional'))
            .orderBy('apellidos', 'asc');
        if (!query.incluirInactivos) {
            users.where('estado', true);
        }
        return users.paginate(page, perPage);
    }
    async show(scope, id) {
        assertCan(scope, 'usuarios.ver');
        return this.findInCenter(scope, id);
    }
    async store(scope, payload) {
        assertCan(scope, 'usuarios.gestionar');
        await this.assertCentroActivo(scope.idCformacion);
        await this.assertPerfilActivo(payload.idPerfil);
        try {
            const user = await Usuario.create({
                idCformacion: scope.idCformacion,
                idPerfil: payload.idPerfil,
                nombres: payload.nombres,
                apellidos: payload.apellidos,
                tipoDocumento: payload.tipoDocumento,
                numeroDocumento: payload.numeroDocumento,
                email: payload.email.toLowerCase(),
                password: payload.password,
                estado: true,
            });
            await this.loadProfile(user);
            return user;
        }
        catch (error) {
            rethrowDatabaseError(error, 'No se pudo crear el usuario', 'Ya existe un usuario con ese documento o correo');
        }
    }
    async update(scope, id, payload) {
        assertCan(scope, 'usuarios.gestionar');
        const user = await this.findInCenter(scope, id);
        if (payload.estado === false) {
            if (!user.estado) {
                throw new Exception('El usuario ya está inactivo', { status: 409, code: 'E_CONFLICT' });
            }
            if (user.id === scope.idUsuario) {
                throw new Exception('No puedes desactivar tu propia cuenta', { status: 409, code: 'E_CONFLICT' });
            }
        }
        if (payload.idPerfil) {
            await this.assertPerfilActivo(payload.idPerfil);
        }
        user.merge({
            nombres: payload.nombres ?? user.nombres,
            apellidos: payload.apellidos ?? user.apellidos,
            tipoDocumento: payload.tipoDocumento ?? user.tipoDocumento,
            numeroDocumento: payload.numeroDocumento ?? user.numeroDocumento,
            email: payload.email ? payload.email.toLowerCase() : user.email,
            idPerfil: payload.idPerfil ?? user.idPerfil,
            estado: payload.estado ?? user.estado,
        });
        if (payload.password) {
            user.password = payload.password;
        }
        try {
            await user.save();
        }
        catch (error) {
            rethrowDatabaseError(error, 'No se pudo actualizar el usuario', 'Ya existe un usuario con ese documento o correo');
        }
        await this.loadProfile(user);
        return user;
    }
    async changePassword(user, payload) {
        const account = await Usuario.findOrFail(user.id);
        const matches = await hash.verify(account.password, payload.currentPassword);
        if (!matches) {
            throw new Exception('La contraseña actual no coincide', {
                status: 422,
                code: 'E_VALIDATION_ERROR',
            });
        }
        if (payload.currentPassword === payload.password) {
            throw new Exception('La nueva contraseña debe ser distinta', {
                status: 422,
                code: 'E_VALIDATION_ERROR',
            });
        }
        account.password = payload.password;
        try {
            await account.save();
        }
        catch (error) {
            rethrowDatabaseError(error, 'No se pudo cambiar la contraseña');
        }
        return this.loadAccount(account);
    }
    async loadAccount(user) {
        const account = await Usuario.query()
            .where('id', user.id)
            .preload('perfil')
            .preload('centro', (centro) => centro.preload('regional'))
            .firstOrFail();
        return account;
    }
    async findInCenter(scope, id) {
        return Usuario.query()
            .where('id', id)
            .where('idCformacion', scope.idCformacion)
            .preload('perfil')
            .preload('centro', (centro) => centro.preload('regional'))
            .firstOrFail();
    }
    async assertCentroActivo(idCformacion) {
        const centro = await Centro.findOrFail(idCformacion);
        if (!centro.estado) {
            throw new Exception('El centro de formación está inactivo', { status: 409, code: 'E_CONFLICT' });
        }
    }
    async assertPerfilActivo(idPerfil) {
        const perfil = await Perfil.findOrFail(idPerfil);
        if (!perfil.estado) {
            throw new Exception('El perfil está inactivo', { status: 409, code: 'E_CONFLICT' });
        }
    }
    async loadProfile(user) {
        await user.load('perfil');
        await user.load('centro', (centro) => centro.preload('regional'));
    }
}
//# sourceMappingURL=usuario_service.js.map