var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { BaseModel, column, hasMany } from '@adonisjs/lucid/orm';
import Usuario from '#models/usuario';
export default class Perfil extends BaseModel {
    static table = 'perfil';
}
__decorate([
    column({ isPrimary: true, columnName: 'id_perfil' }),
    __metadata("design:type", Number)
], Perfil.prototype, "id", void 0);
__decorate([
    column(),
    __metadata("design:type", String)
], Perfil.prototype, "codigo", void 0);
__decorate([
    column(),
    __metadata("design:type", String)
], Perfil.prototype, "nombre", void 0);
__decorate([
    column(),
    __metadata("design:type", Object)
], Perfil.prototype, "descripcion", void 0);
__decorate([
    column(),
    __metadata("design:type", Boolean)
], Perfil.prototype, "estado", void 0);
__decorate([
    hasMany(() => Usuario, { foreignKey: 'idPerfil' }),
    __metadata("design:type", Object)
], Perfil.prototype, "usuarios", void 0);
//# sourceMappingURL=perfil.js.map