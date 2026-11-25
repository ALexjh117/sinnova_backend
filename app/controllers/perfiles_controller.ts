import type { HttpContext } from '@adonisjs/core/http'
import { resolveScope } from '#services/access_control'
import PerfilService from '#services/perfil_service'
import PerfilTransformer from '#transformers/perfil_transformer'

export default class PerfilesController {
  async index({ auth, serialize }: HttpContext) {
    const scope = await resolveScope(auth.getUserOrFail())
    const perfiles = await new PerfilService().index(scope)

    return serialize(PerfilTransformer.transform(perfiles))
  }
}
