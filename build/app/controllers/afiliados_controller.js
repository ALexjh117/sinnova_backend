import { Exception } from '@adonisjs/core/exceptions';
import AfiliadoService from '#services/afiliado_service';
import { resolveScope } from '#services/access_control';
import AfiliadoTransformer from '#transformers/afiliado_transformer';
import { createAfiliadoValidator, importAfiliadosValidator, listAfiliadosValidator, updateAfiliadoValidator, } from '#validators/afiliado';
export default class AfiliadosController {
    async index({ auth, request, serialize }) {
        const payload = await request.validateUsing(listAfiliadosValidator, { data: request.qs() });
        const scope = await resolveScope(auth.getUserOrFail());
        const afiliados = await new AfiliadoService().index(scope, payload);
        return serialize(AfiliadoTransformer.paginate(afiliados.all(), afiliados.getMeta()));
    }
    async store({ auth, request, serialize }) {
        const payload = await request.validateUsing(createAfiliadoValidator);
        const scope = await resolveScope(auth.getUserOrFail());
        const afiliado = await new AfiliadoService().store(scope, payload);
        return serialize(AfiliadoTransformer.transform(afiliado));
    }
    async update({ auth, request, params, serialize }) {
        const payload = await request.validateUsing(updateAfiliadoValidator);
        const scope = await resolveScope(auth.getUserOrFail());
        const afiliado = await new AfiliadoService().update(scope, params.id, payload);
        return serialize(AfiliadoTransformer.transform(afiliado));
    }
    async importar({ auth, request }) {
        const payload = await request.validateUsing(importAfiliadosValidator);
        const archivo = request.file('archivo', {
            size: '10mb',
            extnames: ['xlsx', 'xls'],
        });
        if (!archivo) {
            throw new Exception('Adjunta el archivo Excel de afiliados', {
                status: 422,
                code: 'E_VALIDATION',
            });
        }
        if (!archivo.isValid) {
            throw new Exception(archivo.errors[0]?.message ?? 'Archivo inválido', {
                status: 422,
                code: 'E_VALIDATION',
            });
        }
        const tmpPath = archivo.tmpPath;
        if (!tmpPath) {
            throw new Exception('No se pudo leer el archivo subido', {
                status: 422,
                code: 'E_VALIDATION',
            });
        }
        const scope = await resolveScope(auth.getUserOrFail());
        const resultado = await new AfiliadoService().importar(scope, tmpPath, payload.idCformacion);
        return {
            data: resultado,
            message: `Importación lista: ${resultado.creados} nuevos, ${resultado.actualizados} actualizados, ${resultado.omitidos} omitidos.`,
        };
    }
}
//# sourceMappingURL=afiliados_controller.js.map