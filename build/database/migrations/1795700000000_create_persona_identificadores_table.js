import { BaseSchema } from '@adonisjs/lucid/schema';
export default class extends BaseSchema {
    tableName = 'persona_identificador';
    async up() {
        this.schema.createTable(this.tableName, (table) => {
            table.increments('id_identificador').primary();
            table
                .integer('id_persona')
                .unsigned()
                .notNullable()
                .references('id_persona')
                .inTable('persona')
                .onDelete('CASCADE')
                .onUpdate('CASCADE');
            table.string('formato', 40).notNullable();
            table.string('valor', 500).notNullable().unique({ indexName: 'persona_identificador_valor_uidx' });
            table.text('contenido').nullable();
            table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(this.now());
            table.index('id_persona', 'persona_identificador_persona_idx');
        });
        this.schema.raw("COMMENT ON TABLE persona_identificador IS 'Códigos alternos de una persona: cédula, carné, QR u otro identificador.';");
        this.schema.raw("COMMENT ON TABLE asistencia IS 'Una entrada por persona y evento. La misma persona no se registra dos veces.';");
        this.schema.raw("COMMENT ON COLUMN asistencia.lectura_cruda IS 'Texto leído del código. Vacío cuando el registro es manual.';");
    }
    async down() {
        this.schema.dropTable(this.tableName);
    }
}
//# sourceMappingURL=1795700000000_create_persona_identificadores_table.js.map