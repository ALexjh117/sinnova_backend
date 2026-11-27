import { resolveScope } from '#services/access_control';
import EventoService from '#services/evento_service';
import EventoTransformer from '#transformers/evento_transformer';
import { createEventoValidator, estadoEventoValidator, listEventosValidator, updateEventoValidator, } from '#validators/evento';
export default class EventosController {
    async index({ auth, request, serialize }) {
        const payload = await request.validateUsing(listEventosValidator, { data: request.qs() });
        const scope = await resolveScope(auth.getUserOrFail());
        const eventos = await new EventoService().index(scope, payload);
        return serialize(EventoTransformer.paginate(eventos.all(), eventos.getMeta()));
    }
    async store({ auth, request, serialize }) {
        const payload = await request.validateUsing(createEventoValidator);
        const scope = await resolveScope(auth.getUserOrFail());
        const evento = await new EventoService().store(scope, payload);
        return serialize(EventoTransformer.transform(evento));
    }
    async show({ auth, params, serialize }) {
        const scope = await resolveScope(auth.getUserOrFail());
        const evento = await new EventoService().show(scope, params.id);
        return serialize(EventoTransformer.transform(evento));
    }
    async update({ auth, request, params, serialize }) {
        const payload = await request.validateUsing(updateEventoValidator);
        const scope = await resolveScope(auth.getUserOrFail());
        const evento = await new EventoService().update(scope, params.id, payload);
        return serialize(EventoTransformer.transform(evento));
    }
    async estado({ auth, request, params, serialize }) {
        const payload = await request.validateUsing(estadoEventoValidator);
        const scope = await resolveScope(auth.getUserOrFail());
        const evento = await new EventoService().cambiarEstado(scope, params.id, payload.estado);
        return serialize(EventoTransformer.transform(evento));
    }
}
//# sourceMappingURL=eventos_controller.js.map