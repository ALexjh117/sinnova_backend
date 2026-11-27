import { Exception } from '@adonisjs/core/exceptions';
export default class ActiveAccountMiddleware {
    async handle(ctx, next) {
        const user = ctx.auth.getUserOrFail();
        if (!user.estado) {
            throw new Exception('La cuenta está inactiva', {
                status: 403,
                code: 'E_ACCOUNT_INACTIVE',
            });
        }
        return next();
    }
}
//# sourceMappingURL=active_account_middleware.js.map