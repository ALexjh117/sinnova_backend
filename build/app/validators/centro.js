import vine from '@vinejs/vine';
export const createCentroValidator = vine.create({
    idRegional: vine.number().positive().withoutDecimals().exists({ table: 'regional', column: 'id_regional' }),
    nombre: vine.string().trim().minLength(1).maxLength(160),
});
export const updateCentroValidator = vine.create({
    nombre: vine.string().trim().minLength(1).maxLength(160).optional(),
    estado: vine.boolean().optional(),
});
//# sourceMappingURL=centro.js.map