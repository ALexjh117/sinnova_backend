import type { HttpContext } from '@adonisjs/core/http'
import AsistenciaService from '#services/asistencia_service'
import { resolveScope } from '#services/access_control'
import AsistenciaTransformer from '#transformers/asistencia_transformer'
import {
  asociarAsistenciaValidator,
  listAsistenciasValidator,
  registrarAsistenciaValidator,
} from '#validators/asistencia'

export default class AsistenciasController {
  async index({ auth, request, params, serialize }: HttpContext) {
    const payload = await request.validateUsing(listAsistenciasValidator, { data: request.qs() })
    const scope = await resolveScope(auth.getUserOrFail())
    const asistencias = await new AsistenciaService().index(
      scope,
      params.id,
      payload.page,
      payload.perPage
    )

    return serialize(AsistenciaTransformer.paginate(asistencias.all(), asistencias.getMeta()))
  }

  async store({ auth, request, params, serialize }: HttpContext) {
    const payload = await request.validateUsing(registrarAsistenciaValidator)
    const scope = await resolveScope(auth.getUserOrFail())
    const asistencia = await new AsistenciaService().registrar(scope, params.id, payload)

    return serialize(AsistenciaTransformer.transform(asistencia))
  }

  async asociar({ auth, request, params, serialize }: HttpContext) {
    const payload = await request.validateUsing(asociarAsistenciaValidator)
    const scope = await resolveScope(auth.getUserOrFail())
    const asistencia = await new AsistenciaService().asociar(scope, params.id, payload)

    return serialize(AsistenciaTransformer.transform(asistencia))
  }
}
