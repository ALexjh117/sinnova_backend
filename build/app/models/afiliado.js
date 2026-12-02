var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { BaseModel, belongsTo, column } from '@adonisjs/lucid/orm';
import { DateTime } from 'luxon';
import Centro from '#models/centro';
export default class Afiliado extends BaseModel {
    static table = 'afiliado';
    get fullName() {
        return `${this.nombres} ${this.apellidos}`.trim();
    }
}
__decorate([
    column({ isPrimary: true, columnName: 'id_afiliado' }),
    __metadata("design:type", Number)
], Afiliado.prototype, "id", void 0);
__decorate([
    column({ columnName: 'id_cformacion' }),
    __metadata("design:type", Number)
], Afiliado.prototype, "idCformacion", void 0);
__decorate([
    column({ columnName: 'tipo_documento' }),
    __metadata("design:type", String)
], Afiliado.prototype, "tipoDocumento", void 0);
__decorate([
    column({ columnName: 'numero_documento' }),
    __metadata("design:type", String)
], Afiliado.prototype, "numeroDocumento", void 0);
__decorate([
    column(),
    __metadata("design:type", String)
], Afiliado.prototype, "nombres", void 0);
__decorate([
    column(),
    __metadata("design:type", String)
], Afiliado.prototype, "apellidos", void 0);
__decorate([
    column(),
    __metadata("design:type", Object)
], Afiliado.prototype, "genero", void 0);
__decorate([
    column(),
    __metadata("design:type", Object)
], Afiliado.prototype, "correo", void 0);
__decorate([
    column(),
    __metadata("design:type", Object)
], Afiliado.prototype, "telefono", void 0);
__decorate([
    column(),
    __metadata("design:type", Object)
], Afiliado.prototype, "cargo", void 0);
__decorate([
    column({ columnName: 'centro_nombre' }),
    __metadata("design:type", Object)
], Afiliado.prototype, "centroNombre", void 0);
__decorate([
    column(),
    __metadata("design:type", Boolean)
], Afiliado.prototype, "estado", void 0);
__decorate([
    column.dateTime({ autoCreate: true, columnName: 'created_at' }),
    __metadata("design:type", DateTime)
], Afiliado.prototype, "createdAt", void 0);
__decorate([
    column.dateTime({ autoCreate: true, autoUpdate: true, columnName: 'updated_at' }),
    __metadata("design:type", DateTime)
], Afiliado.prototype, "updatedAt", void 0);
__decorate([
    belongsTo(() => Centro, { foreignKey: 'idCformacion' }),
    __metadata("design:type", Object)
], Afiliado.prototype, "centro", void 0);
//# sourceMappingURL=afiliado.js.map