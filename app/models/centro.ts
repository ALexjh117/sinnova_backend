import { BaseModel, belongsTo, column } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import Regional from '#models/regional'

export default class Centro extends BaseModel {
  static table = 'c_formacion'

  @column({ isPrimary: true, columnName: 'id_cformacion' })
  declare id: number

  @column({ columnName: 'id_regional' })
  declare idRegional: number

  @column()
  declare nombre: string

  @column()
  declare estado: boolean

  @belongsTo(() => Regional, { foreignKey: 'idRegional' })
  declare regional: BelongsTo<typeof Regional>
}
