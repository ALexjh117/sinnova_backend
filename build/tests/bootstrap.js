import { readFile } from 'node:fs/promises';
import { Client } from 'pg';
import { assert } from '@japa/assert';
import { apiClient } from '@japa/api-client';
import app from '@adonisjs/core/services/app';
import { pluginAdonisJS } from '@japa/plugin-adonisjs';
import { dbAssertions } from '@adonisjs/lucid/plugins/db';
import testUtils from '@adonisjs/core/services/test_utils';
import { authApiClient } from '@adonisjs/auth/plugins/api_client';
import { sessionApiClient } from '@adonisjs/session/plugins/api_client';
import env from '#start/env';
async function ensureBusinessSchema() {
    const client = new Client({
        host: env.get('DB_HOST'),
        port: env.get('DB_PORT'),
        user: env.get('DB_USER'),
        password: env.get('DB_PASSWORD'),
        database: env.get('DB_DATABASE'),
    });
    await client.connect();
    try {
        const check = await client.query(`SELECT to_regclass('public.regional') AS name`);
        if (check.rows[0]?.name) {
            return;
        }
        const sql = await readFile(app.makePath('database/schema.sql'), 'utf8');
        await client.query(sql);
    }
    finally {
        await client.end();
    }
}
export const plugins = [
    assert(),
    pluginAdonisJS(app),
    dbAssertions(app),
    apiClient(),
    sessionApiClient(app),
    authApiClient(app),
];
export const runnerHooks = {
    setup: [
        async () => {
            await ensureBusinessSchema();
            await testUtils.db().migrate();
        },
    ],
    teardown: [],
};
export const configureSuite = (suite) => {
    if (['browser', 'functional', 'e2e'].includes(suite.name)) {
        suite.setup(() => testUtils.httpServer().start());
        suite.onGroup((group) => {
            group.each.setup(() => testUtils.db().wrapInGlobalTransaction());
        });
        return;
    }
};
//# sourceMappingURL=bootstrap.js.map