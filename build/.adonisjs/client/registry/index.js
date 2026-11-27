const placeholder = {};
const routes = {
    'certificados.generar': {
        methods: ["POST"],
        pattern: '/api/v1/certificados/generar',
        tokens: [[0, "api"], [0, "v1"], [0, "certificados"], [0, "generar"]],
        types: placeholder,
    },
    'certificados.opciones': {
        methods: ["POST"],
        pattern: '/api/v1/certificados/opciones',
        tokens: [[0, "api"], [0, "v1"], [0, "certificados"], [0, "opciones"]],
        types: placeholder,
    },
    'certificados.evento': {
        methods: ["GET", "HEAD"],
        pattern: '/api/v1/certificados/eventos/:id',
        tokens: [[0, "api"], [0, "v1"], [0, "certificados"], [0, "eventos"], [1, "id"]],
        types: placeholder,
    },
    'certificados.descarga': {
        methods: ["GET", "HEAD"],
        pattern: '/api/v1/certificados/:codigo/descarga',
        tokens: [[0, "api"], [0, "v1"], [0, "certificados"], [1, "codigo"], [0, "descarga"]],
        types: placeholder,
    },
    'certificados.show': {
        methods: ["GET", "HEAD"],
        pattern: '/api/v1/certificados/:codigo',
        tokens: [[0, "api"], [0, "v1"], [0, "certificados"], [1, "codigo"]],
        types: placeholder,
    },
    'auth.login': {
        methods: ["POST"],
        pattern: '/api/v1/auth/login',
        tokens: [[0, "api"], [0, "v1"], [0, "auth"], [0, "login"]],
        types: placeholder,
    },
    'account.show': {
        methods: ["GET", "HEAD"],
        pattern: '/api/v1/account/profile',
        tokens: [[0, "api"], [0, "v1"], [0, "account"], [0, "profile"]],
        types: placeholder,
    },
    'account.password': {
        methods: ["PATCH"],
        pattern: '/api/v1/account/password',
        tokens: [[0, "api"], [0, "v1"], [0, "account"], [0, "password"]],
        types: placeholder,
    },
    'account.logout': {
        methods: ["POST"],
        pattern: '/api/v1/account/logout',
        tokens: [[0, "api"], [0, "v1"], [0, "account"], [0, "logout"]],
        types: placeholder,
    },
    'perfiles.index': {
        methods: ["GET", "HEAD"],
        pattern: '/api/v1/perfiles',
        tokens: [[0, "api"], [0, "v1"], [0, "perfiles"]],
        types: placeholder,
    },
    'regionales.index': {
        methods: ["GET", "HEAD"],
        pattern: '/api/v1/regionales',
        tokens: [[0, "api"], [0, "v1"], [0, "regionales"]],
        types: placeholder,
    },
    'regionales.store': {
        methods: ["POST"],
        pattern: '/api/v1/regionales',
        tokens: [[0, "api"], [0, "v1"], [0, "regionales"]],
        types: placeholder,
    },
    'regionales.update': {
        methods: ["PATCH"],
        pattern: '/api/v1/regionales/:id',
        tokens: [[0, "api"], [0, "v1"], [0, "regionales"], [1, "id"]],
        types: placeholder,
    },
    'centros.index': {
        methods: ["GET", "HEAD"],
        pattern: '/api/v1/centros',
        tokens: [[0, "api"], [0, "v1"], [0, "centros"]],
        types: placeholder,
    },
    'centros.store': {
        methods: ["POST"],
        pattern: '/api/v1/centros',
        tokens: [[0, "api"], [0, "v1"], [0, "centros"]],
        types: placeholder,
    },
    'centros.update': {
        methods: ["PATCH"],
        pattern: '/api/v1/centros/:id',
        tokens: [[0, "api"], [0, "v1"], [0, "centros"], [1, "id"]],
        types: placeholder,
    },
    'usuarios.index': {
        methods: ["GET", "HEAD"],
        pattern: '/api/v1/usuarios',
        tokens: [[0, "api"], [0, "v1"], [0, "usuarios"]],
        types: placeholder,
    },
    'usuarios.store': {
        methods: ["POST"],
        pattern: '/api/v1/usuarios',
        tokens: [[0, "api"], [0, "v1"], [0, "usuarios"]],
        types: placeholder,
    },
    'usuarios.show': {
        methods: ["GET", "HEAD"],
        pattern: '/api/v1/usuarios/:id',
        tokens: [[0, "api"], [0, "v1"], [0, "usuarios"], [1, "id"]],
        types: placeholder,
    },
    'usuarios.update': {
        methods: ["PATCH"],
        pattern: '/api/v1/usuarios/:id',
        tokens: [[0, "api"], [0, "v1"], [0, "usuarios"], [1, "id"]],
        types: placeholder,
    },
    'eventos.index': {
        methods: ["GET", "HEAD"],
        pattern: '/api/v1/eventos',
        tokens: [[0, "api"], [0, "v1"], [0, "eventos"]],
        types: placeholder,
    },
    'eventos.store': {
        methods: ["POST"],
        pattern: '/api/v1/eventos',
        tokens: [[0, "api"], [0, "v1"], [0, "eventos"]],
        types: placeholder,
    },
    'eventos.show': {
        methods: ["GET", "HEAD"],
        pattern: '/api/v1/eventos/:id',
        tokens: [[0, "api"], [0, "v1"], [0, "eventos"], [1, "id"]],
        types: placeholder,
    },
    'eventos.update': {
        methods: ["PATCH"],
        pattern: '/api/v1/eventos/:id',
        tokens: [[0, "api"], [0, "v1"], [0, "eventos"], [1, "id"]],
        types: placeholder,
    },
    'eventos.estado': {
        methods: ["PATCH"],
        pattern: '/api/v1/eventos/:id/estado',
        tokens: [[0, "api"], [0, "v1"], [0, "eventos"], [1, "id"], [0, "estado"]],
        types: placeholder,
    },
    'asistencias.index': {
        methods: ["GET", "HEAD"],
        pattern: '/api/v1/eventos/:id/asistencias',
        tokens: [[0, "api"], [0, "v1"], [0, "eventos"], [1, "id"], [0, "asistencias"]],
        types: placeholder,
    },
    'asistencias.store': {
        methods: ["POST"],
        pattern: '/api/v1/eventos/:id/asistencias',
        tokens: [[0, "api"], [0, "v1"], [0, "eventos"], [1, "id"], [0, "asistencias"]],
        types: placeholder,
    },
    'certificados.index': {
        methods: ["GET", "HEAD"],
        pattern: '/api/v1/eventos/:id/certificados',
        tokens: [[0, "api"], [0, "v1"], [0, "eventos"], [1, "id"], [0, "certificados"]],
        types: placeholder,
    },
    'certificados.store': {
        methods: ["POST"],
        pattern: '/api/v1/eventos/:id/certificados',
        tokens: [[0, "api"], [0, "v1"], [0, "eventos"], [1, "id"], [0, "certificados"]],
        types: placeholder,
    },
    'certificados.anular': {
        methods: ["PATCH"],
        pattern: '/api/v1/certificados/:id/estado',
        tokens: [[0, "api"], [0, "v1"], [0, "certificados"], [1, "id"], [0, "estado"]],
        types: placeholder,
    },
};
export { routes };
export const registry = {
    routes,
    $tree: {},
};
//# sourceMappingURL=index.js.map