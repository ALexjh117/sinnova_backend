import { Exception } from '@adonisjs/core/exceptions'
import Usuario from '#models/usuario'
import { esAdministrador, esAlcanceGlobal, PERMISSIONS, type Action, type PerfilCodigo } from '#data/permissions'

export type AccessScope = {
  idUsuario: number
  idCformacion: number
  idRegional: number
  perfilCodigo: PerfilCodigo
  isAdmin: boolean
  alcanceGlobal: boolean
}

const scopeCache = new WeakMap<Usuario, Promise<AccessScope>>()

export function resolveScope(user: Usuario): Promise<AccessScope> {
  let pending = scopeCache.get(user)

  if (!pending) {
    pending = loadScope(user)
    scopeCache.set(user, pending)
  }

  return pending
}

async function loadScope(user: Usuario): Promise<AccessScope> {
  const account = await Usuario.query()
    .where('id', user.id)
    .preload('perfil')
    .preload('centro')
    .firstOrFail()

  const perfilCodigo = account.perfil.codigo

  return {
    idUsuario: account.id,
    idCformacion: account.idCformacion,
    idRegional: account.centro.idRegional,
    perfilCodigo,
    isAdmin: esAdministrador(perfilCodigo),
    alcanceGlobal: esAlcanceGlobal(perfilCodigo),
  }
}

export function assertCan(scope: AccessScope, action: Action) {
  if (!PERMISSIONS[scope.perfilCodigo].includes(action)) {
    throw new Exception('No tienes permiso para realizar esta acción', {
      status: 403,
      code: 'E_FORBIDDEN',
    })
  }
}
