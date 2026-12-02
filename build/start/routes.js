import { middleware } from '#start/kernel';
import router from '@adonisjs/core/services/router';
import AccessTokensController from '#controllers/access_tokens_controller';
import AfiliadosController from '#controllers/afiliados_controller';
import AsistenciasController from '#controllers/asistencias_controller';
import CentrosController from '#controllers/centros_controller';
import CertificadosController from '#controllers/certificados_controller';
import EventosController from '#controllers/eventos_controller';
import PerfilesController from '#controllers/perfiles_controller';
import ProfileController from '#controllers/profile_controller';
import RegionalesController from '#controllers/regionales_controller';
import UsuariosController from '#controllers/usuarios_controller';
router.get('/', () => {
    return { hello: 'world' };
});
router
    .post('/api/v1/certificados/generar', [CertificadosController, 'generar'])
    .as('certificados.generar');
router
    .post('/api/v1/certificados/opciones', [CertificadosController, 'opciones'])
    .as('certificados.opciones');
router
    .get('/api/v1/certificados/eventos/:id', [CertificadosController, 'evento'])
    .as('certificados.evento');
router
    .get('/api/v1/certificados/:codigo/descarga', [CertificadosController, 'descarga'])
    .as('certificados.descarga');
router.get('/api/v1/certificados/:codigo', [CertificadosController, 'show']).as('certificados.show');
router
    .group(() => {
    router.post('login', [AccessTokensController, 'store']).as('login');
})
    .prefix('/api/v1/auth')
    .as('auth');
router
    .group(() => {
    router.get('profile', [ProfileController, 'show']).as('show');
    router.patch('password', [ProfileController, 'password']).as('password');
    router.post('logout', [AccessTokensController, 'destroy']).as('logout');
})
    .prefix('/api/v1/account')
    .as('account')
    .use([middleware.auth(), middleware.account()]);
router
    .group(() => {
    router.get('perfiles', [PerfilesController, 'index']).as('perfiles.index');
    router.get('regionales', [RegionalesController, 'index']).as('regionales.index');
    router
        .post('regionales', [RegionalesController, 'store'])
        .as('regionales.store')
        .use(middleware.admin());
    router
        .patch('regionales/:id', [RegionalesController, 'update'])
        .as('regionales.update')
        .use(middleware.admin());
    router.get('centros', [CentrosController, 'index']).as('centros.index');
    router.post('centros', [CentrosController, 'store']).as('centros.store').use(middleware.admin());
    router
        .patch('centros/:id', [CentrosController, 'update'])
        .as('centros.update')
        .use(middleware.admin());
    router
        .group(() => {
        router.get('/', [UsuariosController, 'index']).as('index');
        router.post('/', [UsuariosController, 'store']).as('store');
        router.get(':id', [UsuariosController, 'show']).as('show');
        router.patch(':id', [UsuariosController, 'update']).as('update');
    })
        .prefix('usuarios')
        .as('usuarios')
        .use(middleware.admin());
    router.get('afiliados', [AfiliadosController, 'index']).as('afiliados.index');
    router.post('afiliados', [AfiliadosController, 'store']).as('afiliados.store');
    router.post('afiliados/importar', [AfiliadosController, 'importar']).as('afiliados.importar');
    router.patch('afiliados/:id', [AfiliadosController, 'update']).as('afiliados.update');
    router.get('eventos', [EventosController, 'index']).as('eventos.index');
    router.post('eventos', [EventosController, 'store']).as('eventos.store');
    router.get('eventos/:id', [EventosController, 'show']).as('eventos.show');
    router.patch('eventos/:id', [EventosController, 'update']).as('eventos.update');
    router.patch('eventos/:id/estado', [EventosController, 'estado']).as('eventos.estado');
    router.get('eventos/:id/asistencias', [AsistenciasController, 'index']).as('asistencias.index');
    router
        .post('eventos/:id/asistencias/asociar', [AsistenciasController, 'asociar'])
        .as('asistencias.asociar');
    router.post('eventos/:id/asistencias', [AsistenciasController, 'store']).as('asistencias.store');
    router.get('eventos/:id/certificados', [CertificadosController, 'index']).as('certificados.index');
    router
        .post('eventos/:id/certificados', [CertificadosController, 'store'])
        .as('certificados.store');
    router
        .patch('certificados/:id/estado', [CertificadosController, 'anular'])
        .as('certificados.anular');
})
    .prefix('/api/v1')
    .use([middleware.auth(), middleware.account()]);
//# sourceMappingURL=routes.js.map