import '@adonisjs/core/types/http'

type ParamValue = string | number | bigint | boolean

export type ScannedRoutes = {
  ALL: {
    'certificados.generar': { paramsTuple?: []; params?: {} }
    'certificados.opciones': { paramsTuple?: []; params?: {} }
    'certificados.evento': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'certificados.descarga': { paramsTuple: [ParamValue]; params: {'codigo': ParamValue} }
    'certificados.show': { paramsTuple: [ParamValue]; params: {'codigo': ParamValue} }
    'auth.login': { paramsTuple?: []; params?: {} }
    'account.show': { paramsTuple?: []; params?: {} }
    'account.password': { paramsTuple?: []; params?: {} }
    'account.logout': { paramsTuple?: []; params?: {} }
    'perfiles.index': { paramsTuple?: []; params?: {} }
    'regionales.index': { paramsTuple?: []; params?: {} }
    'regionales.store': { paramsTuple?: []; params?: {} }
    'regionales.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'centros.index': { paramsTuple?: []; params?: {} }
    'centros.store': { paramsTuple?: []; params?: {} }
    'centros.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'usuarios.index': { paramsTuple?: []; params?: {} }
    'usuarios.store': { paramsTuple?: []; params?: {} }
    'usuarios.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'usuarios.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'afiliados.index': { paramsTuple?: []; params?: {} }
    'afiliados.store': { paramsTuple?: []; params?: {} }
    'afiliados.importar': { paramsTuple?: []; params?: {} }
    'afiliados.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'eventos.index': { paramsTuple?: []; params?: {} }
    'eventos.store': { paramsTuple?: []; params?: {} }
    'eventos.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'eventos.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'eventos.estado': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'asistencias.index': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'asistencias.asociar': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'asistencias.store': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'certificados.index': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'certificados.store': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'certificados.anular': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
  }
  GET: {
    'certificados.evento': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'certificados.descarga': { paramsTuple: [ParamValue]; params: {'codigo': ParamValue} }
    'certificados.show': { paramsTuple: [ParamValue]; params: {'codigo': ParamValue} }
    'account.show': { paramsTuple?: []; params?: {} }
    'perfiles.index': { paramsTuple?: []; params?: {} }
    'regionales.index': { paramsTuple?: []; params?: {} }
    'centros.index': { paramsTuple?: []; params?: {} }
    'usuarios.index': { paramsTuple?: []; params?: {} }
    'usuarios.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'afiliados.index': { paramsTuple?: []; params?: {} }
    'eventos.index': { paramsTuple?: []; params?: {} }
    'eventos.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'asistencias.index': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'certificados.index': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
  }
  HEAD: {
    'certificados.evento': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'certificados.descarga': { paramsTuple: [ParamValue]; params: {'codigo': ParamValue} }
    'certificados.show': { paramsTuple: [ParamValue]; params: {'codigo': ParamValue} }
    'account.show': { paramsTuple?: []; params?: {} }
    'perfiles.index': { paramsTuple?: []; params?: {} }
    'regionales.index': { paramsTuple?: []; params?: {} }
    'centros.index': { paramsTuple?: []; params?: {} }
    'usuarios.index': { paramsTuple?: []; params?: {} }
    'usuarios.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'afiliados.index': { paramsTuple?: []; params?: {} }
    'eventos.index': { paramsTuple?: []; params?: {} }
    'eventos.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'asistencias.index': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'certificados.index': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
  }
  POST: {
    'certificados.generar': { paramsTuple?: []; params?: {} }
    'certificados.opciones': { paramsTuple?: []; params?: {} }
    'auth.login': { paramsTuple?: []; params?: {} }
    'account.logout': { paramsTuple?: []; params?: {} }
    'regionales.store': { paramsTuple?: []; params?: {} }
    'centros.store': { paramsTuple?: []; params?: {} }
    'usuarios.store': { paramsTuple?: []; params?: {} }
    'afiliados.store': { paramsTuple?: []; params?: {} }
    'afiliados.importar': { paramsTuple?: []; params?: {} }
    'eventos.store': { paramsTuple?: []; params?: {} }
    'asistencias.asociar': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'asistencias.store': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'certificados.store': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
  }
  PATCH: {
    'account.password': { paramsTuple?: []; params?: {} }
    'regionales.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'centros.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'usuarios.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'afiliados.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'eventos.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'eventos.estado': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'certificados.anular': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
  }
}
declare module '@adonisjs/core/types/http' {
  export interface RoutesList extends ScannedRoutes {}
}