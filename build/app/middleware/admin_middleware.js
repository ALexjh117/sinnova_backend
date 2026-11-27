import { Exception } from '@adonisjs/core/exceptions';
import { resolveScope } from '#services/access_control';
export default class AdminMiddleware {
    async handle(ctx, next) {
        const scope = await resolveScope(ctx.auth.getUserOrFail());
        if (!scope.isAdmin) {
            throw new Exception('Solo un administrador puede hacer esta acción', {
                status: 403,
                code: 'E_FORBIDDEN',
            });
        }
        return next();
    }
}
//# sourceMappingURL=admin_middleware.js.map