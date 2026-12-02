import { BaseModel, belongsTo, column } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import { DateTime } from 'luxon'
import Centro from '#models/centro'

export default class Afiliado extends BaseModel {
  static table = 'afiliado'

  @column({ isPrimary: true, columnName: 'id_afiliado' })
  declare id: number

  @column({ columnName: 'id_cformacion' })
  declare idCformacion: number

  @column({ columnName: 'tipo_documento' })
  declare tipoDocumento: string

  @column({ columnName: 'numero_documento' })
  declare numeroDocumento: string

  @column()
  declare nombres: string

  @column()
  declare apellidos: string

  @column()
  declare genero: string | null

  @column()
  declare correo: string | null

  @column()
  declare telefono: string | null

  @column()
  declare cargo: string | null

  @column({ columnName: 'centro_nombre' })
  declare centroNombre: string | null

  @column()
  declare estado: boolean

  @column.dateTime({ autoCreate: true, columnName: 'created_at' })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true, columnName: 'updated_at' })
  declare updatedAt: DateTime

  @belongsTo(() => Centro, { foreignKey: 'idCformacion' })
  declare centro: BelongsTo<typeof Centro>

  get fullName() {
    return `${this.nombres} ${this.apellidos}`.trim()
  }
}
