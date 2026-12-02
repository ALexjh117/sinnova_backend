export const PERFIL_CODIGOS = [
    'administrador',
    'administrador_general',
    'administrador_centro',
    'organizador',
];
export function esAdministrador(codigo) {
    return codigo === 'administrador' || codigo === 'administrador_general' || codigo === 'administrador_centro';
}
export function esAlcanceGlobal(codigo) {
    return codigo === 'administrador' || codigo === 'administrador_general';
}
export const ACTIONS = [
    'regionales.ver',
    'regionales.gestionar',
    'centros.ver',
    'centros.gestionar',
    'perfiles.ver',
    'usuarios.ver',
    'usuarios.gestionar',
    'afiliados.ver',
    'afiliados.gestionar',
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
    'afiliados.ver',
    'eventos.ver',
    'eventos.gestionar',
    'asistencias.ver',
    'asistencias.registrar',
    'certificados.ver',
    'certificados.emitir',
];
const CENTRO = [
    'regionales.ver',
    'centros.ver',
    'perfiles.ver',
    'usuarios.ver',
    'usuarios.gestionar',
    'afiliados.ver',
    'afiliados.gestionar',
    'eventos.ver',
    'eventos.gestionar',
    'asistencias.ver',
    'asistencias.registrar',
    'certificados.ver',
    'certificados.emitir',
];
export const PERMISSIONS = {
    administrador: ACTIONS,
    administrador_general: ACTIONS,
    administrador_centro: CENTRO,
    organizador: OPERACION,
};
//# sourceMappingURL=permissions.js.map