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
import Asistencia from '#models/asistencia';
import Usuario from '#models/usuario';
export default class Certificado extends BaseModel {
    static table = 'certificado';
}
__decorate([
    column({ isPrimary: true, columnName: 'id_certificado' }),
    __metadata("design:type", Number)
], Certificado.prototype, "id", void 0);
__decorate([
    column({ columnName: 'id_asistencia' }),
    __metadata("design:type", Number)
], Certificado.prototype, "idAsistencia", void 0);
__decorate([
    column({ columnName: 'id_usuario_emite' }),
    __metadata("design:type", Number)
], Certificado.prototype, "idUsuarioEmite", void 0);
__decorate([
    column({ columnName: 'codigo_verificacion' }),
    __metadata("design:type", String)
], Certificado.prototype, "codigoVerificacion", void 0);
__decorate([
    column(),
    __metadata("design:type", String)
], Certificado.prototype, "folio", void 0);
__decorate([
    column.dateTime({ autoCreate: true, columnName: 'fecha_emision' }),
    __metadata("design:type", DateTime)
], Certificado.prototype, "fechaEmision", void 0);
__decorate([
    column(),
    __metadata("design:type", String)
], Certificado.prototype, "estado", void 0);
__decorate([
    belongsTo(() => Asistencia, { foreignKey: 'idAsistencia' }),
    __metadata("design:type", Object)
], Certificado.prototype, "asistencia", void 0);
__decorate([
    belongsTo(() => Usuario, { foreignKey: 'idUsuarioEmite' }),
    __metadata("design:type", Object)
], Certificado.prototype, "emisor", void 0);
//# sourceMappingURL=certificado.js.map