import { resolveScope } from '#services/access_control';
import PerfilService from '#services/perfil_service';
import PerfilTransformer from '#transformers/perfil_transformer';
export default class PerfilesController {
    async index({ auth, serialize }) {
        const scope = await resolveScope(auth.getUserOrFail());
        const perfiles = await new PerfilService().index(scope);
        return serialize(PerfilTransformer.transform(perfiles));
    }
}
//# sourceMappingURL=perfiles_controller.js.map