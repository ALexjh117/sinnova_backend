var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { BaseModel, belongsTo, column, hasMany } from '@adonisjs/lucid/orm';
import { DateTime } from 'luxon';
import Asistencia from '#models/asistencia';
import Centro from '#models/centro';
import Usuario from '#models/usuario';
export default class Evento extends BaseModel {
    static table = 'evento';
}
__decorate([
    column({ isPrimary: true, columnName: 'id_evento' }),
    __metadata("design:type", Number)
], Evento.prototype, "id", void 0);
__decorate([
    column({ columnName: 'id_cformacion' }),
    __metadata("design:type", Number)
], Evento.prototype, "idCformacion", void 0);
__decorate([
    column({ columnName: 'id_usuario_crea' }),
    __metadata("design:type", Number)
], Evento.prototype, "idUsuarioCrea", void 0);
__decorate([
    column(),
    __metadata("design:type", String)
], Evento.prototype, "nombre", void 0);
__decorate([
    column(),
    __metadata("design:type", Object)
], Evento.prototype, "descripcion", void 0);
__decorate([
    column(),
    __metadata("design:type", Object)
], Evento.prototype, "lugar", void 0);
__decorate([
    column.date(),
    __metadata("design:type", DateTime)
], Evento.prototype, "fecha", void 0);
__decorate([
    column({ columnName: 'hora_inicio' }),
    __metadata("design:type", String)
], Evento.prototype, "horaInicio", void 0);
__decorate([
    column({ columnName: 'hora_fin' }),
    __metadata("design:type", String)
], Evento.prototype, "horaFin", void 0);
__decorate([
    column(),
    __metadata("design:type", String)
], Evento.prototype, "estado", void 0);
__decorate([
    column.dateTime({ autoCreate: true, columnName: 'created_at' }),
    __metadata("design:type", DateTime)
], Evento.prototype, "createdAt", void 0);
__decorate([
    column.dateTime({ autoCreate: true, autoUpdate: true, columnName: 'updated_at' }),
    __metadata("design:type", DateTime)
], Evento.prototype, "updatedAt", void 0);
__decorate([
    belongsTo(() => Centro, { foreignKey: 'idCformacion' }),
    __metadata("design:type", Object)
], Evento.prototype, "centro", void 0);
__decorate([
    belongsTo(() => Usuario, { foreignKey: 'idUsuarioCrea' }),
    __metadata("design:type", Object)
], Evento.prototype, "creador", void 0);
__decorate([
    hasMany(() => Asistencia, { foreignKey: 'idEvento' }),
    __metadata("design:type", Object)
], Evento.prototype, "asistencias", void 0);
//# sourceMappingURL=evento.js.map