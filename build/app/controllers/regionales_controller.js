import { resolveScope } from '#services/access_control';
import RegionalService from '#services/regional_service';
import RegionalTransformer from '#transformers/regional_transformer';
import { createRegionalValidator, updateRegionalValidator } from '#validators/regional';
export default class RegionalesController {
    async index({ auth, serialize }) {
        const scope = await resolveScope(auth.getUserOrFail());
        const regionales = await new RegionalService().index(scope);
        return serialize(RegionalTransformer.transform(regionales));
    }
    async store({ auth, request, serialize }) {
        const payload = await request.validateUsing(createRegionalValidator);
        const scope = await resolveScope(auth.getUserOrFail());
        const regional = await new RegionalService().store(scope, payload);
        return serialize(RegionalTransformer.transform(regional));
    }
    async update({ auth, request, params, serialize }) {
        const payload = await request.validateUsing(updateRegionalValidator);
        const scope = await resolveScope(auth.getUserOrFail());
        const regional = await new RegionalService().update(scope, params.id, payload);
        return serialize(RegionalTransformer.transform(regional));
    }
}
//# sourceMappingURL=regionales_controller.js.map