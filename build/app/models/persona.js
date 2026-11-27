var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { BaseModel, column } from '@adonisjs/lucid/orm';
import { DateTime } from 'luxon';
export default class Persona extends BaseModel {
    static table = 'persona';
    get fullName() {
        return `${this.nombres} ${this.apellidos}`.trim();
    }
}
__decorate([
    column({ isPrimary: true, columnName: 'id_persona' }),
    __metadata("design:type", Number)
], Persona.prototype, "id", void 0);
__decorate([
    column({ columnName: 'tipo_documento' }),
    __metadata("design:type", String)
], Persona.prototype, "tipoDocumento", void 0);
__decorate([
    column({ columnName: 'numero_documento' }),
    __metadata("design:type", String)
], Persona.prototype, "numeroDocumento", void 0);
__decorate([
    column(),
    __metadata("design:type", String)
], Persona.prototype, "nombres", void 0);
__decorate([
    column(),
    __metadata("design:type", String)
], Persona.prototype, "apellidos", void 0);
__decorate([
    column(),
    __metadata("design:type", Object)
], Persona.prototype, "sexo", void 0);
__decorate([
    column.date({ columnName: 'fecha_nacimiento' }),
    __metadata("design:type", Object)
], Persona.prototype, "fechaNacimiento", void 0);
__decorate([
    column(),
    __metadata("design:type", Boolean)
], Persona.prototype, "estado", void 0);
__decorate([
    column.dateTime({ autoCreate: true, columnName: 'created_at' }),
    __metadata("design:type", DateTime)
], Persona.prototype, "createdAt", void 0);
__decorate([
    column.dateTime({ autoCreate: true, autoUpdate: true, columnName: 'updated_at' }),
    __metadata("design:type", DateTime)
], Persona.prototype, "updatedAt", void 0);
//# sourceMappingURL=persona.js.map