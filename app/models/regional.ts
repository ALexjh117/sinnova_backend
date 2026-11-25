import { BaseModel, column, hasMany } from '@adonisjs/lucid/orm'
import type { HasMany } from '@adonisjs/lucid/types/relations'
import Centro from '#models/centro'

export default class Regional extends BaseModel {
  static table = 'regional'

  @column({ isPrimary: true, columnName: 'id_regional' })
  declare id: number

  @column()
  declare nombre: string

  @column()
  declare estado: boolean

  @hasMany(() => Centro, { foreignKey: 'idRegional' })
  declare centros: HasMany<typeof Centro>
}
