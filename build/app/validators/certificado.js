import vine from '@vinejs/vine';
import { TIPOS_DOCUMENTO } from '#validators/common';
export const anularConstanciaValidator = vine.create({
    estado: vine.enum(['anulado']),
});
export const generarConstanciaValidator = vine.create({
    idEvento: vine.number().positive().withoutDecimals(),
    tipoDocumento: vine.enum(TIPOS_DOCUMENTO).optional(),
    numeroDocumento: vine.string().trim().minLength(1).maxLength(20),
});
export const opcionesConstanciaValidator = vine.create({
    tipoDocumento: vine.enum(TIPOS_DOCUMENTO).optional(),
    numeroDocumento: vine.string().trim().minLength(1).maxLength(20),
});
//# sourceMappingURL=certificado.js.map