var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import hash from '@adonisjs/core/services/hash';
import { BaseModel, belongsTo, column, computed } from '@adonisjs/lucid/orm';
import { withAuthFinder } from '@adonisjs/auth/mixins/lucid';
import { DbAccessTokensProvider } from '@adonisjs/auth/access_tokens';
import { DateTime } from 'luxon';
import Centro from '#models/centro';
import Perfil from '#models/perfil';
const AuthFinder = withAuthFinder(hash, {
    uids: ['email', 'numeroDocumento'],
    passwordColumnName: 'password',
});
export default class Usuario extends AuthFinder(BaseModel) {
    static table = 'usuario';
    static accessTokens = DbAccessTokensProvider.forModel(Usuario);
    get fullName() {
        return `${this.nombres} ${this.apellidos}`.trim();
    }
    get initials() {
        const [first, last] = this.fullName.split(' ');
        if (first && last) {
            return `${first.charAt(0)}${last.charAt(0)}`.toUpperCase();
        }
        return first.slice(0, 2).toUpperCase();
    }
}
__decorate([
    column({ isPrimary: true, columnName: 'id_usuario' }),
    __metadata("design:type", Number)
], Usuario.prototype, "id", void 0);
__decorate([
    column({ columnName: 'id_cformacion' }),
    __metadata("design:type", Number)
], Usuario.prototype, "idCformacion", void 0);
__decorate([
    column({ columnName: 'id_perfil' }),
    __metadata("design:type", Number)
], Usuario.prototype, "idPerfil", void 0);
__decorate([
    column(),
    __metadata("design:type", String)
], Usuario.prototype, "nombres", void 0);
__decorate([
    column(),
    __metadata("design:type", String)
], Usuario.prototype, "apellidos", void 0);
__decorate([
    column({ columnName: 'tipo_documento' }),
    __metadata("design:type", String)
], Usuario.prototype, "tipoDocumento", void 0);
__decorate([
    column({ columnName: 'numero_documento' }),
    __metadata("design:type", String)
], Usuario.prototype, "numeroDocumento", void 0);
__decorate([
    column({ columnName: 'correo' }),
    __metadata("design:type", String)
], Usuario.prototype, "email", void 0);
__decorate([
    column({ serializeAs: null }),
    __metadata("design:type", String)
], Usuario.prototype, "password", void 0);
__decorate([
    column(),
    __metadata("design:type", Boolean)
], Usuario.prototype, "estado", void 0);
__decorate([
    column.dateTime({ autoCreate: true, columnName: 'created_at' }),
    __metadata("design:type", DateTime)
], Usuario.prototype, "createdAt", void 0);
__decorate([
    column.dateTime({ autoCreate: true, autoUpdate: true, columnName: 'updated_at' }),
    __metadata("design:type", DateTime)
], Usuario.prototype, "updatedAt", void 0);
__decorate([
    belongsTo(() => Perfil, { foreignKey: 'idPerfil' }),
    __metadata("design:type", Object)
], Usuario.prototype, "perfil", void 0);
__decorate([
    belongsTo(() => Centro, { foreignKey: 'idCformacion' }),
    __metadata("design:type", Object)
], Usuario.prototype, "centro", void 0);
__decorate([
    computed(),
    __metadata("design:type", Object),
    __metadata("design:paramtypes", [])
], Usuario.prototype, "fullName", null);
__decorate([
    computed(),
    __metadata("design:type", Object),
    __metadata("design:paramtypes", [])
], Usuario.prototype, "initials", null);
//# sourceMappingURL=usuario.js.map