import { Exception } from '@adonisjs/core/exceptions';
import Centro from '#models/centro';
import Evento from '#models/evento';
import Regional from '#models/regional';
import { assertCan } from '#services/access_control';
import { rethrowDatabaseError } from '#services/database_error';
export default class CentroService {
    async index(scope) {
        assertCan(scope, 'centros.ver');
        const query = Centro.query().preload('regional').orderBy('nombre', 'asc');
        if (!scope.alcanceGlobal) {
            query.where('id', scope.idCformacion);
        }
        else {
            query.where('estado', true);
        }
        return query;
    }
    async store(scope, payload) {
        assertCan(scope, 'centros.gestionar');
        const regional = await Regional.findOrFail(payload.idRegional);
        if (!regional.estado) {
            throw new Exception('La regional está inactiva', { status: 409, code: 'E_CONFLICT' });
        }
        try {
            const centro = await Centro.create({
                idRegional: regional.id,
                nombre: payload.nombre,
                estado: true,
            });
            await centro.load('regional');
            return centro;
        }
        catch (error) {
            rethrowDatabaseError(error, 'No se pudo crear el centro', 'Ya existe un centro con ese nombre en la regional');
        }
    }
    async update(scope, id, payload) {
        assertCan(scope, 'centros.gestionar');
        const centro = await Centro.query().where('id', id).preload('regional').firstOrFail();
        if (payload.estado === false) {
            if (!centro.estado) {
                throw new Exception('El centro ya está inactivo', { status: 409, code: 'E_CONFLICT' });
            }
            const eventoAbierto = await Evento.query()
                .where('idCformacion', centro.id)
                .whereIn('estado', ['programado', 'en_curso'])
                .first();
            if (eventoAbierto) {
                throw new Exception('El centro tiene eventos programados o en curso', {
                    status: 409,
                    code: 'E_CONFLICT',
                });
            }
        }
        centro.merge({
            nombre: payload.nombre ?? centro.nombre,
            estado: payload.estado ?? centro.estado,
        });
        try {
            await centro.save();
        }
        catch (error) {
            rethrowDatabaseError(error, 'No se pudo actualizar el centro', 'Ya existe un centro con ese nombre en la regional');
        }
        return centro;
    }
}
//# sourceMappingURL=centro_service.js.map