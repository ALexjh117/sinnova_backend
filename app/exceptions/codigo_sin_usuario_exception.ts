import { Exception } from '@adonisjs/core/exceptions'
import type { HttpContext } from '@adonisjs/core/http'

export type LecturaDesconocida = {
  formato: string
  contenido: string
  visible: string
}

export default class CodigoSinUsuarioException extends Exception {
  static status = 422
  static code = 'E_CODIGO_SIN_USUARIO'

  lectura: LecturaDesconocida

  constructor(lectura: LecturaDesconocida) {
    super('El código fue leído, pero no se encontró un usuario asociado.', {
      status: 422,
      code: 'E_CODIGO_SIN_USUARIO',
    })
    this.lectura = lectura
  }

  async handle(error: this, ctx: HttpContext) {
    return ctx.response.status(error.status).json({
      message: error.message,
      code: error.code,
      lectura: error.lectura,
    })
  }
}
