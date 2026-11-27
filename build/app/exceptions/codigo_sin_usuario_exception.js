import { Exception } from '@adonisjs/core/exceptions';
export default class CodigoSinUsuarioException extends Exception {
    static status = 422;
    static code = 'E_CODIGO_SIN_USUARIO';
    lectura;
    constructor(lectura) {
        super('El código fue leído, pero no se encontró un usuario asociado.', {
            status: 422,
            code: 'E_CODIGO_SIN_USUARIO',
        });
        this.lectura = lectura;
    }
    async handle(error, ctx) {
        return ctx.response.status(error.status).json({
            message: error.message,
            code: error.code,
            lectura: error.lectura,
        });
    }
}
//# sourceMappingURL=codigo_sin_usuario_exception.js.map