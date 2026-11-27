import vine from '@vinejs/vine';
export const loginValidator = vine.create({
    usuario: vine.string().trim().minLength(1).maxLength(160),
    password: vine.string(),
});
//# sourceMappingURL=auth.js.map