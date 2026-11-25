import type { HttpContext } from '@adonisjs/core/http'
import { resolveScope } from '#services/access_control'
import UsuarioService from '#services/usuario_service'
import UsuarioTransformer from '#transformers/usuario_transformer'
import {
  createUsuarioValidator,
  listUsuariosValidator,
  updateUsuarioValidator,
} from '#validators/usuario'

export default class UsuariosController {
  async index({ auth, request, serialize }: HttpContext) {
    const payload = await request.validateUsing(listUsuariosValidator, { data: request.qs() })
    const scope = await resolveScope(auth.getUserOrFail())
    const users = await new UsuarioService().index(scope, payload)

    return serialize(UsuarioTransformer.paginate(users.all(), users.getMeta()))
  }

  async store({ auth, request, serialize }: HttpContext) {
    const payload = await request.validateUsing(createUsuarioValidator)
    const scope = await resolveScope(auth.getUserOrFail())
    const user = await new UsuarioService().store(scope, payload)

    return serialize(UsuarioTransformer.transform(user))
  }

  async show({ auth, params, serialize }: HttpContext) {
    const scope = await resolveScope(auth.getUserOrFail())
    const user = await new UsuarioService().show(scope, params.id)

    return serialize(UsuarioTransformer.transform(user))
  }

  async update({ auth, request, params, serialize }: HttpContext) {
    const payload = await request.validateUsing(updateUsuarioValidator)
    const scope = await resolveScope(auth.getUserOrFail())
    const user = await new UsuarioService().update(scope, params.id, payload)

    return serialize(UsuarioTransformer.transform(user))
  }
}
