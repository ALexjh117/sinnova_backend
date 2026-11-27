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
import Centro from '#models/centro';
export default class Regional extends BaseModel {
    static table = 'regional';
}
__decorate([
    column({ isPrimary: true, columnName: 'id_regional' }),
    __metadata("design:type", Number)
], Regional.prototype, "id", void 0);
__decorate([
    column(),
    __metadata("design:type", String)
], Regional.prototype, "nombre", void 0);
__decorate([
    column(),
    __metadata("design:type", Boolean)
], Regional.prototype, "estado", void 0);
__decorate([
    hasMany(() => Centro, { foreignKey: 'idRegional' }),
    __metadata("design:type", Object)
], Regional.prototype, "centros", void 0);
//# sourceMappingURL=regional.js.map