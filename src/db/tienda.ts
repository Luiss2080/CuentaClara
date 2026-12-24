/** Consultas de la tienda que no son la cuenta: catálogo, plantillas de mensajes, avisos leídos y reclamos. */
import type { SQLiteDatabase } from 'expo-sqlite';

import { CATALOGO_SUGERIDO } from '../lib/demo';
import { PLANTILLAS_INICIALES, type ClavePlantilla } from '../lib/recordatorio';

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
