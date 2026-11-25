import { BaseModel, belongsTo, column, hasOne } from '@adonisjs/lucid/orm'
import type { BelongsTo, HasOne } from '@adonisjs/lucid/types/relations'
import { DateTime } from 'luxon'
import Certificado from '#models/certificado'
import Evento from '#models/evento'
import Persona from '#models/persona'
import Usuario from '#models/usuario'

export default class Asistencia extends BaseModel {
  static table = 'asistencia'

  @column({ isPrimary: true, columnName: 'id_asistencia' })
  declare id: number

  @column({ columnName: 'id_evento' })
  declare idEvento: number

  @column({ columnName: 'id_persona' })
  declare idPersona: number

  @column({ columnName: 'id_usuario_registra' })
  declare idUsuarioRegistra: number

  @column.dateTime({ autoCreate: true, columnName: 'fecha_hora_entrada' })
  declare fechaHoraEntrada: DateTime

  @column()
  declare metodo: 'codigo_barras' | 'manual'

  @column({ columnName: 'lectura_cruda' })
  declare lecturaCruda: string | null

  @belongsTo(() => Evento, { foreignKey: 'idEvento' })
  declare evento: BelongsTo<typeof Evento>

  @belongsTo(() => Persona, { foreignKey: 'idPersona' })
  declare persona: BelongsTo<typeof Persona>

  @belongsTo(() => Usuario, { foreignKey: 'idUsuarioRegistra' })
  declare registrador: BelongsTo<typeof Usuario>

  @hasOne(() => Certificado, { foreignKey: 'idAsistencia' })
  declare certificado: HasOne<typeof Certificado>
}
