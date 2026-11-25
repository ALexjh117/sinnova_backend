import { BaseModel, belongsTo, column, hasMany } from '@adonisjs/lucid/orm'
import type { BelongsTo, HasMany } from '@adonisjs/lucid/types/relations'
import { DateTime } from 'luxon'
import Asistencia from '#models/asistencia'
import Centro from '#models/centro'
import Usuario from '#models/usuario'

export type EstadoEvento = 'programado' | 'en_curso' | 'cerrado' | 'cancelado'

export default class Evento extends BaseModel {
  static table = 'evento'

  @column({ isPrimary: true, columnName: 'id_evento' })
  declare id: number

  @column({ columnName: 'id_cformacion' })
  declare idCformacion: number

  @column({ columnName: 'id_usuario_crea' })
  declare idUsuarioCrea: number

  @column()
  declare nombre: string

  @column()
  declare descripcion: string | null

  @column()
  declare lugar: string | null

  @column.date()
  declare fecha: DateTime

  @column({ columnName: 'hora_inicio' })
  declare horaInicio: string

  @column({ columnName: 'hora_fin' })
  declare horaFin: string

  @column()
  declare estado: EstadoEvento

  @column.dateTime({ autoCreate: true, columnName: 'created_at' })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true, columnName: 'updated_at' })
  declare updatedAt: DateTime

  @belongsTo(() => Centro, { foreignKey: 'idCformacion' })
  declare centro: BelongsTo<typeof Centro>

  @belongsTo(() => Usuario, { foreignKey: 'idUsuarioCrea' })
  declare creador: BelongsTo<typeof Usuario>

  @hasMany(() => Asistencia, { foreignKey: 'idEvento' })
  declare asistencias: HasMany<typeof Asistencia>
}
