import vine from '@vinejs/vine';
export const TIPOS_DOCUMENTO = ['CC', 'CE', 'PA', 'PPT'];
export const HORA = /^(?:[01]\d|2[0-3]):[0-5]\d$/;
export const FECHA = /^\d{4}-\d{2}-\d{2}$/;
export function pageQuery() {
    return vine
        .string()
        .regex(/^\d+$/)
        .optional()
        .transform((value) => Number(value));
}
//# sourceMappingURL=common.js.map