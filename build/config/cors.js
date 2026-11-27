import app from '@adonisjs/core/services/app';
import { defineConfig } from '@adonisjs/cors';
import env from '#start/env';
const allowedOrigins = [
    ...new Set([
        'https://sinova.cloudsenactpi.net',
        'https://sinnova-frontend.onrender.com',
        'http://localhost:5173',
        'http://127.0.0.1:5173',
        ...(env.get('CORS_ORIGIN') ?? '').split(','),
    ]
        .map((origin) => origin.trim().replace(/\/$/, ''))
        .filter((origin) => origin.length > 0)),
];
const corsConfig = defineConfig({
    enabled: true,
    origin: app.inDev ? true : allowedOrigins,
    methods: ['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE'],
    headers: true,
    exposeHeaders: [],
    credentials: true,
    maxAge: 90,
});
export default corsConfig;
//# sourceMappingURL=cors.js.map