export const PERFIL_CODIGOS = ['administrador', 'organizador'];
export const ACTIONS = [
    'regionales.ver',
    'regionales.gestionar',
    'centros.ver',
    'centros.gestionar',
    'perfiles.ver',
    'usuarios.ver',
    'usuarios.gestionar',
    'eventos.ver',
    'eventos.gestionar',
    'asistencias.ver',
    'asistencias.registrar',
    'certificados.ver',
    'certificados.emitir',
];
const OPERACION = [
    'regionales.ver',
    'centros.ver',
    'perfiles.ver',
    'eventos.ver',
    'eventos.gestionar',
    'asistencias.ver',
    'asistencias.registrar',
    'certificados.ver',
    'certificados.emitir',
];
export const PERMISSIONS = {
    administrador: ACTIONS,
    organizador: OPERACION,
};
//# sourceMappingURL=permissions.js.map