import { Exception } from '@adonisjs/core/exceptions';
import db from '@adonisjs/lucid/services/db';
import { DateTime } from 'luxon';
import Asistencia from '#models/asistencia';
import Persona from '#models/persona';
import PersonaIdentificador from '#models/persona_identificador';
import Usuario from '#models/usuario';
import { assertCan } from '#services/access_control';
import CodigoSinUsuarioException from '#exceptions/codigo_sin_usuario_exception';
import { interpretarCodigo } from '#services/codigo_parser';
import CertificadoService from '#services/certificado_service';
import EventoService from '#services/evento_service';
import { rethrowDatabaseError } from '#services/database_error';
import { resolvePage } from '#services/pagination';
export default class AsistenciaService {
    async index(scope, eventoId, page, perPage) {
        assertCan(scope, 'asistencias.ver');
        const evento = await new EventoService().findOwned(scope, eventoId);
        const paging = resolvePage(page, perPage);
        return Asistencia.query()
            .where('idEvento', evento.id)
            .preload('persona')
            .preload('registrador')
            .preload('certificado')
            .orderBy('fecha_hora_entrada', 'desc')
            .paginate(paging.page, paging.perPage);
    }
    async registrar(scope, eventoId, payload) {
        assertCan(scope, 'asistencias.registrar');
        const evento = await new EventoService().findOwned(scope, eventoId);
        this.assertEnCurso(evento);
        let persona;
        try {
            persona = await db.transaction(async (trx) => {
                const persona = await this.resolverPersona(trx, payload);
                if (payload.metodo === 'codigo_barras') {
                    await this.recordar(trx, persona.id, interpretarCodigo(payload.lecturaCruda ?? '', payload.formato));
                }
                else {
                    await this.recordarDocumento(trx, persona);
                }
                return persona;
            });
        }
        catch (error) {
            if (error instanceof Exception)
                throw error;
            rethrowDatabaseError(error, 'No se pudo registrar la entrada');
        }
        return this.abrirEntrada(scope, evento, persona, payload.metodo, payload.lecturaCruda);
    }
    async asociar(scope, eventoId, payload) {
        assertCan(scope, 'asistencias.registrar');
        const evento = await new EventoService().findOwned(scope, eventoId);
        this.assertEnCurso(evento);
        const lectura = interpretarCodigo(payload.lecturaCruda, payload.formato);
        if (lectura.esIlegible || (lectura.esCedulaOpaca && lectura.numeros.length === 0)) {
            throw new Exception('No se pudo leer la cédula. Enfócala de nuevo, sin reflejo.', {
                status: 422,
                code: 'E_VALIDATION',
            });
        }
        let persona;
        try {
            persona = await db.transaction(async (trx) => {
                await this.assertCodigoLibre(trx, lectura, payload.tipoDocumento, payload.numeroDocumento);
                const persona = await this.encontrarOCrearPorDocumento(trx, payload);
                await this.recordar(trx, persona.id, lectura);
                await this.recordarDocumento(trx, persona);
                return persona;
            });
        }
        catch (error) {
            if (error instanceof Exception)
                throw error;
            rethrowDatabaseError(error, 'No se pudo registrar la entrada');
        }
        return this.abrirEntrada(scope, evento, persona, 'codigo_barras', payload.lecturaCruda);
    }
    assertEnCurso(evento) {
        if (evento.estado !== 'en_curso') {
            throw new Exception('El evento no está en curso', { status: 409, code: 'E_CONFLICT' });
        }
    }
    async abrirEntrada(scope, evento, persona, metodo, lecturaCruda) {
        let asistencia;
        try {
            asistencia = await db.transaction(async (trx) => {
                const creada = await Asistencia.create({
                    idEvento: evento.id,
                    idPersona: persona.id,
                    idUsuarioRegistra: scope.idUsuario,
                    metodo,
                    lecturaCruda: lecturaCruda?.replace(/\0/g, '') || null,
                }, { client: trx });
                await new CertificadoService().crearConstancia(trx, evento, creada.id, scope.idUsuario);
                return creada;
            });
        }
        catch (error) {
            if (error instanceof Exception)
                throw error;
            const constraint = error.constraint;
            if (constraint === 'asistencia_evento_persona_uidx') {
                throw new Exception('Esta persona ya ingresó a este evento', {
                    status: 409,
                    code: 'E_DUPLICATE',
                });
            }
            rethrowDatabaseError(error, 'No se pudo registrar la entrada', 'Esta persona ya ingresó a este evento');
        }
        await asistencia.load('persona');
        await asistencia.load('registrador');
        await asistencia.load('certificado');
        return asistencia;
    }
    async resolverPersona(trx, payload) {
        if (payload.metodo === 'manual') {
            return this.encontrarOCrearPorDocumento(trx, {
                tipoDocumento: payload.tipoDocumento ?? 'CC',
                numeroDocumento: payload.numeroDocumento,
                nombres: payload.nombres,
                apellidos: payload.apellidos,
            });
        }
        const lectura = interpretarCodigo(payload.lecturaCruda ?? '', payload.formato);
        if (lectura.esIlegible || (lectura.esCedulaOpaca && lectura.numeros.length === 0)) {
            throw new Exception('No se pudo leer la cédula. Enfócala de nuevo, sin reflejo.', {
                status: 422,
                code: 'E_VALIDATION',
            });
        }
        const existente = await this.buscarPersona(trx, lectura);
        if (existente)
            return existente;
        if (lectura.esCedulaOpaca) {
            throw new Exception('No se pudo leer la cédula. Enfócala de nuevo, sin reflejo.', {
                status: 422,
                code: 'E_VALIDATION',
            });
        }
        if (lectura.puedeCrearPersona && lectura.cedula) {
            const nombres = this.nombrePersona(payload.nombres) ?? this.nombrePersona(lectura.cedula.nombres);
            const apellidos = this.nombrePersona(payload.apellidos) ?? this.nombrePersona(lectura.cedula.apellidos);
            if (!nombres || !apellidos) {
                throw new Exception('No se pudo leer el nombre en el código', {
                    status: 422,
                    code: 'E_VALIDATION',
                });
            }
            const nacimiento = lectura.cedula.fechaNacimiento
                ? DateTime.fromISO(lectura.cedula.fechaNacimiento)
                : null;
            return Persona.create({
                tipoDocumento: payload.tipoDocumento ?? 'CC',
                numeroDocumento: lectura.cedula.numeroDocumento.replace(/\0/g, '').trim().slice(0, 20),
                nombres,
                apellidos,
                sexo: lectura.cedula.sexo === 'M' || lectura.cedula.sexo === 'F' ? lectura.cedula.sexo : null,
                fechaNacimiento: nacimiento?.isValid ? nacimiento : null,
                estado: true,
            }, { client: trx });
        }
        throw new CodigoSinUsuarioException({
            formato: lectura.formato,
            contenido: lectura.contenido,
            visible: lectura.visible,
        });
    }
    async buscarPersona(trx, lectura) {
        if (lectura.claves.length > 0) {
            const identificador = await PersonaIdentificador.query({ client: trx })
                .whereIn('valor', lectura.claves)
                .first();
            if (identificador) {
                const persona = await Persona.query({ client: trx }).where('id', identificador.idPersona).first();
                if (persona)
                    return persona;
            }
        }
        return this.porNumero(trx, lectura.numeros);
    }
    async porNumero(trx, numeros) {
        if (numeros.length === 0)
            return null;
        const personas = await Persona.query({ client: trx }).whereIn('numeroDocumento', numeros);
        if (personas.length > 0)
            return this.preferir(personas);
        const usuarios = await Usuario.query({ client: trx })
            .whereIn('numeroDocumento', numeros)
            .where('estado', true);
        if (usuarios.length === 0)
            return null;
        return this.personaDesdeUsuario(trx, this.preferir(usuarios));
    }
    preferir(filas) {
        return filas.find((fila) => fila.tipoDocumento === 'CC') ?? filas[0];
    }
    async personaDesdeUsuario(trx, usuario) {
        const persona = await Persona.query({ client: trx })
            .where('tipoDocumento', usuario.tipoDocumento)
            .where('numeroDocumento', usuario.numeroDocumento)
            .first();
        if (persona)
            return persona;
        return Persona.create({
            tipoDocumento: usuario.tipoDocumento,
            numeroDocumento: usuario.numeroDocumento,
            nombres: usuario.nombres,
            apellidos: usuario.apellidos,
            estado: true,
        }, { client: trx });
    }
    async encontrarOCrearPorDocumento(trx, payload) {
        const numeroDocumento = payload.numeroDocumento.replace(/\0/g, '').trim().slice(0, 20);
        const persona = await Persona.query({ client: trx })
            .where('tipoDocumento', payload.tipoDocumento)
            .where('numeroDocumento', numeroDocumento)
            .first();
        if (persona)
            return persona;
        const usuario = await Usuario.query({ client: trx })
            .where('tipoDocumento', payload.tipoDocumento)
            .where('numeroDocumento', numeroDocumento)
            .where('estado', true)
            .first();
        const nombres = this.texto(payload.nombres) ?? usuario?.nombres;
        const apellidos = this.texto(payload.apellidos) ?? usuario?.apellidos;
        if (!nombres || !apellidos) {
            throw new Exception('Indica los nombres y apellidos para asociar este código.', {
                status: 422,
                code: 'E_VALIDATION',
            });
        }
        return Persona.create({
            tipoDocumento: payload.tipoDocumento,
            numeroDocumento,
            nombres,
            apellidos,
            estado: true,
        }, { client: trx });
    }
    async assertCodigoLibre(trx, lectura, tipoDocumento, numeroDocumento) {
        if (!lectura.clavePrincipal)
            return;
        const ocupado = await PersonaIdentificador.query({ client: trx })
            .where('valor', lectura.clavePrincipal)
            .first();
        if (!ocupado)
            return;
        const duena = await Persona.query({ client: trx }).where('id', ocupado.idPersona).first();
        if (!duena)
            return;
        if (duena.tipoDocumento === tipoDocumento && duena.numeroDocumento === numeroDocumento)
            return;
        throw new Exception('Este código ya está asociado a otra persona', {
            status: 409,
            code: 'E_DUPLICATE',
        });
    }
    async recordar(trx, idPersona, lectura) {
        for (const valor of lectura.claves) {
            const existente = await PersonaIdentificador.query({ client: trx }).where('valor', valor).first();
            if (existente)
                continue;
            try {
                await PersonaIdentificador.create({
                    idPersona,
                    formato: lectura.formato,
                    valor,
                    contenido: lectura.visible,
                }, { client: trx });
            }
            catch (error) {
                if (error.code === '23505')
                    continue;
                throw error;
            }
        }
    }
    nombrePersona(valor) {
        const limpio = this.texto(valor);
        if (!limpio || !/^[A-Za-zÁÉÍÓÚÑáéíóúñ ]+$/.test(limpio))
            return null;
        const palabras = limpio.split(' ').filter((parte) => parte.length >= 2);
        return palabras.length > 0 ? palabras.join(' ') : null;
    }
    texto(valor) {
        if (!valor)
            return null;
        const limpio = valor
            .replace(/\0/g, ' ')
            .replace(/[\u0001-\u001F]/g, ' ')
            .replace(/\s+/g, ' ')
            .trim()
            .slice(0, 120);
        return limpio || null;
    }
    async recordarDocumento(trx, persona) {
        await this.recordar(trx, persona.id, {
            formato: 'DOCUMENTO',
            contenido: persona.numeroDocumento,
            visible: persona.numeroDocumento,
            clavePrincipal: persona.numeroDocumento,
            claves: [persona.numeroDocumento, `DOC:${persona.numeroDocumento}`],
            numeros: [persona.numeroDocumento],
            cedula: null,
            esCedulaOpaca: false,
            esIlegible: false,
            puedeCrearPersona: false,
        });
    }
}
//# sourceMappingURL=asistencia_service.js.map