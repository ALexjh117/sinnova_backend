import vine from '@vinejs/vine';
export const createRegionalValidator = vine.create({
    nombre: vine.string().trim().minLength(1).maxLength(120),
});
export const updateRegionalValidator = vine.create({
    nombre: vine.string().trim().minLength(1).maxLength(120).optional(),
    estado: vine.boolean().optional(),
});
//# sourceMappingURL=regional.js.map