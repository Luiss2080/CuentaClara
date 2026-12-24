/** Consultas de la tienda: clientes, fiados, abonos, confirmaciones y reportes (reexporta historial y tienda). */
import type { SQLiteDatabase } from 'expo-sqlite';

import { antiguedad, aplicarAbonos, motivoNoAnular, nivelLimite, saldo, totalItems, usoLimite, validarAbono, type Antiguedad, type ItemFiado, type Movimiento } from '../lib/cuenta';
import { diasEntre } from '../lib/fechas';
import { horaActual, hoyISO, redondear } from '../lib/format';
import { generarCodigo } from '../lib/recordatorio';
import { leerAjuste } from './ajustes';
import { COLUMNAS_MOV, type MovimientoFila } from './historial';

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

export * from './historial';
export * from './tienda';
export * from './reportes';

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

// Resúmenes y reportes (periodos, series, totales y tramos) están en ./reportes.

export async function nombreTienda(db: SQLiteDatabase): Promise<string> {
  return (await leerAjuste(db, 'tienda_nombre')) ?? 'Mi tienda';
}

export const diasDesde = (fecha: string | null, hoy: string = hoyISO()) => (fecha ? diasEntre(fecha, hoy) : null);

// Catálogo, plantillas, avisos leídos y reclamos están en ./tienda.
