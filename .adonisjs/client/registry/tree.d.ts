/* eslint-disable prettier/prettier */
import type { routes } from './index.ts'

export interface ApiDefinition {
  certificados: {
    generar: typeof routes['certificados.generar']
    opciones: typeof routes['certificados.opciones']
    evento: typeof routes['certificados.evento']
    descarga: typeof routes['certificados.descarga']
    show: typeof routes['certificados.show']
    index: typeof routes['certificados.index']
    store: typeof routes['certificados.store']
    anular: typeof routes['certificados.anular']
  }
  auth: {
    login: typeof routes['auth.login']
  }
  account: {
    show: typeof routes['account.show']
    password: typeof routes['account.password']
    logout: typeof routes['account.logout']
  }
  perfiles: {
    index: typeof routes['perfiles.index']
  }
  regionales: {
    index: typeof routes['regionales.index']
    store: typeof routes['regionales.store']
    update: typeof routes['regionales.update']
  }
  centros: {
    index: typeof routes['centros.index']
    store: typeof routes['centros.store']
    update: typeof routes['centros.update']
  }
  usuarios: {
    index: typeof routes['usuarios.index']
    store: typeof routes['usuarios.store']
    show: typeof routes['usuarios.show']
    update: typeof routes['usuarios.update']
  }
  afiliados: {
    index: typeof routes['afiliados.index']
    store: typeof routes['afiliados.store']
    importar: typeof routes['afiliados.importar']
    update: typeof routes['afiliados.update']
  }
  eventos: {
    index: typeof routes['eventos.index']
    store: typeof routes['eventos.store']
    show: typeof routes['eventos.show']
    update: typeof routes['eventos.update']
    estado: typeof routes['eventos.estado']
  }
  asistencias: {
    index: typeof routes['asistencias.index']
    asociar: typeof routes['asistencias.asociar']
    store: typeof routes['asistencias.store']
  }
}
