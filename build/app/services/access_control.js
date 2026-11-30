import { Exception } from '@adonisjs/core/exceptions';
import Usuario from '#models/usuario';
import { esAdministrador, esAlcanceGlobal, PERMISSIONS } from '#data/permissions';
const scopeCache = new WeakMap();
export function resolveScope(user) {
    let pending = scopeCache.get(user);
    if (!pending) {
        pending = loadScope(user);
        scopeCache.set(user, pending);
    }
    return pending;
}
async function loadScope(user) {
    const account = await Usuario.query()
        .where('id', user.id)
        .preload('perfil')
        .preload('centro')
        .firstOrFail();
    const perfilCodigo = account.perfil.codigo;
    return {
        idUsuario: account.id,
        idCformacion: account.idCformacion,
        idRegional: account.centro.idRegional,
        perfilCodigo,
        isAdmin: esAdministrador(perfilCodigo),
        alcanceGlobal: esAlcanceGlobal(perfilCodigo),
    };
}
export function assertCan(scope, action) {
    if (!PERMISSIONS[scope.perfilCodigo].includes(action)) {
        throw new Exception('No tienes permiso para realizar esta acción', {
            status: 403,
            code: 'E_FORBIDDEN',
        });
    }
}
//# sourceMappingURL=access_control.js.map