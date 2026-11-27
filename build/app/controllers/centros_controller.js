import CentroService from '#services/centro_service';
import { resolveScope } from '#services/access_control';
import CentroTransformer from '#transformers/centro_transformer';
import { createCentroValidator, updateCentroValidator } from '#validators/centro';
export default class CentrosController {
    async index({ auth, serialize }) {
        const scope = await resolveScope(auth.getUserOrFail());
        const centros = await new CentroService().index(scope);
        return serialize(CentroTransformer.transform(centros));
    }
    async store({ auth, request, serialize }) {
        const payload = await request.validateUsing(createCentroValidator);
        const scope = await resolveScope(auth.getUserOrFail());
        const centro = await new CentroService().store(scope, payload);
        return serialize(CentroTransformer.transform(centro));
    }
    async update({ auth, request, params, serialize }) {
        const payload = await request.validateUsing(updateCentroValidator);
        const scope = await resolveScope(auth.getUserOrFail());
        const centro = await new CentroService().update(scope, params.id, payload);
        return serialize(CentroTransformer.transform(centro));
    }
}
//# sourceMappingURL=centros_controller.js.map