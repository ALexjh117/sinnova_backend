var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { BaseCommand, flags } from '@adonisjs/core/ace';
import db from '@adonisjs/lucid/services/db';
import Centro from '#models/centro';
import Perfil from '#models/perfil';
import Regional from '#models/regional';
import Usuario from '#models/usuario';
export default class CrearAdministrador extends BaseCommand {
    static commandName = 'usuario:crear-administrador';
    static description = 'Crea la regional, el centro y el primer administrador';
    static options = {
        startApp: true,
    };
    async run() {
        const missing = [
            ['regional', this.regional],
            ['centro', this.centro],
            ['nombres', this.nombres],
            ['apellidos', this.apellidos],
            ['documento', this.documento],
            ['correo', this.correo],
            ['password', this.password],
        ].filter(([, value]) => !value);
        if (missing.length > 0 || this.password.length < 8) {
            this.logger.error('Indica --regional --centro --nombres --apellidos --documento --correo y --password (mínimo 8).');
            this.exitCode = 1;
            return;
        }
        const perfil = await Perfil.findBy('codigo', 'administrador');
        if (!perfil) {
            this.logger.error('No existe el perfil administrador. Ejecuta primero database/schema.sql.');
            this.exitCode = 1;
            return;
        }
        await db.transaction(async (trx) => {
            let regional = await Regional.query({ client: trx }).where('nombre', this.regional).first();
            if (!regional) {
                regional = await Regional.create({ nombre: this.regional, estado: true }, { client: trx });
            }
            let centro = await Centro.query({ client: trx })
                .where('idRegional', regional.id)
                .where('nombre', this.centro)
                .first();
            if (!centro) {
                centro = await Centro.create({ idRegional: regional.id, nombre: this.centro, estado: true }, { client: trx });
            }
            const user = await Usuario.create({
                idCformacion: centro.id,
                idPerfil: perfil.id,
                nombres: this.nombres,
                apellidos: this.apellidos,
                tipoDocumento: 'CC',
                numeroDocumento: this.documento,
                email: this.correo.toLowerCase(),
                password: this.password,
                estado: true,
            }, { client: trx });
            this.logger.success(`Administrador ${user.email} creado en ${centro.nombre}.`);
        });
    }
}
__decorate([
    flags.string({ description: 'Nombre de la regional' }),
    __metadata("design:type", String)
], CrearAdministrador.prototype, "regional", void 0);
__decorate([
    flags.string({ description: 'Nombre del centro de formación' }),
    __metadata("design:type", String)
], CrearAdministrador.prototype, "centro", void 0);
__decorate([
    flags.string({ description: 'Nombres del administrador' }),
    __metadata("design:type", String)
], CrearAdministrador.prototype, "nombres", void 0);
__decorate([
    flags.string({ description: 'Apellidos del administrador' }),
    __metadata("design:type", String)
], CrearAdministrador.prototype, "apellidos", void 0);
__decorate([
    flags.string({ description: 'Número de documento' }),
    __metadata("design:type", String)
], CrearAdministrador.prototype, "documento", void 0);
__decorate([
    flags.string({ description: 'Correo de acceso' }),
    __metadata("design:type", String)
], CrearAdministrador.prototype, "correo", void 0);
__decorate([
    flags.string({ description: 'Clave inicial, mínimo 8 caracteres' }),
    __metadata("design:type", String)
], CrearAdministrador.prototype, "password", void 0);
//# sourceMappingURL=crear_administrador.js.map