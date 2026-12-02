import { Exception } from '@adonisjs/core/exceptions'
import type { HttpContext } from '@adonisjs/core/http'
import type { LecturaDesconocida } from '#exceptions/codigo_sin_usuario_exception'

export default class NoAfiliadoException extends Exception {
  static status = 404
  static code = 'E_NO_AFILIADO'

  lectura: LecturaDesconocida | null
  numeroDocumento: string | null

  constructor(options?: { numeroDocumento?: string | null; lectura?: LecturaDesconocida | null }) {
    const numero = options?.numeroDocumento?.trim() || null
    const mensaje = numero
      ? `La cédula ${numero} no está en la lista de afiliados del centro.`
      : 'Esta persona no está en la lista de afiliados del centro.'

    super(mensaje, {
      status: 404,
      code: 'E_NO_AFILIADO',
    })
    this.lectura = options?.lectura ?? null
    this.numeroDocumento = numero
  }

  async handle(error: this, ctx: HttpContext) {
    return ctx.response.status(error.status).json({
      message: error.message,
      code: error.code,
      numeroDocumento: error.numeroDocumento,
      lectura: error.lectura,
    })
  }
}
