import { Exception } from '@adonisjs/core/exceptions';
import db from '@adonisjs/lucid/services/db';
import Asistencia from '#models/asistencia';
import Certificado from '#models/certificado';
import Evento from '#models/evento';
import Persona from '#models/persona';
import { assertCan } from '#services/access_control';
import EventoService from '#services/evento_service';
import { renderConstancia } from '#services/constancia_pdf';
import { rethrowDatabaseError } from '#services/database_error';
export default class CertificadoService {
    async index(scope, eventoId) {
        assertCan(scope, 'certificados.ver');
        const evento = await new EventoService().findOwned(scope, eventoId);
        return Certificado.query()
            .whereHas('asistencia', (asistencia) => asistencia.where('idEvento', evento.id))
            .preload('asistencia', (asistencia) => asistencia.preload('persona'))
            .orderBy('folio', 'asc');
    }
    async emitir(scope, eventoId) {
        assertCan(scope, 'certificados.emitir');
        const evento = await new EventoService().findOwned(scope, eventoId);
        if (evento.estado !== 'en_curso' && evento.estado !== 'cerrado') {
            throw new Exception('Las constancias se emiten cuando el evento está en curso o cerrado', {
                status: 409,
                code: 'E_CONFLICT',
            });
        }
        try {
            await db.transaction(async (trx) => {
                await trx.from('evento').where('id_evento', evento.id).forUpdate().first();
                const asistencias = await Asistencia.query({ client: trx })
                    .where('idEvento', evento.id)
                    .preload('certificado')
                    .orderBy('id_asistencia', 'asc');
                const pendientes = asistencias.filter((asistencia) => !asistencia.certificado);
                const year = evento.fecha.toFormat('yyyy');
                let consecutivo = asistencias.length - pendientes.length;
                for (const asistencia of pendientes) {
                    consecutivo += 1;
                    await Certificado.create({
                        idAsistencia: asistencia.id,
                        idUsuarioEmite: scope.idUsuario,
                        folio: `${year}-${evento.id}-${String(consecutivo).padStart(4, '0')}`,
                        estado: 'emitido',
                    }, { client: trx });
                }
            });
        }
        catch (error) {
            rethrowDatabaseError(error, 'No se pudieron emitir las constancias');
        }
        return this.index(scope, eventoId);
    }
    async anular(scope, id) {
        assertCan(scope, 'certificados.emitir');
        const certificado = await Certificado.query()
            .where('id', id)
            .whereHas('asistencia', (asistencia) => {
            asistencia.whereHas('evento', (evento) => evento.where('idCformacion', scope.idCformacion));
        })
            .preload('asistencia', (asistencia) => {
            asistencia.preload('persona');
            asistencia.preload('evento');
        })
            .firstOrFail();
        if (certificado.estado === 'anulado') {
            throw new Exception('Esta constancia ya está anulada', { status: 409, code: 'E_CONFLICT' });
        }
        certificado.estado = 'anulado';
        await certificado.save();
        return certificado;
    }
    async opciones(payload) {
        const persona = await Persona.query()
            .where('tipoDocumento', payload.tipoDocumento ?? 'CC')
            .where('numeroDocumento', payload.numeroDocumento)
            .first();
        if (!persona)
            return [];
        const asistencias = await Asistencia.query()
            .where('idPersona', persona.id)
            .whereHas('evento', (evento) => evento.whereIn('estado', ['en_curso', 'cerrado']))
            .preload('evento')
            .preload('certificado');
        return asistencias
            .sort((left, right) => right.evento.fecha.toMillis() - left.evento.fecha.toMillis())
            .map((asistencia) => ({
            idEvento: asistencia.evento.id,
            nombre: asistencia.evento.nombre,
            fecha: asistencia.evento.fecha.toISODate(),
            lugar: asistencia.evento.lugar,
            estadoConstancia: asistencia.certificado?.estado ?? 'pendiente',
        }));
    }
    async resumen(id) {
        const evento = await Evento.findOrFail(id);
        if (evento.estado !== 'en_curso' && evento.estado !== 'cerrado') {
            throw new Exception('La constancia se genera cuando el evento está en curso o cerrado', {
                status: 409,
                code: 'E_CONFLICT',
            });
        }
        return {
            id: evento.id,
            nombre: evento.nombre,
            fecha: evento.fecha.toISODate(),
            lugar: evento.lugar,
            estado: evento.estado,
        };
    }
    async generar(payload) {
        const evento = await Evento.findOrFail(payload.idEvento);
        if (evento.estado !== 'en_curso' && evento.estado !== 'cerrado') {
            throw new Exception('La constancia se genera cuando el evento está en curso o cerrado', {
                status: 409,
                code: 'E_CONFLICT',
            });
        }
        const persona = await Persona.query()
            .where('tipoDocumento', payload.tipoDocumento ?? 'CC')
            .where('numeroDocumento', payload.numeroDocumento)
            .first();
        const asistencia = persona
            ? await Asistencia.query()
                .where('idEvento', evento.id)
                .where('idPersona', persona.id)
                .preload('certificado')
                .first()
            : null;
        if (!asistencia) {
            throw new Exception('No hay una asistencia registrada con ese documento en este evento', {
                status: 404,
                code: 'E_ROW_NOT_FOUND',
            });
        }
        if (asistencia.certificado?.estado === 'anulado') {
            throw new Exception('Esta constancia fue anulada', { status: 409, code: 'E_CONFLICT' });
        }
        if (!asistencia.certificado) {
            try {
                await db.transaction(async (trx) => {
                    await trx.from('evento').where('id_evento', evento.id).forUpdate().first();
                    const yaExiste = await Certificado.query({ client: trx })
                        .where('idAsistencia', asistencia.id)
                        .first();
                    if (yaExiste)
                        return;
                    await this.crearConstancia(trx, evento, asistencia.id, asistencia.idUsuarioRegistra);
                });
            }
            catch (error) {
                rethrowDatabaseError(error, 'No se pudo generar la constancia');
            }
        }
        return Certificado.query()
            .where('idAsistencia', asistencia.id)
            .preload('asistencia', (query) => {
            query.preload('persona');
            query.preload('evento');
        })
            .firstOrFail();
    }
    async descargar(codigo) {
        const certificado = await this.verificar(codigo);
        if (certificado.estado === 'anulado') {
            throw new Exception('Esta constancia fue anulada', { status: 409, code: 'E_CONFLICT' });
        }
        const persona = certificado.asistencia.persona;
        const evento = certificado.asistencia.evento;
        const cuando = `${evento.fecha.toISODate()} de ${String(evento.horaInicio).slice(0, 5)} a ${String(evento.horaFin).slice(0, 5)}`;
        const publico = 'https://sinova.cloudsenactpi.net';
        const contenido = await renderConstancia({
            nombre: persona.fullName,
            documento: `${persona.tipoDocumento} ${persona.numeroDocumento}`,
            evento: evento.nombre,
            cuando,
            lugar: evento.lugar,
            folio: certificado.folio,
            codigo: certificado.codigoVerificacion,
            verificacionUrl: `${publico}/constancia/verificar?codigo=${encodeURIComponent(certificado.codigoVerificacion)}`,
        });
        return { contenido, folio: certificado.folio };
    }
    async crearConstancia(client, evento, asistenciaId, idUsuarioEmite) {
        await client.from('evento').where('id_evento', evento.id).forUpdate().first();
        const yaExiste = await Certificado.query({ client }).where('idAsistencia', asistenciaId).first();
        if (yaExiste)
            return yaExiste;
        const emitidas = await Certificado.query({ client })
            .whereHas('asistencia', (query) => query.where('idEvento', evento.id))
            .count('* as total');
        const consecutivo = Number(emitidas[0].$extras.total) + 1;
        return Certificado.create({
            idAsistencia: asistenciaId,
            idUsuarioEmite,
            folio: `${evento.fecha.toFormat('yyyy')}-${evento.id}-${String(consecutivo).padStart(4, '0')}`,
            estado: 'emitido',
        }, { client });
    }
    async verificar(codigo) {
        return Certificado.query()
            .where('codigoVerificacion', codigo)
            .preload('asistencia', (asistencia) => {
            asistencia.preload('persona');
            asistencia.preload('evento');
        })
            .firstOrFail();
    }
}
//# sourceMappingURL=certificado_service.js.map