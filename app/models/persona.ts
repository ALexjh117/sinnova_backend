import { BaseModel, column } from '@adonisjs/lucid/orm'
import { DateTime } from 'luxon'

export default class Persona extends BaseModel {
  static table = 'persona'

  @column({ isPrimary: true, columnName: 'id_persona' })
  declare id: number

  @column({ columnName: 'tipo_documento' })
  declare tipoDocumento: string

  @column({ columnName: 'numero_documento' })
  declare numeroDocumento: string

  @column()
  declare nombres: string

  @column()
  declare apellidos: string

  @column()
  declare sexo: string | null

  @column.date({ columnName: 'fecha_nacimiento' })
  declare fechaNacimiento: DateTime | null

  @column()
  declare estado: boolean

  @column.dateTime({ autoCreate: true, columnName: 'created_at' })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true, columnName: 'updated_at' })
  declare updatedAt: DateTime

  get fullName() {
    return `${this.nombres} ${this.apellidos}`.trim()
  }
}
