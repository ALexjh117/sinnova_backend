import type { HttpContext } from '@adonisjs/core/http'
import UsuarioService from '#services/usuario_service'
import UsuarioTransformer from '#transformers/usuario_transformer'
import { changePasswordValidator } from '#validators/account'

export default class ProfileController {
  async show({ auth, serialize }: HttpContext) {
    const account = await new UsuarioService().loadAccount(auth.getUserOrFail())

    return serialize(UsuarioTransformer.transform(account))
  }

  async password({ auth, request, serialize }: HttpContext) {
    const payload = await request.validateUsing(changePasswordValidator)
    const account = await new UsuarioService().changePassword(auth.getUserOrFail(), payload)

    return serialize(UsuarioTransformer.transform(account))
  }
}
