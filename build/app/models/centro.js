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
import Regional from '#models/regional';
export default class Centro extends BaseModel {
    static table = 'c_formacion';
}
__decorate([
    column({ isPrimary: true, columnName: 'id_cformacion' }),
    __metadata("design:type", Number)
], Centro.prototype, "id", void 0);
__decorate([
    column({ columnName: 'id_regional' }),
    __metadata("design:type", Number)
], Centro.prototype, "idRegional", void 0);
__decorate([
    column(),
    __metadata("design:type", String)
], Centro.prototype, "nombre", void 0);
__decorate([
    column(),
    __metadata("design:type", Boolean)
], Centro.prototype, "estado", void 0);
__decorate([
    belongsTo(() => Regional, { foreignKey: 'idRegional' }),
    __metadata("design:type", Object)
], Centro.prototype, "regional", void 0);
//# sourceMappingURL=centro.js.map