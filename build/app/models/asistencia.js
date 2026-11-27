var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { BaseModel, belongsTo, column, hasOne } from '@adonisjs/lucid/orm';
import { DateTime } from 'luxon';
import Certificado from '#models/certificado';
import Evento from '#models/evento';
import Persona from '#models/persona';
import Usuario from '#models/usuario';
export default class Asistencia extends BaseModel {
    static table = 'asistencia';
}
__decorate([
    column({ isPrimary: true, columnName: 'id_asistencia' }),
    __metadata("design:type", Number)
], Asistencia.prototype, "id", void 0);
__decorate([
    column({ columnName: 'id_evento' }),
    __metadata("design:type", Number)
], Asistencia.prototype, "idEvento", void 0);
__decorate([
    column({ columnName: 'id_persona' }),
    __metadata("design:type", Number)
], Asistencia.prototype, "idPersona", void 0);
__decorate([
    column({ columnName: 'id_usuario_registra' }),
    __metadata("design:type", Number)
], Asistencia.prototype, "idUsuarioRegistra", void 0);
__decorate([
    column.dateTime({ autoCreate: true, columnName: 'fecha_hora_entrada' }),
    __metadata("design:type", DateTime)
], Asistencia.prototype, "fechaHoraEntrada", void 0);
__decorate([
    column(),
    __metadata("design:type", String)
], Asistencia.prototype, "metodo", void 0);
__decorate([
    column({ columnName: 'lectura_cruda' }),
    __metadata("design:type", Object)
], Asistencia.prototype, "lecturaCruda", void 0);
__decorate([
    belongsTo(() => Evento, { foreignKey: 'idEvento' }),
    __metadata("design:type", Object)
], Asistencia.prototype, "evento", void 0);
__decorate([
    belongsTo(() => Persona, { foreignKey: 'idPersona' }),
    __metadata("design:type", Object)
], Asistencia.prototype, "persona", void 0);
__decorate([
    belongsTo(() => Usuario, { foreignKey: 'idUsuarioRegistra' }),
    __metadata("design:type", Object)
], Asistencia.prototype, "registrador", void 0);
__decorate([
    hasOne(() => Certificado, { foreignKey: 'idAsistencia' }),
    __metadata("design:type", Object)
], Asistencia.prototype, "certificado", void 0);
//# sourceMappingURL=asistencia.js.map