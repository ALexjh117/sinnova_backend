import Perfil from '#models/perfil'
import { assertCan, type AccessScope } from '#services/access_control'

export default class PerfilService {
  async index(scope: AccessScope) {
    assertCan(scope, 'perfiles.ver')

    return Perfil.query().where('estado', true).orderBy('id', 'asc')
  }
}
