import { BaseModel, column } from '@adonisjs/lucid/orm'
import { DateTime } from 'luxon'

export default class PersonaIdentificador extends BaseModel {
  static table = 'persona_identificador'

  @column({ isPrimary: true, columnName: 'id_identificador' })
  declare id: number

  @column({ columnName: 'id_persona' })
  declare idPersona: number

  @column()
  declare formato: string

  @column()
  declare valor: string

  @column()
  declare contenido: string | null

  @column.dateTime({ autoCreate: true, columnName: 'created_at' })
  declare createdAt: DateTime
}
