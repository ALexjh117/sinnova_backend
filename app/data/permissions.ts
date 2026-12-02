export const PERFIL_CODIGOS = [
  'administrador',
  'administrador_general',
  'administrador_centro',
  'organizador',
] as const

export function esAdministrador(codigo: string | null | undefined) {
  return codigo === 'administrador' || codigo === 'administrador_general' || codigo === 'administrador_centro'
}

export function esAlcanceGlobal(codigo: string | null | undefined) {
  return codigo === 'administrador' || codigo === 'administrador_general'
}

export type PerfilCodigo = (typeof PERFIL_CODIGOS)[number]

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
] as const

export type Action = (typeof ACTIONS)[number]

const OPERACION: Action[] = [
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
]

const CENTRO: Action[] = [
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
]

export const PERMISSIONS: Record<PerfilCodigo, readonly Action[]> = {
  administrador: ACTIONS,
  administrador_general: ACTIONS,
  administrador_centro: CENTRO,
  organizador: OPERACION,
}
