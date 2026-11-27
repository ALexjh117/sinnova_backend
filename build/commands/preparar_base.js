import { readFile } from 'node:fs/promises';
import { Client } from 'pg';
import { BaseCommand } from '@adonisjs/core/ace';
import app from '@adonisjs/core/services/app';
import env from '#start/env';
import Centro from '#models/centro';
import Perfil from '#models/perfil';
import Regional from '#models/regional';
import Usuario from '#models/usuario';
import db from '@adonisjs/lucid/services/db';
export default class PrepararBase extends BaseCommand {
    static commandName = 'db:preparar';
    static description = 'Crea el esquema si falta y, si están definidas, la cuenta de administrador';
    static options = {
        startApp: true,
    };
    async run() {
        await this.ensureSchema();
        await this.ensureAdmin();
    }
    async ensureSchema() {
        const client = new Client({
            host: env.get('DB_HOST'),
            port: env.get('DB_PORT'),
            user: env.get('DB_USER'),
            password: env.get('DB_PASSWORD'),
            database: env.get('DB_DATABASE'),
            ssl: env.get('DB_SSL') ? { rejectUnauthorized: false } : undefined,
        });
        await client.connect();
        try {
            const check = await client.query(`SELECT to_regclass('public.regional') AS name`);
            if (check.rows[0]?.name) {
                this.logger.info('El esquema ya existe');
                return;
            }
            const sql = await readFile(app.makePath('database/schema.sql'), 'utf8');
            await client.query(sql);
            this.logger.success('Esquema creado');
        }
        finally {
            await client.end();
        }
    }
    async ensureAdmin() {
        const regionalNombre = process.env.ADMIN_REGIONAL;
        const centroNombre = process.env.ADMIN_CENTRO;
        const nombres = process.env.ADMIN_NOMBRES;
        const apellidos = process.env.ADMIN_APELLIDOS;
        const documento = process.env.ADMIN_DOCUMENTO;
        const correo = process.env.ADMIN_CORREO;
        const password = process.env.ADMIN_PASSWORD;
        const values = [regionalNombre, centroNombre, nombres, apellidos, documento, correo, password];
        if (values.every((value) => !value))
            return;
        if (values.some((value) => !value) || (password?.length ?? 0) < 8) {
            this.logger.warning('Faltan datos del administrador. Define ADMIN_REGIONAL, ADMIN_CENTRO, ADMIN_NOMBRES, ADMIN_APELLIDOS, ADMIN_DOCUMENTO, ADMIN_CORREO y ADMIN_PASSWORD (mínimo 8).');
            return;
        }
        const perfil = await Perfil.findBy('codigo', 'administrador');
        if (!perfil) {
            this.logger.error('No existe el perfil administrador');
            this.exitCode = 1;
            return;
        }
        const existente = await Usuario.findBy('email', correo.toLowerCase());
        if (existente) {
            this.logger.info('El administrador ya existe');
            return;
        }
        await db.transaction(async (trx) => {
            let regional = await Regional.query({ client: trx }).where('nombre', regionalNombre).first();
            if (!regional) {
                regional = await Regional.create({ nombre: regionalNombre, estado: true }, { client: trx });
            }
            let centro = await Centro.query({ client: trx })
                .where('idRegional', regional.id)
                .where('nombre', centroNombre)
                .first();
            if (!centro) {
                centro = await Centro.create({ idRegional: regional.id, nombre: centroNombre, estado: true }, { client: trx });
            }
            await Usuario.create({
                idCformacion: centro.id,
                idPerfil: perfil.id,
                nombres: nombres,
                apellidos: apellidos,
                tipoDocumento: 'CC',
                numeroDocumento: documento,
                email: correo.toLowerCase(),
                password: password,
                estado: true,
            }, { client: trx });
        });
        this.logger.success(`Administrador ${correo.toLowerCase()} listo`);
    }
}
//# sourceMappingURL=preparar_base.js.map