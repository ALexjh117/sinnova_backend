import { resolveScope } from '#services/access_control';
import CertificadoService from '#services/certificado_service';
import CertificadoTransformer from '#transformers/certificado_transformer';
import OpcionConstanciaTransformer from '#transformers/opcion_constancia_transformer';
import { anularConstanciaValidator, generarConstanciaValidator, opcionesConstanciaValidator, } from '#validators/certificado';
export default class CertificadosController {
    async index({ auth, params, serialize }) {
        const scope = await resolveScope(auth.getUserOrFail());
        const certificados = await new CertificadoService().index(scope, params.id);
        return serialize(CertificadoTransformer.transform(certificados));
    }
    async store({ auth, params, serialize }) {
        const scope = await resolveScope(auth.getUserOrFail());
        const certificados = await new CertificadoService().emitir(scope, params.id);
        return serialize(CertificadoTransformer.transform(certificados));
    }
    async anular({ auth, request, params, serialize }) {
        await request.validateUsing(anularConstanciaValidator);
        const scope = await resolveScope(auth.getUserOrFail());
        const certificado = await new CertificadoService().anular(scope, params.id);
        return serialize(CertificadoTransformer.transform(certificado));
    }
    async opciones({ request, serialize }) {
        const payload = await request.validateUsing(opcionesConstanciaValidator);
        const opciones = await new CertificadoService().opciones(payload);
        return serialize(OpcionConstanciaTransformer.transform(opciones));
    }
    async evento({ params, serialize }) {
        const evento = await new CertificadoService().resumen(Number(params.id));
        return serialize(evento);
    }
    async generar({ request, serialize }) {
        const payload = await request.validateUsing(generarConstanciaValidator);
        const certificado = await new CertificadoService().generar(payload);
        return serialize(CertificadoTransformer.transform(certificado));
    }
    async descarga({ params, response }) {
        const archivo = await new CertificadoService().descargar(params.codigo);
        response.type('application/pdf');
        response.header('content-disposition', `attachment; filename="constancia-${archivo.folio}.pdf"`);
        return response.send(archivo.contenido);
    }
    async show({ params, serialize }) {
        const certificado = await new CertificadoService().verificar(params.codigo);
        return serialize(CertificadoTransformer.transform(certificado));
    }
}
//# sourceMappingURL=certificados_controller.js.map