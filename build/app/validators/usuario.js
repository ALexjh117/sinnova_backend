import vine from '@vinejs/vine';
import { pageQuery, TIPOS_DOCUMENTO } from '#validators/common';
const password = () => vine.string().minLength(8).maxLength(32);
export const listUsuariosValidator = vine.create({
    page: pageQuery(),
    perPage: pageQuery(),
    incluirInactivos: vine
        .enum(['true', 'false'])
        .optional()
        .transform((value) => value === 'true'),
});
export const createUsuarioValidator = vine.create({
    nombres: vine.string().trim().minLength(1).maxLength(80),
    apellidos: vine.string().trim().minLength(1).maxLength(80),
    tipoDocumento: vine.enum(TIPOS_DOCUMENTO),
    numeroDocumento: vine.string().trim().minLength(1).maxLength(20),
    email: vine.string().trim().email().maxLength(160),
    password: password(),
    passwordConfirmation: password().sameAs('password'),
    idPerfil: vine.number().positive().withoutDecimals().exists({ table: 'perfil', column: 'id_perfil' }),
});
export const updateUsuarioValidator = vine.create({
    nombres: vine.string().trim().minLength(1).maxLength(80).optional(),
    apellidos: vine.string().trim().minLength(1).maxLength(80).optional(),
    tipoDocumento: vine.enum(TIPOS_DOCUMENTO).optional(),
    numeroDocumento: vine.string().trim().minLength(1).maxLength(20).optional(),
    email: vine.string().trim().email().maxLength(160).optional(),
    password: password().optional(),
    passwordConfirmation: vine
        .string()
        .sameAs('password')
        .optional()
        .requiredWhen((field) => Boolean(field.data.password)),
    idPerfil: vine
        .number()
        .positive()
        .withoutDecimals()
        .exists({ table: 'perfil', column: 'id_perfil' })
        .optional(),
    estado: vine.boolean().optional(),
});
//# sourceMappingURL=usuario.js.map