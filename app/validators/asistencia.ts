import vine from '@vinejs/vine'
import { pageQuery, TIPOS_DOCUMENTO } from '#validators/common'

export const listAsistenciasValidator = vine.create({
  page: pageQuery(),
  perPage: pageQuery(),
})

export const registrarAsistenciaValidator = vine.create({
  metodo: vine.enum(['codigo_barras', 'manual']),
  lecturaCruda: vine
    .string()
    .trim()
    .minLength(1)
    .maxLength(2000)
    .optional()
    .requiredWhen('metodo', '=', 'codigo_barras'),
  tipoDocumento: vine.enum(TIPOS_DOCUMENTO).optional(),
  numeroDocumento: vine
    .string()
    .trim()
    .minLength(1)
    .maxLength(20)
    .optional()
    .requiredWhen('metodo', '=', 'manual'),
  nombres: vine
    .string()
    .trim()
    .minLength(1)
    .maxLength(120)
    .optional()
    .requiredWhen('metodo', '=', 'manual'),
  apellidos: vine
    .string()
    .trim()
    .minLength(1)
    .maxLength(120)
    .optional()
    .requiredWhen('metodo', '=', 'manual'),
})
