import { BaseCommand, flags } from '@adonisjs/core/ace'
import type { CommandOptions } from '@adonisjs/core/types/ace'
import db from '@adonisjs/lucid/services/db'
import Centro from '#models/centro'
import Perfil from '#models/perfil'
import Regional from '#models/regional'
import Usuario from '#models/usuario'

export default class CrearAdministrador extends BaseCommand {
  static commandName = 'usuario:crear-administrador'
  static description = 'Crea la regional, el centro y el primer administrador'

  static options: CommandOptions = {
    startApp: true,
  }

  @flags.string({ description: 'Nombre de la regional' })
  declare regional: string

  @flags.string({ description: 'Nombre del centro de formación' })
  declare centro: string

  @flags.string({ description: 'Nombres del administrador' })
  declare nombres: string

  @flags.string({ description: 'Apellidos del administrador' })
  declare apellidos: string

  @flags.string({ description: 'Número de documento' })
  declare documento: string

  @flags.string({ description: 'Correo de acceso' })
  declare correo: string

  @flags.string({ description: 'Clave inicial, mínimo 8 caracteres' })
  declare password: string

  async run() {
    const missing = [
      ['regional', this.regional],
      ['centro', this.centro],
      ['nombres', this.nombres],
      ['apellidos', this.apellidos],
      ['documento', this.documento],
      ['correo', this.correo],
      ['password', this.password],
    ].filter(([, value]) => !value)

    if (missing.length > 0 || this.password.length < 8) {
      this.logger.error(
        'Indica --regional --centro --nombres --apellidos --documento --correo y --password (mínimo 8).'
      )
      this.exitCode = 1
      return
    }

    const perfil = await Perfil.findBy('codigo', 'administrador')
    if (!perfil) {
      this.logger.error('No existe el perfil administrador. Ejecuta primero database/schema.sql.')
      this.exitCode = 1
      return
    }

    await db.transaction(async (trx) => {
      let regional = await Regional.query({ client: trx }).where('nombre', this.regional).first()
      if (!regional) {
        regional = await Regional.create({ nombre: this.regional, estado: true }, { client: trx })
      }

      let centro = await Centro.query({ client: trx })
        .where('idRegional', regional.id)
        .where('nombre', this.centro)
        .first()

      if (!centro) {
        centro = await Centro.create(
          { idRegional: regional.id, nombre: this.centro, estado: true },
          { client: trx }
        )
      }

      const user = await Usuario.create(
        {
          idCformacion: centro.id,
          idPerfil: perfil.id,
          nombres: this.nombres,
          apellidos: this.apellidos,
          tipoDocumento: 'CC',
          numeroDocumento: this.documento,
          email: this.correo.toLowerCase(),
          password: this.password,
          estado: true,
        },
        { client: trx }
      )

      this.logger.success(`Administrador ${user.email} creado en ${centro.nombre}.`)
    })
  }
}
