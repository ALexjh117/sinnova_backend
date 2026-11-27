import { Exception } from '@adonisjs/core/exceptions';
export function assertHorario(horaInicio, horaFin) {
    if (horaFin <= horaInicio) {
        throw new Exception('La hora de fin tiene que ser posterior a la hora de inicio', {
            status: 422,
            code: 'E_VALIDATION',
        });
    }
}
//# sourceMappingURL=horario.js.map