import { BaseModel, column, hasMany } from '@adonisjs/lucid/orm'
import type { HasMany } from '@adonisjs/lucid/types/relations'
import Usuario from '#models/usuario'

export default class Perfil extends BaseModel {
  static table = 'perfil'

  @column({ isPrimary: true, columnName: 'id_perfil' })
  declare id: number

  @column()
  declare codigo: 'administrador' | 'administrador_general' | 'administrador_centro' | 'organizador'

  @column()
  declare nombre: string

  @column()
  declare descripcion: string | null

  @column()
  declare estado: boolean

  @hasMany(() => Usuario, { foreignKey: 'idPerfil' })
  declare usuarios: HasMany<typeof Usuario>
}
