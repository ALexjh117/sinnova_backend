import { Exception } from '@adonisjs/core/exceptions';
import Usuario from '#models/usuario';
import UsuarioService from '#services/usuario_service';
import UsuarioTransformer from '#transformers/usuario_transformer';
import { loginValidator } from '#validators/auth';
export default class AccessTokensController {
    async store({ request, serialize }) {
        const payload = await request.validateUsing(loginValidator);
        const user = await Usuario.verifyCredentials(payload.usuario, payload.password);
        if (!user.estado) {
            throw new Exception('La cuenta está inactiva', {
                status: 403,
                code: 'E_ACCOUNT_INACTIVE',
            });
        }
        const account = await new UsuarioService().loadAccount(user);
        const token = await Usuario.accessTokens.create(account);
        return serialize({
            user: UsuarioTransformer.transform(account),
            token: token.value.release(),
        });
    }
    async destroy({ auth, serialize }) {
        const user = auth.getUserOrFail();
        if (user.currentAccessToken) {
            await Usuario.accessTokens.delete(user, user.currentAccessToken.identifier);
        }
        return serialize({ message: 'Sesión cerrada' });
    }
}
//# sourceMappingURL=access_tokens_controller.js.map