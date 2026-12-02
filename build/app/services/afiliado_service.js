import { Exception } from '@adonisjs/core/exceptions';
import ExcelJS from 'exceljs';
import { readFile } from 'node:fs/promises';
import Afiliado from '#models/afiliado';
import Centro from '#models/centro';
import { assertCan } from '#services/access_control';
import { rethrowDatabaseError } from '#services/database_error';
import { resolvePage } from '#services/pagination';
export default class AfiliadoService {
    async index(scope, filters = {}) {
        assertCan(scope, 'afiliados.ver');
        const paging = resolvePage(filters.page, filters.perPage);
        const idCformacion = this.resolveCentroFiltro(scope, filters.idCformacion);
        const query = Afiliado.query().preload('centro').orderBy('apellidos', 'asc').orderBy('nombres', 'asc');
        if (idCformacion) {
            query.where('idCformacion', idCformacion);
        }
        if (!filters.incluirInactivos) {
            query.where('estado', true);
        }
        if (filters.q) {
            const term = `%${filters.q.trim()}%`;
            query.where((builder) => {
                builder
                    .whereILike('nombres', term)
                    .orWhereILike('apellidos', term)
                    .orWhereILike('numeroDocumento', term);
            });
        }
        return query.paginate(paging.page, paging.perPage);
    }
    async store(scope, payload) {
        assertCan(scope, 'afiliados.gestionar');
        const centro = await this.resolveCentroEscritura(scope, payload.idCformacion);
        try {
            const afiliado = await Afiliado.create({
                idCformacion: centro.id,
                tipoDocumento: payload.tipoDocumento,
                numeroDocumento: this.normalizarDocumento(payload.numeroDocumento),
                nombres: this.texto(payload.nombres),
                apellidos: this.texto(payload.apellidos),
                genero: this.texto(payload.genero),
                correo: this.texto(payload.correo)?.toLowerCase() ?? null,
                telefono: this.texto(payload.telefono),
                cargo: this.texto(payload.cargo),
                centroNombre: this.texto(payload.centroNombre) ?? centro.nombre,
                estado: true,
            });
            await afiliado.load('centro');
            return afiliado;
        }
        catch (error) {
            rethrowDatabaseError(error, 'No se pudo crear el afiliado', 'Ya existe un afiliado con ese documento');
        }
    }
    async update(scope, id, payload) {
        assertCan(scope, 'afiliados.gestionar');
        const afiliado = await this.findOwned(scope, id);
        if (payload.estado === false && !afiliado.estado) {
            throw new Exception('El afiliado ya está inactivo', { status: 409, code: 'E_CONFLICT' });
        }
        afiliado.merge({
            tipoDocumento: payload.tipoDocumento ?? afiliado.tipoDocumento,
            numeroDocumento: payload.numeroDocumento
                ? this.normalizarDocumento(payload.numeroDocumento)
                : afiliado.numeroDocumento,
            nombres: this.texto(payload.nombres) ?? afiliado.nombres,
            apellidos: this.texto(payload.apellidos) ?? afiliado.apellidos,
            genero: payload.genero !== undefined ? this.texto(payload.genero) : afiliado.genero,
            correo: payload.correo !== undefined ? this.texto(payload.correo)?.toLowerCase() ?? null : afiliado.correo,
            telefono: payload.telefono !== undefined ? this.texto(payload.telefono) : afiliado.telefono,
            cargo: payload.cargo !== undefined ? this.texto(payload.cargo) : afiliado.cargo,
            estado: payload.estado ?? afiliado.estado,
        });
        try {
            await afiliado.save();
        }
        catch (error) {
            rethrowDatabaseError(error, 'No se pudo actualizar el afiliado', 'Ya existe un afiliado con ese documento');
        }
        await afiliado.load('centro');
        return afiliado;
    }
    async importar(scope, filePath, idCformacion) {
        assertCan(scope, 'afiliados.gestionar');
        const centroDestino = await this.resolveCentroEscritura(scope, idCformacion);
        const centros = await this.centrosVisibles(scope);
        const filas = await this.leerExcel(filePath);
        let creados = 0;
        let actualizados = 0;
        let omitidos = 0;
        for (const fila of filas) {
            const centro = this.resolverCentroFila(fila.centroNombre, centros, centroDestino, scope);
            if (!centro) {
                omitidos += 1;
                continue;
            }
            const numeroDocumento = this.normalizarDocumento(fila.numeroDocumento);
            if (!numeroDocumento || !fila.nombres || !fila.apellidos) {
                omitidos += 1;
                continue;
            }
            const existente = await Afiliado.query()
                .where('tipoDocumento', 'CC')
                .where('numeroDocumento', numeroDocumento)
                .first();
            if (existente) {
                if (!scope.alcanceGlobal && existente.idCformacion !== scope.idCformacion) {
                    omitidos += 1;
                    continue;
                }
                existente.merge({
                    idCformacion: centro.id,
                    nombres: fila.nombres,
                    apellidos: fila.apellidos,
                    genero: fila.genero,
                    correo: fila.correo,
                    telefono: fila.telefono,
                    cargo: fila.cargo,
                    centroNombre: fila.centroNombre ?? centro.nombre,
                    estado: true,
                });
                await existente.save();
                actualizados += 1;
                continue;
            }
            await Afiliado.create({
                idCformacion: centro.id,
                tipoDocumento: 'CC',
                numeroDocumento,
                nombres: fila.nombres,
                apellidos: fila.apellidos,
                genero: fila.genero,
                correo: fila.correo,
                telefono: fila.telefono,
                cargo: fila.cargo,
                centroNombre: fila.centroNombre ?? centro.nombre,
                estado: true,
            });
            creados += 1;
        }
        return {
            creados,
            actualizados,
            omitidos,
            totalFilas: filas.length,
        };
    }
    async encontrarActivoPorDocumentos(idCformacion, numeros) {
        const limpios = [...new Set(numeros.map((n) => this.normalizarDocumento(n)).filter(Boolean))];
        if (limpios.length === 0)
            return null;
        return Afiliado.query()
            .where('idCformacion', idCformacion)
            .where('estado', true)
            .whereIn('numeroDocumento', limpios)
            .first();
    }
    async encontrarActivoPorDocumento(idCformacion, tipoDocumento, numeroDocumento) {
        return Afiliado.query()
            .where('idCformacion', idCformacion)
            .where('estado', true)
            .where('tipoDocumento', tipoDocumento)
            .where('numeroDocumento', this.normalizarDocumento(numeroDocumento))
            .first();
    }
    async findOwned(scope, id) {
        const query = Afiliado.query().where('id', id).preload('centro');
        if (!scope.alcanceGlobal) {
            query.where('idCformacion', scope.idCformacion);
        }
        return query.firstOrFail();
    }
    resolveCentroFiltro(scope, idCformacion) {
        if (!scope.alcanceGlobal)
            return scope.idCformacion;
        return idCformacion;
    }
    async resolveCentroEscritura(scope, idCformacion) {
        const target = scope.alcanceGlobal ? idCformacion ?? scope.idCformacion : scope.idCformacion;
        const centro = await Centro.query().where('id', target).where('estado', true).firstOrFail();
        if (!scope.alcanceGlobal && centro.id !== scope.idCformacion) {
            throw new Exception('No puedes gestionar afiliados de otro centro', {
                status: 403,
                code: 'E_FORBIDDEN',
            });
        }
        return centro;
    }
    async centrosVisibles(scope) {
        const query = Centro.query().where('estado', true);
        if (!scope.alcanceGlobal) {
            query.where('id', scope.idCformacion);
        }
        return query;
    }
    resolverCentroFila(centroNombre, centros, destino, scope) {
        if (!scope.alcanceGlobal)
            return destino;
        if (centroNombre) {
            const match = centros.find((centro) => this.coincideCentro(centroNombre, centro));
            if (match)
                return match;
        }
        return destino;
    }
    coincideCentro(nombreExcel, centro) {
        const a = this.normalizarNombre(nombreExcel);
        const b = this.normalizarNombre(centro.nombre);
        if (!a || !b)
            return false;
        return a === b || a.includes(b) || b.includes(a);
    }
    async leerExcel(filePath) {
        const workbook = new ExcelJS.Workbook();
        const bytes = await readFile(filePath);
        await workbook.xlsx.load(bytes);
        const sheet = workbook.worksheets[0];
        if (!sheet) {
            throw new Exception('El archivo Excel no tiene hojas', { status: 422, code: 'E_VALIDATION' });
        }
        const headerMeta = this.encontrarEncabezado(sheet);
        if (!headerMeta) {
            throw new Exception('No se encontró la fila de encabezados. Se esperan columnas como CEDULA, NOMBRE y APELLIDOS.', { status: 422, code: 'E_VALIDATION' });
        }
        const map = this.mapearColumnas(headerMeta.row);
        if (map.cedula === undefined || map.nombre === undefined || map.apellidos === undefined) {
            throw new Exception('El Excel debe incluir las columnas CEDULA, NOMBRE y APELLIDOS.', {
                status: 422,
                code: 'E_VALIDATION',
            });
        }
        const filas = [];
        sheet.eachRow((row, rowNumber) => {
            if (rowNumber <= headerMeta.number)
                return;
            const numeroDocumento = this.celdaTexto(row.getCell(map.cedula + 1));
            const nombres = this.celdaTexto(row.getCell(map.nombre + 1));
            const apellidos = this.celdaTexto(row.getCell(map.apellidos + 1));
            if (!numeroDocumento && !nombres && !apellidos)
                return;
            filas.push({
                apellidos: apellidos ?? '',
                nombres: nombres ?? '',
                genero: map.genero !== undefined ? this.celdaTexto(row.getCell(map.genero + 1)) : null,
                numeroDocumento: numeroDocumento ?? '',
                correo: map.correo !== undefined
                    ? this.celdaTexto(row.getCell(map.correo + 1))?.toLowerCase() ?? null
                    : null,
                telefono: map.telefono !== undefined ? this.celdaTexto(row.getCell(map.telefono + 1)) : null,
                centroNombre: map.centro !== undefined ? this.celdaTexto(row.getCell(map.centro + 1)) : null,
                cargo: map.cargo !== undefined ? this.celdaTexto(row.getCell(map.cargo + 1)) : null,
            });
        });
        if (filas.length === 0) {
            throw new Exception('El Excel no tiene filas de afiliados', {
                status: 422,
                code: 'E_VALIDATION',
            });
        }
        return filas;
    }
    encontrarEncabezado(sheet) {
        const total = sheet.rowCount || 0;
        for (let rowNumber = 1; rowNumber <= total; rowNumber += 1) {
            const row = sheet.getRow(rowNumber);
            const valores = row.values;
            if (!Array.isArray(valores))
                continue;
            const texto = valores
                .slice(1)
                .map((v) => this.normalizarNombre(String(v ?? '')))
                .join('|');
            if (texto.includes('cedula') && texto.includes('nombre')) {
                return { row, number: rowNumber };
            }
        }
        return null;
    }
    mapearColumnas(headerRow) {
        const map = {};
        headerRow.eachCell((cell, colNumber) => {
            const key = this.normalizarNombre(String(cell.value ?? ''));
            const index = colNumber - 1;
            if (key.includes('apellido'))
                map.apellidos = index;
            else if (key === 'nombre' || key === 'nombres')
                map.nombre = index;
            else if (key.includes('genero') || key.includes('sexo'))
                map.genero = index;
            else if (key.includes('cedula') || key.includes('documento'))
                map.cedula = index;
            else if (key.includes('correo') && !map.correo)
                map.correo = index;
            else if (key.includes('telefono') || key.includes('celular'))
                map.telefono = index;
            else if (key.includes('centro'))
                map.centro = index;
            else if (key.includes('cargo'))
                map.cargo = index;
        });
        return map;
    }
    celdaTexto(cell) {
        const raw = cell.value;
        if (raw === null || raw === undefined)
            return null;
        if (typeof raw === 'object' && raw !== null && 'text' in raw) {
            return this.texto(String(raw.text));
        }
        if (typeof raw === 'number')
            return this.texto(String(Math.trunc(raw)));
        return this.texto(String(raw));
    }
    normalizarDocumento(valor) {
        return valor.replace(/\0/g, '').replace(/\D/g, '').trim().slice(0, 20);
    }
    normalizarNombre(valor) {
        return valor
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, ' ')
            .trim();
    }
    texto(valor) {
        if (!valor)
            return null;
        const limpio = valor
            .replace(/\0/g, ' ')
            .replace(/[\u0001-\u001F]/g, ' ')
            .replace(/\s+/g, ' ')
            .trim()
            .slice(0, 160);
        return limpio || null;
    }
}
//# sourceMappingURL=afiliado_service.js.map