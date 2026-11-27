import Perfil from '#models/perfil';
import { assertCan } from '#services/access_control';
export default class PerfilService {
    async index(scope) {
        assertCan(scope, 'perfiles.ver');
        return Perfil.query().where('estado', true).orderBy('id', 'asc');
    }
}
//# sourceMappingURL=perfil_service.js.map