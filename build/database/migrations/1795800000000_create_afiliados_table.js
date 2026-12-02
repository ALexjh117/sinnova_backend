import { BaseSchema } from '@adonisjs/lucid/schema';
export default class extends BaseSchema {
    tableName = 'afiliado';
    async up() {
        this.schema.createTable(this.tableName, (table) => {
            table.increments('id_afiliado').primary();
            table
                .integer('id_cformacion')
                .unsigned()
                .notNullable()
                .references('id_cformacion')
                .inTable('c_formacion')
                .onDelete('RESTRICT')
                .onUpdate('CASCADE');
            table.string('tipo_documento', 10).notNullable().defaultTo('CC');
            table.string('numero_documento', 20).notNullable();
            table.string('nombres', 120).notNullable();
            table.string('apellidos', 120).notNullable();
            table.string('genero', 20).nullable();
            table.string('correo', 160).nullable();
            table.string('telefono', 40).nullable();
            table.string('cargo', 120).nullable();
            table.string('centro_nombre', 160).nullable();
            table.boolean('estado').notNullable().defaultTo(true);
            table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(this.now());
            table.timestamp('updated_at', { useTz: true }).notNullable().defaultTo(this.now());
            table.unique(['tipo_documento', 'numero_documento'], {
                indexName: 'afiliado_documento_uidx',
            });
            table.index('id_cformacion', 'afiliado_cformacion_idx');
            table.index('numero_documento', 'afiliado_numero_documento_idx');
        });
        this.schema.raw("COMMENT ON TABLE afiliado IS 'Lista de afiliados del centro. Solo estas personas pueden registrar asistencia.';");
        this.schema.raw(`
      CREATE TRIGGER afiliado_set_updated_at
        BEFORE UPDATE ON afiliado
        FOR EACH ROW
        EXECUTE FUNCTION set_updated_at();
    `);
    }
    async down() {
        this.schema.raw('DROP TRIGGER IF EXISTS afiliado_set_updated_at ON afiliado');
        this.schema.dropTable(this.tableName);
    }
}
//# sourceMappingURL=1795800000000_create_afiliados_table.js.map