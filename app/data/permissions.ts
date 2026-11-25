export const PERFIL_CODIGOS = ['administrador', 'organizador'] as const

export type PerfilCodigo = (typeof PERFIL_CODIGOS)[number]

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
] as const

export type Action = (typeof ACTIONS)[number]

const OPERACION: Action[] = [
  'regionales.ver',
  'centros.ver',
  'perfiles.ver',
  'eventos.ver',
  'eventos.gestionar',
  'asistencias.ver',
  'asistencias.registrar',
  'certificados.ver',
  'certificados.emitir',
]

export const PERMISSIONS: Record<PerfilCodigo, readonly Action[]> = {
  administrador: ACTIONS,
  organizador: OPERACION,
}
