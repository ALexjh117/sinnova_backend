import hash from '@adonisjs/core/services/hash'
import { BaseModel, belongsTo, column, computed } from '@adonisjs/lucid/orm'
import { withAuthFinder } from '@adonisjs/auth/mixins/lucid'
import { type AccessToken, DbAccessTokensProvider } from '@adonisjs/auth/access_tokens'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import { DateTime } from 'luxon'
import Centro from '#models/centro'
import Perfil from '#models/perfil'

const AuthFinder = withAuthFinder(hash, {
  uids: ['email', 'numeroDocumento'],
  passwordColumnName: 'password',
})

export default class Usuario extends AuthFinder(BaseModel) {
  static table = 'usuario'
  static accessTokens = DbAccessTokensProvider.forModel(Usuario)

  declare currentAccessToken?: AccessToken

  @column({ isPrimary: true, columnName: 'id_usuario' })
  declare id: number

  @column({ columnName: 'id_cformacion' })
  declare idCformacion: number

  @column({ columnName: 'id_perfil' })
  declare idPerfil: number

  @column()
  declare nombres: string

  @column()
  declare apellidos: string

  @column({ columnName: 'tipo_documento' })
  declare tipoDocumento: string

  @column({ columnName: 'numero_documento' })
  declare numeroDocumento: string

  @column({ columnName: 'correo' })
  declare email: string

  @column({ serializeAs: null })
  declare password: string

  @column()
  declare estado: boolean

  @column.dateTime({ autoCreate: true, columnName: 'created_at' })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true, columnName: 'updated_at' })
  declare updatedAt: DateTime

  @belongsTo(() => Perfil, { foreignKey: 'idPerfil' })
  declare perfil: BelongsTo<typeof Perfil>

  @belongsTo(() => Centro, { foreignKey: 'idCformacion' })
  declare centro: BelongsTo<typeof Centro>

  @computed()
  get fullName() {
    return `${this.nombres} ${this.apellidos}`.trim()
  }

  @computed()
  get initials() {
    const [first, last] = this.fullName.split(' ')
    if (first && last) {
      return `${first.charAt(0)}${last.charAt(0)}`.toUpperCase()
    }
    return first.slice(0, 2).toUpperCase()
  }
}
