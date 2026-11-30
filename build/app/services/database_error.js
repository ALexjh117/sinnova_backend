import { Exception } from '@adonisjs/core/exceptions';
export function rethrowDatabaseError(error, fallbackMessage, duplicateMessage = 'Ya existe un registro con esos datos') {
    const code = error?.code;
    if (code === '23505') {
        throw new Exception(duplicateMessage, { status: 409, code: 'E_DUPLICATE' });
    }
    if (code === '23503') {
        throw new Exception('La relación indicada no existe o está siendo utilizada', {
            status: 409,
            code: 'E_RELATION_CONSTRAINT',
        });
    }
    if (code === '23514') {
        throw new Exception('El valor no cumple una restricción de la base de datos', {
            status: 422,
            code: 'E_CHECK_CONSTRAINT',
        });
    }
    if (code === '22001') {
        throw new Exception('El nombre o el documento supera el tamaño permitido', {
            status: 422,
            code: 'E_VALIDATION',
        });
    }
    if (code === '22021' || code === '54000') {
        throw new Exception('El código contiene caracteres que no se pueden guardar', {
            status: 422,
            code: 'E_VALIDATION',
        });
    }
    throw error instanceof Exception
        ? error
        : new Exception(fallbackMessage, { status: 500, code: 'E_DATABASE_ERROR' });
}
//# sourceMappingURL=database_error.js.map