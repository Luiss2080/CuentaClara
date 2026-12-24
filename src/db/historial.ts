/** Movimientos: historial de un cliente, últimos del inicio e historial de la tienda con filtros, totales y páginas. */
import type { SQLiteDatabase } from 'expo-sqlite';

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

export const COLUMNAS_MOV = `m.id, m.cliente_id, m.tipo, m.monto, m.nota, m.fecha, m.hora, m.anulado, m.anulado_motivo, m.token, m.confirmado_en, m.confirmado_por, m.firma, m.registrado_por,
  (SELECT GROUP_CONCAT(CASE WHEN i.cantidad = 1 THEN i.descripcion ELSE REPLACE(CAST(i.cantidad AS TEXT), '.0', '') || ' × ' || i.descripcion END, ', ') FROM movimiento_items i WHERE i.movimiento_id = m.id) AS detalle`;

export function historialCliente(db: SQLiteDatabase, clienteId: number): Promise<MovimientoFila[]> {
  return db.getAllAsync<MovimientoFila>(`SELECT ${COLUMNAS_MOV} FROM movimientos m WHERE m.cliente_id = ? ORDER BY m.fecha DESC, m.id DESC`, clienteId);
}

export type MovimientoConCliente = MovimientoFila & { cliente: string };

export function ultimosMovimientos(db: SQLiteDatabase, limite = 5): Promise<MovimientoConCliente[]> {
  return db.getAllAsync<MovimientoConCliente>(`SELECT ${COLUMNAS_MOV}, c.nombre AS cliente FROM movimientos m JOIN clientes c ON c.id = m.cliente_id ORDER BY m.fecha DESC, m.id DESC LIMIT ?`, limite);
}

export type OrdenHistorial = 'nuevo' | 'viejo' | 'monto';

export type FiltroHistorial = {
  tipo?: 'fiado' | 'abono' | 'anulado' | 'sin_confirmar' | null;
  desde?: string | null;
  hasta?: string | null;
  /** Busca en el nombre del cliente, la nota y los productos. */
  texto?: string;
};

/** Tamaño de página del historial: la lista se dibuja de a tantos con «Ver más». */
export const PAGINA_HISTORIAL = 60;

const ORDEN_SQL: Record<OrdenHistorial, string> = {
  nuevo: 'm.fecha DESC, m.id DESC',
  viejo: 'm.fecha ASC, m.id ASC',
  monto: 'm.monto DESC, m.fecha DESC, m.id DESC',
};

/** Arma el WHERE del historial con parámetros (nunca se concatena texto del usuario). */
export function filtroSQL(f: FiltroHistorial): { donde: string; params: (string | number)[] } {
  const partes: string[] = [];
  const params: (string | number)[] = [];
  if (f.tipo === 'fiado' || f.tipo === 'abono') {
    partes.push('m.tipo = ? AND m.anulado = 0');
    params.push(f.tipo);
  } else if (f.tipo === 'anulado') partes.push('m.anulado = 1');
  else if (f.tipo === 'sin_confirmar') partes.push("m.tipo = 'fiado' AND m.anulado = 0 AND m.confirmado_en IS NULL");
  if (f.desde) {
    partes.push('m.fecha >= ?');
    params.push(f.desde);
  }
  if (f.hasta) {
    partes.push('m.fecha <= ?');
    params.push(f.hasta);
  }
  const texto = f.texto?.trim();
  if (texto) {
    partes.push("(c.nombre LIKE ? OR COALESCE(m.nota, '') LIKE ? OR EXISTS (SELECT 1 FROM movimiento_items i WHERE i.movimiento_id = m.id AND i.descripcion LIKE ?))");
    const patron = `%${texto}%`;
    params.push(patron, patron, patron);
  }
  return { donde: partes.length ? 'WHERE ' + partes.join(' AND ') : '', params };
}

type Pagina = { orden?: OrdenHistorial; limite?: number | null; desde?: number };

/**
 * Historial de toda la tienda con filtros, en el orden pedido. Con `limite` trae una página
 * (desde la fila `desde`); con `limite: null` trae todo (para exportar a CSV).
 */
export function buscarMovimientos(db: SQLiteDatabase, f: FiltroHistorial = {}, p: Pagina = {}): Promise<MovimientoConCliente[]> {
  const { donde, params } = filtroSQL(f);
  const limite = p.limite === undefined ? PAGINA_HISTORIAL : p.limite;
  const pagina = limite === null ? '' : ' LIMIT ? OFFSET ?';
  const extra = limite === null ? [] : [limite, p.desde ?? 0];
  return db.getAllAsync<MovimientoConCliente>(
    `SELECT ${COLUMNAS_MOV}, c.nombre AS cliente FROM movimientos m JOIN clientes c ON c.id = m.cliente_id ${donde} ORDER BY ${ORDEN_SQL[p.orden ?? 'nuevo']}${pagina}`,
    ...params,
    ...extra,
  );
}

export type TotalesHistorial = { cantidad: number; fiado: number; cobrado: number };

/** Cuántos movimientos cumplen el filtro y cuánto suman (sin anulados), sobre todo el rango, no solo la página. */
export async function totalesHistorial(db: SQLiteDatabase, f: FiltroHistorial = {}): Promise<TotalesHistorial> {
  const { donde, params } = filtroSQL(f);
  const r = await db.getFirstAsync<{ cantidad: number; fiado: number | null; cobrado: number | null }>(
    `SELECT COUNT(*) AS cantidad,
       SUM(CASE WHEN m.tipo = 'fiado' AND m.anulado = 0 THEN m.monto ELSE 0 END) AS fiado,
       SUM(CASE WHEN m.tipo = 'abono' AND m.anulado = 0 THEN m.monto ELSE 0 END) AS cobrado
     FROM movimientos m JOIN clientes c ON c.id = m.cliente_id ${donde}`,
    ...params,
  );
  const dos = (n: number | null | undefined) => Math.round((n ?? 0) * 100) / 100;
  return { cantidad: r?.cantidad ?? 0, fiado: dos(r?.fiado), cobrado: dos(r?.cobrado) };
}
