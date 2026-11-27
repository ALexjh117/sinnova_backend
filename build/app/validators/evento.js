import vine from '@vinejs/vine';
import { FECHA, HORA, pageQuery } from '#validators/common';
const hora = () => vine.string().regex(HORA);
const fecha = () => vine.string().regex(FECHA);
export const listEventosValidator = vine.create({
    page: pageQuery(),
    perPage: pageQuery(),
    estado: vine.enum(['programado', 'en_curso', 'cerrado', 'cancelado']).optional(),
    fecha: fecha().optional(),
});
export const createEventoValidator = vine.create({
    nombre: vine.string().trim().minLength(1).maxLength(160),
    descripcion: vine.string().trim().maxLength(2000).nullable().optional(),
    lugar: vine.string().trim().minLength(1).maxLength(160).nullable().optional(),
    fecha: fecha(),
    horaInicio: hora(),
    horaFin: hora(),
});
export const updateEventoValidator = vine.create({
    nombre: vine.string().trim().minLength(1).maxLength(160).optional(),
    descripcion: vine.string().trim().maxLength(2000).nullable().optional(),
    lugar: vine.string().trim().minLength(1).maxLength(160).nullable().optional(),
    fecha: fecha().optional(),
    horaInicio: hora().optional(),
    horaFin: hora().optional(),
});
export const estadoEventoValidator = vine.create({
    estado: vine.enum(['en_curso', 'cerrado', 'cancelado']),
});
//# sourceMappingURL=evento.js.map