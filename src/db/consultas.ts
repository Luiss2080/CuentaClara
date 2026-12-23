/** Consultas de la tienda: clientes, fiados, abonos, confirmaciones, reportes, catálogo y plantillas. */
import type { SQLiteDatabase } from 'expo-sqlite';

import { antiguedad, aplicarAbonos, motivoNoAnular, nivelLimite, saldo, totalItems, usoLimite, validarAbono, type Antiguedad, type ItemFiado, type Movimiento } from '../lib/cuenta';
import { CATALOGO_SUGERIDO } from '../lib/demo';
import { diasEntre, sumarDias, sumarMeses } from '../lib/fechas';
import { horaActual, hoyISO, redondear } from '../lib/format';
import { generarCodigo, PLANTILLAS_INICIALES, type ClavePlantilla } from '../lib/recordatorio';
import { leerAjuste } from './ajustes';

// ───────────────────────── Clientes ─────────────────────────

export type Cliente = {
  id: number;
  nombre: string;
  telefono: string | null;
  limite: number | null;
  activo: number;
  direccion: string | null;
  nota: string | null;
  creado_en: string | null;
  recordado_en: string | null;
  /** 1 si está marcado como favorito (acceso rápido en el inicio). */
  favorito: number;
};

export type ClienteResumen = Cliente & {
  saldo: number;
  uso: number | null;
  nivel: ReturnType<typeof nivelLimite>;
  antig: Antiguedad;
  /** Fiados con saldo que el cliente todavía no confirmó (RP-03). */
  sinConfirmar: number;
  ultimo: string | null;
};

const COLUMNAS_CLIENTE = 'id, nombre, telefono, limite, activo, direccion, nota, creado_en, recordado_en, favorito';

async function movimientosPorCliente(db: SQLiteDatabase, clienteId?: number): Promise<Map<number, Movimiento[]>> {
  const filas = await db.getAllAsync<Movimiento & { cliente_id: number }>(
    `SELECT id, cliente_id, tipo, monto, fecha, anulado, confirmado_en FROM movimientos ${clienteId != null ? 'WHERE cliente_id = ?' : ''} ORDER BY fecha, id`,
    ...(clienteId != null ? [clienteId] : []),
  );
  const mapa = new Map<number, Movimiento[]>();
  for (const f of filas) {
    const lista = mapa.get(f.cliente_id) ?? [];
    lista.push(f);
    mapa.set(f.cliente_id, lista);
  }
  return mapa;
}

function resumir(c: Cliente, movs: Movimiento[], hoy: string): ClienteResumen {
  const s = saldo(movs);
  const uso = usoLimite(s, c.limite);
  const fiados = aplicarAbonos(movs);
  const vigentes = movs.filter((m) => !m.anulado);
  return {
    ...c,
    saldo: s,
    uso,
    nivel: nivelLimite(uso),
    antig: antiguedad(movs, hoy),
    sinConfirmar: fiados.filter((f) => !f.confirmado && f.pendiente > 0).length,
    ultimo: vigentes.length ? vigentes[vigentes.length - 1].fecha : null,
  };
}

/** Todos los clientes con su saldo, uso del límite y antigüedad (para listas e inicio). */
export async function resumenClientes(db: SQLiteDatabase, hoy: string = hoyISO()): Promise<ClienteResumen[]> {
  const [clientes, movs] = await Promise.all([db.getAllAsync<Cliente>(`SELECT ${COLUMNAS_CLIENTE} FROM clientes ORDER BY nombre COLLATE NOCASE`), movimientosPorCliente(db)]);
  return clientes.map((c) => resumir(c, movs.get(c.id) ?? [], hoy));
}

export async function resumenCliente(db: SQLiteDatabase, id: number, hoy: string = hoyISO()): Promise<ClienteResumen | null> {
  const c = await obtenerCliente(db, id);
  if (!c) return null;
  const movs = await movimientosPorCliente(db, id);
  return resumir(c, movs.get(id) ?? [], hoy);
}

export function obtenerCliente(db: SQLiteDatabase, id: number): Promise<Cliente | null> {
  return db.getFirstAsync<Cliente>(`SELECT ${COLUMNAS_CLIENTE} FROM clientes WHERE id = ?`, id);
}

export type DatosCliente = { nombre: string; telefono: string | null; limite: number | null; direccion: string | null; nota: string | null };

/** Otro cliente con el mismo nombre (para avisar de repetidos). */
export async function clienteConNombre(db: SQLiteDatabase, nombre: string, excluir?: number): Promise<Cliente | null> {
  return db.getFirstAsync<Cliente>(`SELECT ${COLUMNAS_CLIENTE} FROM clientes WHERE nombre = ? COLLATE NOCASE AND id != ?`, nombre.trim(), excluir ?? -1);
}

export async function guardarCliente(db: SQLiteDatabase, datos: DatosCliente, id?: number): Promise<number> {
  const valores = [datos.nombre.trim(), datos.telefono?.trim() || null, datos.limite, datos.direccion?.trim() || null, datos.nota?.trim() || null] as const;
  if (id != null) {
    await db.runAsync('UPDATE clientes SET nombre = ?, telefono = ?, limite = ?, direccion = ?, nota = ? WHERE id = ?', ...valores, id);
    return id;
  }
  const r = await db.runAsync('INSERT INTO clientes (nombre, telefono, limite, direccion, nota, creado_en) VALUES (?, ?, ?, ?, ?, ?)', ...valores, hoyISO());
  return r.lastInsertRowId;
}

export async function cambiarActivoCliente(db: SQLiteDatabase, id: number, activo: boolean): Promise<void> {
  await db.runAsync('UPDATE clientes SET activo = ? WHERE id = ?', activo ? 1 : 0, id);
}

/** Borra el cliente con todo su historial (los movimientos y sus productos se borran en cascada). */
export async function borrarCliente(db: SQLiteDatabase, id: number): Promise<void> {
  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM movimiento_items WHERE movimiento_id IN (SELECT id FROM movimientos WHERE cliente_id = ?)', id);
    await db.runAsync('DELETE FROM movimientos WHERE cliente_id = ?', id);
    await db.runAsync('DELETE FROM clientes WHERE id = ?', id);
  });
}

/**
 * Borra todos los datos de las personas: clientes, fiados, abonos, avisos leídos y reclamos.
 * Se quedan el catálogo, las plantillas y los datos de la tienda (privacidad: datos borrables).
 */
export async function vaciarLibreta(db: SQLiteDatabase): Promise<void> {
  await db.withTransactionAsync(async () => {
    for (const tabla of ['movimiento_items', 'movimientos', 'clientes', 'avisos_leidos', 'reclamos']) await db.runAsync(`DELETE FROM ${tabla}`);
  });
}

export async function cambiarFavorito(db: SQLiteDatabase, id: number, favorito: boolean): Promise<void> {
  await db.runAsync('UPDATE clientes SET favorito = ? WHERE id = ?', favorito ? 1 : 0, id);
}

export async function marcarRecordado(db: SQLiteDatabase, id: number, hoy: string = hoyISO()): Promise<void> {
  await db.runAsync('UPDATE clientes SET recordado_en = ? WHERE id = ?', hoy, id);
}

// ───────────────────────── Movimientos ─────────────────────────

export type MovimientoFila = {
  id: number;
  cliente_id: number;
  tipo: 'fiado' | 'abono';
  monto: number;
  nota: string | null;
  fecha: string;
  hora: string | null;
  anulado: number;
  anulado_motivo: string | null;
  token: string | null;
  confirmado_en: string | null;
  confirmado_por: string | null;
  firma: string | null;
  registrado_por: string | null;
  /** Resumen de lo que llevó (productos). */
  detalle: string | null;
};

const COLUMNAS_MOV = `m.id, m.cliente_id, m.tipo, m.monto, m.nota, m.fecha, m.hora, m.anulado, m.anulado_motivo, m.token, m.confirmado_en, m.confirmado_por, m.firma, m.registrado_por,
  (SELECT GROUP_CONCAT(CASE WHEN i.cantidad = 1 THEN i.descripcion ELSE REPLACE(CAST(i.cantidad AS TEXT), '.0', '') || ' × ' || i.descripcion END, ', ') FROM movimiento_items i WHERE i.movimiento_id = m.id) AS detalle`;

export function historialCliente(db: SQLiteDatabase, clienteId: number): Promise<MovimientoFila[]> {
  return db.getAllAsync<MovimientoFila>(`SELECT ${COLUMNAS_MOV} FROM movimientos m WHERE m.cliente_id = ? ORDER BY m.fecha DESC, m.id DESC`, clienteId);
}

export type MovimientoConCliente = MovimientoFila & { cliente: string };

export function ultimosMovimientos(db: SQLiteDatabase, limite = 5): Promise<MovimientoConCliente[]> {
  return db.getAllAsync<MovimientoConCliente>(`SELECT ${COLUMNAS_MOV}, c.nombre AS cliente FROM movimientos m JOIN clientes c ON c.id = m.cliente_id ORDER BY m.fecha DESC, m.id DESC LIMIT ?`, limite);
}

export type FiltroHistorial = {
  tipo?: 'fiado' | 'abono' | 'anulado' | 'sin_confirmar' | null;
  desde?: string | null;
  hasta?: string | null;
  /** Busca en el nombre del cliente, la nota y los productos. */
  texto?: string;
  limite?: number;
};

/** Historial de toda la tienda con filtros (tipo, rango de fechas y texto), del más nuevo al más viejo. */
export function buscarMovimientos(db: SQLiteDatabase, f: FiltroHistorial = {}): Promise<MovimientoConCliente[]> {
  const donde: string[] = [];
  const params: (string | number)[] = [];
  if (f.tipo === 'fiado' || f.tipo === 'abono') {
    donde.push('m.tipo = ? AND m.anulado = 0');
    params.push(f.tipo);
  } else if (f.tipo === 'anulado') donde.push('m.anulado = 1');
  else if (f.tipo === 'sin_confirmar') donde.push("m.tipo = 'fiado' AND m.anulado = 0 AND m.confirmado_en IS NULL");
  if (f.desde) {
    donde.push('m.fecha >= ?');
    params.push(f.desde);
  }
  if (f.hasta) {
    donde.push('m.fecha <= ?');
    params.push(f.hasta);
  }
  const texto = f.texto?.trim();
  if (texto) {
    donde.push("(c.nombre LIKE ? OR COALESCE(m.nota, '') LIKE ? OR EXISTS (SELECT 1 FROM movimiento_items i WHERE i.movimiento_id = m.id AND i.descripcion LIKE ?))");
    const patron = `%${texto}%`;
    params.push(patron, patron, patron);
  }
  params.push(f.limite ?? 300);
  return db.getAllAsync<MovimientoConCliente>(
    `SELECT ${COLUMNAS_MOV}, c.nombre AS cliente FROM movimientos m JOIN clientes c ON c.id = m.cliente_id ${donde.length ? 'WHERE ' + donde.join(' AND ') : ''} ORDER BY m.fecha DESC, m.id DESC LIMIT ?`,
    ...params,
  );
}

export type ItemGuardado = ItemFiado & { id: number; producto_id: number | null };

export async function detalleMovimiento(db: SQLiteDatabase, id: number) {
  const mov = await db.getFirstAsync<MovimientoFila>(`SELECT ${COLUMNAS_MOV} FROM movimientos m WHERE m.id = ?`, id);
  if (!mov) return null;
  const [items, cliente, movs] = await Promise.all([
    db.getAllAsync<ItemGuardado>('SELECT id, producto_id, descripcion, cantidad, precio FROM movimiento_items WHERE movimiento_id = ? ORDER BY id', id),
    obtenerCliente(db, mov.cliente_id),
    movimientosPorCliente(db, mov.cliente_id),
  ]);
  const lista = movs.get(mov.cliente_id) ?? [];
  const pendiente = aplicarAbonos(lista).find((f) => f.id === id)?.pendiente ?? 0;
  return { mov, items, cliente, saldoCliente: saldo(lista), pendiente, motivoNoAnular: motivoNoAnular(lista, id) };
}

/** Anota un fiado con sus productos en una sola transacción. El monto sale de los productos o del monto libre. */
export async function crearFiado(
  db: SQLiteDatabase,
  f: { clienteId: number; items: (ItemFiado & { producto_id?: number | null })[]; montoLibre?: number | null; nota?: string | null; usuario: string },
): Promise<number> {
  const monto = redondear(totalItems(f.items) + (f.montoLibre ?? 0));
  if (monto <= 0) throw new Error('El fiado tiene que ser mayor a cero');
  let id = 0;
  await db.withTransactionAsync(async () => {
    const r = await db.runAsync(
      "INSERT INTO movimientos (cliente_id, tipo, monto, nota, fecha, hora, token, registrado_por) VALUES (?, 'fiado', ?, ?, ?, ?, ?, ?)",
      f.clienteId,
      monto,
      f.nota?.trim() || null,
      hoyISO(),
      horaActual(),
      generarCodigo(),
      f.usuario,
    );
    id = r.lastInsertRowId;
    for (const it of f.items) {
      await db.runAsync(
        'INSERT INTO movimiento_items (movimiento_id, producto_id, descripcion, cantidad, precio) VALUES (?, ?, ?, ?, ?)',
        id,
        it.producto_id ?? null,
        it.descripcion,
        it.cantidad,
        it.precio,
      );
    }
    if (f.montoLibre && f.montoLibre > 0 && f.items.length) {
      await db.runAsync('INSERT INTO movimiento_items (movimiento_id, producto_id, descripcion, cantidad, precio) VALUES (?, NULL, ?, 1, ?)', id, f.nota?.trim() || 'Otros', f.montoLibre);
    }
  });
  return id;
}

/** Registra un abono; vuelve a validar RP-01 contra el saldo actual de la base. */
export async function crearAbono(db: SQLiteDatabase, a: { clienteId: number; monto: number; nota?: string | null; usuario: string }): Promise<number> {
  let id = 0;
  await db.withTransactionAsync(async () => {
    const movs = (await movimientosPorCliente(db, a.clienteId)).get(a.clienteId) ?? [];
    const error = validarAbono(a.monto, saldo(movs));
    if (error) throw new Error(error);
    const r = await db.runAsync(
      "INSERT INTO movimientos (cliente_id, tipo, monto, nota, fecha, hora, registrado_por) VALUES (?, 'abono', ?, ?, ?, ?, ?)",
      a.clienteId,
      redondear(a.monto),
      a.nota?.trim() || null,
      hoyISO(),
      horaActual(),
      a.usuario,
    );
    id = r.lastInsertRowId;
  });
  return id;
}

export async function anularMovimiento(db: SQLiteDatabase, id: number, motivo: string): Promise<void> {
  const d = await detalleMovimiento(db, id);
  if (!d) throw new Error('No se encontró el movimiento.');
  if (d.motivoNoAnular) throw new Error(d.motivoNoAnular);
  await db.runAsync('UPDATE movimientos SET anulado = 1, anulado_motivo = ? WHERE id = ?', motivo.trim() || null, id);
}

export type MetodoConfirmacion = 'firma' | 'whatsapp';

/** HU-03: el cliente confirmó el fiado (firmó en el teléfono o respondió el mensaje con el código). */
export async function confirmarMovimiento(db: SQLiteDatabase, id: number, metodo: MetodoConfirmacion, firma: string | null): Promise<void> {
  await db.runAsync("UPDATE movimientos SET confirmado_en = ?, confirmado_por = ?, firma = ? WHERE id = ? AND tipo = 'fiado' AND anulado = 0", hoyISO(), metodo, firma, id);
}

export async function quitarConfirmacion(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync('UPDATE movimientos SET confirmado_en = NULL, confirmado_por = NULL, firma = NULL WHERE id = ?', id);
}

// ───────────────────────── Resúmenes y reportes ─────────────────────────

export type Periodo = { fiado: number; cobrado: number; fiados: number; abonos: number };

export async function resumenPeriodo(db: SQLiteDatabase, desde: string, hasta: string): Promise<Periodo> {
  const f = await db.getFirstAsync<Periodo>(
    `SELECT COALESCE(SUM(CASE WHEN tipo = 'fiado' THEN monto END), 0) AS fiado, COALESCE(SUM(CASE WHEN tipo = 'abono' THEN monto END), 0) AS cobrado,
       COUNT(CASE WHEN tipo = 'fiado' THEN 1 END) AS fiados, COUNT(CASE WHEN tipo = 'abono' THEN 1 END) AS abonos
     FROM movimientos WHERE anulado = 0 AND fecha BETWEEN ? AND ?`,
    desde,
    hasta,
  );
  return { fiado: redondear(f?.fiado ?? 0), cobrado: redondear(f?.cobrado ?? 0), fiados: f?.fiados ?? 0, abonos: f?.abonos ?? 0 };
}

export type Dia = { fecha: string; fiado: number; cobrado: number };

/** Fiado y cobrado por día, de `dias` días hasta hoy inclusive. */
export async function serieDias(db: SQLiteDatabase, hoy: string, dias = 7): Promise<Dia[]> {
  const desde = sumarDias(hoy, -(dias - 1));
  const filas = await db.getAllAsync<Dia>(
    `SELECT fecha, COALESCE(SUM(CASE WHEN tipo = 'fiado' THEN monto END), 0) AS fiado, COALESCE(SUM(CASE WHEN tipo = 'abono' THEN monto END), 0) AS cobrado
     FROM movimientos WHERE anulado = 0 AND fecha BETWEEN ? AND ? GROUP BY fecha`,
    desde,
    hoy,
  );
  return Array.from({ length: dias }, (_, i) => {
    const fecha = sumarDias(desde, i);
    const f = filas.find((x) => x.fecha === fecha);
    return { fecha, fiado: redondear(f?.fiado ?? 0), cobrado: redondear(f?.cobrado ?? 0) };
  });
}

export type Mes = { mes: string; fiado: number; cobrado: number };

/** Fiado y cobrado por mes, de `meses` meses hasta el actual inclusive. */
export async function serieMeses(db: SQLiteDatabase, hoy: string, meses = 6): Promise<Mes[]> {
  const desde = sumarMeses(hoy, -(meses - 1));
  const filas = await db.getAllAsync<Mes>(
    `SELECT substr(fecha, 1, 7) || '-01' AS mes, COALESCE(SUM(CASE WHEN tipo = 'fiado' THEN monto END), 0) AS fiado, COALESCE(SUM(CASE WHEN tipo = 'abono' THEN monto END), 0) AS cobrado
     FROM movimientos WHERE anulado = 0 AND fecha >= ? AND fecha <= ? GROUP BY substr(fecha, 1, 7)`,
    desde,
    hoy,
  );
  return Array.from({ length: meses }, (_, i) => {
    const mes = sumarMeses(desde, i);
    const f = filas.find((x) => x.mes === mes);
    return { mes, fiado: redondear(f?.fiado ?? 0), cobrado: redondear(f?.cobrado ?? 0) };
  });
}

/** Clientes con deuda ordenados para cobrar: primero la deuda más vieja. */
export function ordenarParaCobrar(clientes: ClienteResumen[]): ClienteResumen[] {
  return clientes.filter((c) => c.activo && c.saldo > 0).sort((a, b) => b.antig.dias - a.antig.dias || b.saldo - a.saldo);
}

export type Totales = { teDeben: number; conDeuda: number; atrasados: number; sobreLimite: number; sinConfirmar: number; clientes: number };

export function totales(clientes: ClienteResumen[]): Totales {
  const activos = clientes.filter((c) => c.activo);
  const conDeuda = activos.filter((c) => c.saldo > 0);
  return {
    teDeben: redondear(conDeuda.reduce((s, c) => s + c.saldo, 0)),
    conDeuda: conDeuda.length,
    atrasados: conDeuda.filter((c) => c.antig.dias > 30).length,
    sobreLimite: activos.filter((c) => c.nivel === 'excedido').length,
    sinConfirmar: activos.reduce((s, c) => s + c.sinConfirmar, 0),
    clientes: activos.length,
  };
}

/** HU-05: totales por tramo de antigüedad de todos los clientes. */
export function totalesPorTramo(clientes: ClienteResumen[]): Antiguedad {
  const r: Antiguedad = { reciente: 0, medio: 0, viejo: 0, total: 0, masViejo: null, dias: 0 };
  for (const c of clientes) {
    if (!c.activo || c.saldo <= 0) continue;
    r.reciente = redondear(r.reciente + c.antig.reciente);
    r.medio = redondear(r.medio + c.antig.medio);
    r.viejo = redondear(r.viejo + c.antig.viejo);
    r.total = redondear(r.total + c.antig.total);
    if (c.antig.masViejo && (!r.masViejo || c.antig.masViejo < r.masViejo)) {
      r.masViejo = c.antig.masViejo;
      r.dias = c.antig.dias;
    }
  }
  return r;
}

export async function nombreTienda(db: SQLiteDatabase): Promise<string> {
  return (await leerAjuste(db, 'tienda_nombre')) ?? 'Mi tienda';
}

export const diasDesde = (fecha: string | null, hoy: string = hoyISO()) => (fecha ? diasEntre(fecha, hoy) : null);

// ───────────────────────── Catálogo ─────────────────────────

export type Producto = { id: number; nombre: string; categoria: string; precio: number; activo: number; usos: number };

export function listarProductos(db: SQLiteDatabase): Promise<Producto[]> {
  return db.getAllAsync<Producto>(
    `SELECT p.id, p.nombre, p.categoria, p.precio, p.activo, (SELECT COUNT(*) FROM movimiento_items i WHERE i.producto_id = p.id) AS usos
     FROM productos p ORDER BY p.nombre COLLATE NOCASE`,
  );
}

export async function guardarProducto(db: SQLiteDatabase, p: { nombre: string; categoria: string; precio: number }, id?: number): Promise<void> {
  if (id != null) await db.runAsync('UPDATE productos SET nombre = ?, categoria = ?, precio = ? WHERE id = ?', p.nombre.trim(), p.categoria, p.precio, id);
  else await db.runAsync('INSERT INTO productos (nombre, categoria, precio) VALUES (?, ?, ?)', p.nombre.trim(), p.categoria, p.precio);
}

/** Borra el producto; los fiados ya anotados conservan su descripción y precio. */
export async function borrarProducto(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync('DELETE FROM productos WHERE id = ?', id);
}

export async function cargarCatalogoSugerido(db: SQLiteDatabase): Promise<number> {
  let n = 0;
  await db.withTransactionAsync(async () => {
    for (const p of CATALOGO_SUGERIDO) {
      const existe = await db.getFirstAsync('SELECT id FROM productos WHERE nombre = ? COLLATE NOCASE', p.nombre);
      if (existe) continue;
      await db.runAsync('INSERT INTO productos (nombre, categoria, precio) VALUES (?, ?, ?)', p.nombre, p.categoria, p.precio);
      n++;
    }
  });
  return n;
}

// ───────────────────────── Plantillas ─────────────────────────

export type Plantilla = { id: number; clave: ClavePlantilla; nombre: string; texto: string };

export function listarPlantillas(db: SQLiteDatabase): Promise<Plantilla[]> {
  return db.getAllAsync<Plantilla>('SELECT id, clave, nombre, texto FROM plantillas ORDER BY id');
}

export async function textoPlantilla(db: SQLiteDatabase, clave: ClavePlantilla): Promise<string> {
  const f = await db.getFirstAsync<{ texto: string }>('SELECT texto FROM plantillas WHERE clave = ?', clave);
  return f?.texto ?? PLANTILLAS_INICIALES.find((p) => p.clave === clave)!.texto;
}

export async function guardarPlantilla(db: SQLiteDatabase, clave: ClavePlantilla, texto: string): Promise<void> {
  const base = PLANTILLAS_INICIALES.find((p) => p.clave === clave)!;
  await db.runAsync('INSERT INTO plantillas (clave, nombre, texto) VALUES (?, ?, ?) ON CONFLICT(clave) DO UPDATE SET texto = excluded.texto', clave, base.nombre, texto.trim());
}

// ───────────────────────── Avisos ─────────────────────────

export async function avisosLeidos(db: SQLiteDatabase): Promise<Set<string>> {
  return new Set((await db.getAllAsync<{ clave: string }>('SELECT clave FROM avisos_leidos')).map((f) => f.clave));
}

export async function marcarAvisosLeidos(db: SQLiteDatabase, claves: string[], ahora = new Date().toISOString()): Promise<void> {
  if (!claves.length) return;
  await db.withTransactionAsync(async () => {
    for (const c of claves) await db.runAsync('INSERT OR IGNORE INTO avisos_leidos (clave, leido_en) VALUES (?, ?)', c, ahora);
  });
}

export async function marcarAvisoNoLeido(db: SQLiteDatabase, clave: string): Promise<void> {
  await db.runAsync('DELETE FROM avisos_leidos WHERE clave = ?', clave);
}

// ───────────────────────── Reclamos y sugerencias ─────────────────────────

export type EstadoReclamo = 'abierto' | 'en_revision' | 'resuelto';
export type Reclamo = { id: number; tema: string; detalle: string; estado: EstadoReclamo; creado_en: string; actualizado_en: string; nota: string | null };

export function listarReclamos(db: SQLiteDatabase): Promise<Reclamo[]> {
  return db.getAllAsync<Reclamo>("SELECT id, tema, detalle, estado, creado_en, actualizado_en, nota FROM reclamos ORDER BY CASE estado WHEN 'resuelto' THEN 1 ELSE 0 END, creado_en DESC, id DESC");
}

export async function crearReclamo(db: SQLiteDatabase, r: { tema: string; detalle: string }, ahora = new Date().toISOString()): Promise<number> {
  const x = await db.runAsync("INSERT INTO reclamos (tema, detalle, estado, creado_en, actualizado_en) VALUES (?, ?, 'abierto', ?, ?)", r.tema.trim(), r.detalle.trim(), ahora, ahora);
  return x.lastInsertRowId;
}

export async function cambiarEstadoReclamo(db: SQLiteDatabase, id: number, estado: EstadoReclamo, nota?: string | null, ahora = new Date().toISOString()): Promise<void> {
  await db.runAsync('UPDATE reclamos SET estado = ?, nota = COALESCE(?, nota), actualizado_en = ? WHERE id = ?', estado, nota?.trim() || null, ahora, id);
}

export async function borrarReclamo(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync('DELETE FROM reclamos WHERE id = ?', id);
}
