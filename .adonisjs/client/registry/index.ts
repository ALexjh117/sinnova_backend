/* eslint-disable prettier/prettier */
import type { AdonisEndpoint } from '@tuyau/core/types'
import type { Registry } from './schema.d.ts'
import type { ApiDefinition } from './tree.d.ts'

export type { Route, Path } from './schema.d.ts'

const placeholder: any = {}

const routes = {
  'certificados.generar': {
    methods: ["POST"],
    pattern: '/api/v1/certificados/generar',
    tokens: [[0,"api"],[0,"v1"],[0,"certificados"],[0,"generar"]],
    types: placeholder as Registry['certificados.generar']['types'],
  },
  'certificados.opciones': {
    methods: ["POST"],
    pattern: '/api/v1/certificados/opciones',
    tokens: [[0,"api"],[0,"v1"],[0,"certificados"],[0,"opciones"]],
    types: placeholder as Registry['certificados.opciones']['types'],
  },
  'certificados.evento': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/certificados/eventos/:id',
    tokens: [[0,"api"],[0,"v1"],[0,"certificados"],[0,"eventos"],[1,"id"]],
    types: placeholder as Registry['certificados.evento']['types'],
  },
  'certificados.descarga': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/certificados/:codigo/descarga',
    tokens: [[0,"api"],[0,"v1"],[0,"certificados"],[1,"codigo"],[0,"descarga"]],
    types: placeholder as Registry['certificados.descarga']['types'],
  },
  'certificados.show': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/certificados/:codigo',
    tokens: [[0,"api"],[0,"v1"],[0,"certificados"],[1,"codigo"]],
    types: placeholder as Registry['certificados.show']['types'],
  },
  'auth.login': {
    methods: ["POST"],
    pattern: '/api/v1/auth/login',
    tokens: [[0,"api"],[0,"v1"],[0,"auth"],[0,"login"]],
    types: placeholder as Registry['auth.login']['types'],
  },
  'account.show': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/account/profile',
    tokens: [[0,"api"],[0,"v1"],[0,"account"],[0,"profile"]],
    types: placeholder as Registry['account.show']['types'],
  },
  'account.password': {
    methods: ["PATCH"],
    pattern: '/api/v1/account/password',
    tokens: [[0,"api"],[0,"v1"],[0,"account"],[0,"password"]],
    types: placeholder as Registry['account.password']['types'],
  },
  'account.logout': {
    methods: ["POST"],
    pattern: '/api/v1/account/logout',
    tokens: [[0,"api"],[0,"v1"],[0,"account"],[0,"logout"]],
    types: placeholder as Registry['account.logout']['types'],
  },
  'perfiles.index': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/perfiles',
    tokens: [[0,"api"],[0,"v1"],[0,"perfiles"]],
    types: placeholder as Registry['perfiles.index']['types'],
  },
  'regionales.index': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/regionales',
    tokens: [[0,"api"],[0,"v1"],[0,"regionales"]],
    types: placeholder as Registry['regionales.index']['types'],
  },
  'regionales.store': {
    methods: ["POST"],
    pattern: '/api/v1/regionales',
    tokens: [[0,"api"],[0,"v1"],[0,"regionales"]],
    types: placeholder as Registry['regionales.store']['types'],
  },
  'regionales.update': {
    methods: ["PATCH"],
    pattern: '/api/v1/regionales/:id',
    tokens: [[0,"api"],[0,"v1"],[0,"regionales"],[1,"id"]],
    types: placeholder as Registry['regionales.update']['types'],
  },
  'centros.index': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/centros',
    tokens: [[0,"api"],[0,"v1"],[0,"centros"]],
    types: placeholder as Registry['centros.index']['types'],
  },
  'centros.store': {
    methods: ["POST"],
    pattern: '/api/v1/centros',
    tokens: [[0,"api"],[0,"v1"],[0,"centros"]],
    types: placeholder as Registry['centros.store']['types'],
  },
  'centros.update': {
    methods: ["PATCH"],
    pattern: '/api/v1/centros/:id',
    tokens: [[0,"api"],[0,"v1"],[0,"centros"],[1,"id"]],
    types: placeholder as Registry['centros.update']['types'],
  },
  'usuarios.index': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/usuarios',
    tokens: [[0,"api"],[0,"v1"],[0,"usuarios"]],
    types: placeholder as Registry['usuarios.index']['types'],
  },
  'usuarios.store': {
    methods: ["POST"],
    pattern: '/api/v1/usuarios',
    tokens: [[0,"api"],[0,"v1"],[0,"usuarios"]],
    types: placeholder as Registry['usuarios.store']['types'],
  },
  'usuarios.show': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/usuarios/:id',
    tokens: [[0,"api"],[0,"v1"],[0,"usuarios"],[1,"id"]],
    types: placeholder as Registry['usuarios.show']['types'],
  },
  'usuarios.update': {
    methods: ["PATCH"],
    pattern: '/api/v1/usuarios/:id',
    tokens: [[0,"api"],[0,"v1"],[0,"usuarios"],[1,"id"]],
    types: placeholder as Registry['usuarios.update']['types'],
  },
  'afiliados.index': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/afiliados',
    tokens: [[0,"api"],[0,"v1"],[0,"afiliados"]],
    types: placeholder as Registry['afiliados.index']['types'],
  },
  'afiliados.store': {
    methods: ["POST"],
    pattern: '/api/v1/afiliados',
    tokens: [[0,"api"],[0,"v1"],[0,"afiliados"]],
    types: placeholder as Registry['afiliados.store']['types'],
  },
  'afiliados.importar': {
    methods: ["POST"],
    pattern: '/api/v1/afiliados/importar',
    tokens: [[0,"api"],[0,"v1"],[0,"afiliados"],[0,"importar"]],
    types: placeholder as Registry['afiliados.importar']['types'],
  },
  'afiliados.update': {
    methods: ["PATCH"],
    pattern: '/api/v1/afiliados/:id',
    tokens: [[0,"api"],[0,"v1"],[0,"afiliados"],[1,"id"]],
    types: placeholder as Registry['afiliados.update']['types'],
  },
  'eventos.index': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/eventos',
    tokens: [[0,"api"],[0,"v1"],[0,"eventos"]],
    types: placeholder as Registry['eventos.index']['types'],
  },
  'eventos.store': {
    methods: ["POST"],
    pattern: '/api/v1/eventos',
    tokens: [[0,"api"],[0,"v1"],[0,"eventos"]],
    types: placeholder as Registry['eventos.store']['types'],
  },
  'eventos.show': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/eventos/:id',
    tokens: [[0,"api"],[0,"v1"],[0,"eventos"],[1,"id"]],
    types: placeholder as Registry['eventos.show']['types'],
  },
  'eventos.update': {
    methods: ["PATCH"],
    pattern: '/api/v1/eventos/:id',
    tokens: [[0,"api"],[0,"v1"],[0,"eventos"],[1,"id"]],
    types: placeholder as Registry['eventos.update']['types'],
  },
  'eventos.estado': {
    methods: ["PATCH"],
    pattern: '/api/v1/eventos/:id/estado',
    tokens: [[0,"api"],[0,"v1"],[0,"eventos"],[1,"id"],[0,"estado"]],
    types: placeholder as Registry['eventos.estado']['types'],
  },
  'asistencias.index': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/eventos/:id/asistencias',
    tokens: [[0,"api"],[0,"v1"],[0,"eventos"],[1,"id"],[0,"asistencias"]],
    types: placeholder as Registry['asistencias.index']['types'],
  },
  'asistencias.asociar': {
    methods: ["POST"],
    pattern: '/api/v1/eventos/:id/asistencias/asociar',
    tokens: [[0,"api"],[0,"v1"],[0,"eventos"],[1,"id"],[0,"asistencias"],[0,"asociar"]],
    types: placeholder as Registry['asistencias.asociar']['types'],
  },
  'asistencias.store': {
    methods: ["POST"],
    pattern: '/api/v1/eventos/:id/asistencias',
    tokens: [[0,"api"],[0,"v1"],[0,"eventos"],[1,"id"],[0,"asistencias"]],
    types: placeholder as Registry['asistencias.store']['types'],
  },
  'certificados.index': {
    methods: ["GET","HEAD"],
    pattern: '/api/v1/eventos/:id/certificados',
    tokens: [[0,"api"],[0,"v1"],[0,"eventos"],[1,"id"],[0,"certificados"]],
    types: placeholder as Registry['certificados.index']['types'],
  },
  'certificados.store': {
    methods: ["POST"],
    pattern: '/api/v1/eventos/:id/certificados',
    tokens: [[0,"api"],[0,"v1"],[0,"eventos"],[1,"id"],[0,"certificados"]],
    types: placeholder as Registry['certificados.store']['types'],
  },
  'certificados.anular': {
    methods: ["PATCH"],
    pattern: '/api/v1/certificados/:id/estado',
    tokens: [[0,"api"],[0,"v1"],[0,"certificados"],[1,"id"],[0,"estado"]],
    types: placeholder as Registry['certificados.anular']['types'],
  },
} as const satisfies Record<string, AdonisEndpoint>

export { routes }

export const registry = {
  routes,
  $tree: {} as ApiDefinition,
}

declare module '@tuyau/core/types' {
  export interface UserRegistry {
    routes: typeof routes
    $tree: ApiDefinition
  }
}
