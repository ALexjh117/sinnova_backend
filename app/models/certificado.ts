import { BaseModel, belongsTo, column } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import { DateTime } from 'luxon'
import Asistencia from '#models/asistencia'
import Usuario from '#models/usuario'

export default class Certificado extends BaseModel {
  static table = 'certificado'

  @column({ isPrimary: true, columnName: 'id_certificado' })
  declare id: number

  @column({ columnName: 'id_asistencia' })
  declare idAsistencia: number

  @column({ columnName: 'id_usuario_emite' })
  declare idUsuarioEmite: number

  @column({ columnName: 'codigo_verificacion' })
  declare codigoVerificacion: string

  @column()
  declare folio: string

  @column.dateTime({ autoCreate: true, columnName: 'fecha_emision' })
  declare fechaEmision: DateTime

  @column()
  declare estado: 'emitido' | 'anulado'

  @belongsTo(() => Asistencia, { foreignKey: 'idAsistencia' })
  declare asistencia: BelongsTo<typeof Asistencia>

  @belongsTo(() => Usuario, { foreignKey: 'idUsuarioEmite' })
  declare emisor: BelongsTo<typeof Usuario>
}
