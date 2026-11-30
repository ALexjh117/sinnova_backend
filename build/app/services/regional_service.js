import { Exception } from '@adonisjs/core/exceptions';
import Centro from '#models/centro';
import Regional from '#models/regional';
import { assertCan } from '#services/access_control';
import { rethrowDatabaseError } from '#services/database_error';
export default class RegionalService {
    async index(scope) {
        assertCan(scope, 'regionales.ver');
        const query = Regional.query().orderBy('nombre', 'asc');
        if (!scope.alcanceGlobal) {
            query.where('id', scope.idRegional);
        }
        else {
            query.where('estado', true);
        }
        return query;
    }
    async store(scope, payload) {
        assertCan(scope, 'regionales.gestionar');
        try {
            return await Regional.create({ nombre: payload.nombre, estado: true });
        }
        catch (error) {
            rethrowDatabaseError(error, 'No se pudo crear la regional', 'Ya existe una regional con ese nombre');
        }
    }
    async update(scope, id, payload) {
        assertCan(scope, 'regionales.gestionar');
        const regional = await Regional.findOrFail(id);
        if (payload.estado === false) {
            if (!regional.estado) {
                throw new Exception('La regional ya está inactiva', { status: 409, code: 'E_CONFLICT' });
            }
            const centroActivo = await Centro.query()
                .where('idRegional', regional.id)
                .where('estado', true)
                .first();
            if (centroActivo) {
                throw new Exception('Hay centros activos en esta regional', { status: 409, code: 'E_CONFLICT' });
            }
        }
        regional.merge({
            nombre: payload.nombre ?? regional.nombre,
            estado: payload.estado ?? regional.estado,
        });
        try {
            await regional.save();
        }
        catch (error) {
            rethrowDatabaseError(error, 'No se pudo actualizar la regional', 'Ya existe una regional con ese nombre');
        }
        return regional;
    }
}
//# sourceMappingURL=regional_service.js.map