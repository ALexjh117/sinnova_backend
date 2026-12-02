import { Exception } from '@adonisjs/core/exceptions';
export default class NoAfiliadoException extends Exception {
    static status = 404;
    static code = 'E_NO_AFILIADO';
    lectura;
    numeroDocumento;
    constructor(options) {
        const numero = options?.numeroDocumento?.trim() || null;
        const mensaje = numero
            ? `La cédula ${numero} no está en la lista de afiliados del centro.`
            : 'Esta persona no está en la lista de afiliados del centro.';
        super(mensaje, {
            status: 404,
            code: 'E_NO_AFILIADO',
        });
        this.lectura = options?.lectura ?? null;
        this.numeroDocumento = numero;
    }
    async handle(error, ctx) {
        return ctx.response.status(error.status).json({
            message: error.message,
            code: error.code,
            numeroDocumento: error.numeroDocumento,
            lectura: error.lectura,
        });
    }
}
//# sourceMappingURL=no_afiliado_exception.js.map