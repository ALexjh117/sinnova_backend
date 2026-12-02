import vine from '@vinejs/vine';
import { pageQuery, TIPOS_DOCUMENTO } from '#validators/common';
export const listAfiliadosValidator = vine.create({
    page: pageQuery(),
    perPage: pageQuery(),
    q: vine.string().trim().minLength(1).maxLength(120).optional(),
    idCformacion: vine
        .string()
        .trim()
        .regex(/^\d+$/)
        .optional()
        .transform((value) => (value ? Number(value) : undefined)),
    incluirInactivos: vine
        .enum(['true', 'false'])
        .optional()
        .transform((value) => value === 'true'),
});
export const createAfiliadoValidator = vine.create({
    idCformacion: vine.number().withoutDecimals().positive().optional(),
    tipoDocumento: vine.enum(TIPOS_DOCUMENTO),
    numeroDocumento: vine.string().trim().minLength(1).maxLength(20),
    nombres: vine.string().trim().minLength(1).maxLength(120),
    apellidos: vine.string().trim().minLength(1).maxLength(120),
    genero: vine.string().trim().minLength(1).maxLength(20).optional(),
    correo: vine.string().trim().email().maxLength(160).optional(),
    telefono: vine.string().trim().minLength(1).maxLength(40).optional(),
    cargo: vine.string().trim().minLength(1).maxLength(120).optional(),
});
export const updateAfiliadoValidator = vine.create({
    tipoDocumento: vine.enum(TIPOS_DOCUMENTO).optional(),
    numeroDocumento: vine.string().trim().minLength(1).maxLength(20).optional(),
    nombres: vine.string().trim().minLength(1).maxLength(120).optional(),
    apellidos: vine.string().trim().minLength(1).maxLength(120).optional(),
    genero: vine.string().trim().minLength(1).maxLength(20).optional(),
    correo: vine.string().trim().email().maxLength(160).optional(),
    telefono: vine.string().trim().minLength(1).maxLength(40).optional(),
    cargo: vine.string().trim().minLength(1).maxLength(120).optional(),
    estado: vine.boolean().optional(),
});
export const importAfiliadosValidator = vine.create({
    idCformacion: vine
        .string()
        .trim()
        .regex(/^\d+$/)
        .optional()
        .transform((value) => (value ? Number(value) : undefined)),
});
//# sourceMappingURL=afiliado.js.map