import { Exception } from '@adonisjs/core/exceptions';
import { DateTime } from 'luxon';
import Centro from '#models/centro';
import Evento from '#models/evento';
import { assertCan } from '#services/access_control';
import { assertHorario } from '#services/horario';
import { rethrowDatabaseError } from '#services/database_error';
import { resolvePage } from '#services/pagination';
const TRANSICIONES = {
    programado: ['en_curso', 'cancelado'],
    en_curso: ['cerrado', 'cancelado'],
    cerrado: [],
    cancelado: [],
};
export default class EventoService {
    async index(scope, query) {
        assertCan(scope, 'eventos.ver');
        const { page, perPage } = resolvePage(query.page, query.perPage);
        const eventos = Evento.query()
            .where('idCformacion', scope.idCformacion)
            .preload('creador')
            .orderBy('fecha', 'desc')
            .orderBy('hora_inicio', 'desc');
        if (query.estado) {
            eventos.where('estado', query.estado);
        }
        if (query.fecha) {
            eventos.where('fecha', query.fecha);
        }
        return eventos.paginate(page, perPage);
    }
    async show(scope, id) {
        assertCan(scope, 'eventos.ver');
        return this.findOwned(scope, id);
    }
    async store(scope, payload) {
        assertCan(scope, 'eventos.gestionar');
        assertHorario(payload.horaInicio, payload.horaFin);
        await this.assertCentroActivo(scope.idCformacion);
        try {
            const evento = await Evento.create({
                idCformacion: scope.idCformacion,
                idUsuarioCrea: scope.idUsuario,
                nombre: payload.nombre,
                descripcion: payload.descripcion ?? null,
                lugar: payload.lugar ?? null,
                fecha: DateTime.fromISO(payload.fecha),
                horaInicio: payload.horaInicio,
                horaFin: payload.horaFin,
                estado: 'programado',
            });
            await evento.load('creador');
            return evento;
        }
        catch (error) {
            rethrowDatabaseError(error, 'No se pudo crear el evento');
        }
    }
    async update(scope, id, payload) {
        assertCan(scope, 'eventos.gestionar');
        const evento = await this.findOwned(scope, id);
        this.assertEditable(evento);
        const horaInicio = payload.horaInicio ?? evento.horaInicio.slice(0, 5);
        const horaFin = payload.horaFin ?? evento.horaFin.slice(0, 5);
        assertHorario(horaInicio, horaFin);
        evento.merge({
            nombre: payload.nombre ?? evento.nombre,
            descripcion: payload.descripcion === undefined ? evento.descripcion : payload.descripcion,
            lugar: payload.lugar === undefined ? evento.lugar : payload.lugar,
            fecha: payload.fecha ? DateTime.fromISO(payload.fecha) : evento.fecha,
            horaInicio,
            horaFin,
        });
        try {
            await evento.save();
        }
        catch (error) {
            rethrowDatabaseError(error, 'No se pudo actualizar el evento');
        }
        await evento.load('creador');
        return evento;
    }
    async cambiarEstado(scope, id, estado) {
        assertCan(scope, 'eventos.gestionar');
        const evento = await this.findOwned(scope, id);
        const permitidos = TRANSICIONES[evento.estado];
        if (!permitidos.includes(estado)) {
            throw new Exception(`El evento ${evento.estado} no puede pasar a ${estado}`, {
                status: 409,
                code: 'E_CONFLICT',
            });
        }
        evento.estado = estado;
        await evento.save();
        await evento.load('creador');
        return evento;
    }
    async findOwned(scope, id) {
        return Evento.query()
            .where('id', id)
            .where('idCformacion', scope.idCformacion)
            .preload('creador')
            .firstOrFail();
    }
    assertEditable(evento) {
        if (evento.estado === 'cerrado' || evento.estado === 'cancelado') {
            throw new Exception('El evento ya no se puede modificar', { status: 409, code: 'E_CONFLICT' });
        }
    }
    async assertCentroActivo(idCformacion) {
        const centro = await Centro.findOrFail(idCformacion);
        if (!centro.estado) {
            throw new Exception('El centro de formación está inactivo', { status: 409, code: 'E_CONFLICT' });
        }
    }
}
//# sourceMappingURL=evento_service.js.map