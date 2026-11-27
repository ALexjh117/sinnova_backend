import vine from '@vinejs/vine';
const password = () => vine.string().minLength(8).maxLength(32);
export const changePasswordValidator = vine.create({
    currentPassword: vine.string().minLength(1).maxLength(32),
    password: password(),
    passwordConfirmation: password().sameAs('password'),
});
//# sourceMappingURL=account.js.map