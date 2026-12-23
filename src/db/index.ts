import type { SQLiteDatabase } from 'expo-sqlite';

import { MIGRACIONES, MIGRACIONES_CUENTAS } from './schema';

/** Base de la tienda «principal» (la que ya existía antes de las cuentas con rol). */
export const DB_NAME = 'cuentaclara.db';
/** Base con los usuarios y la sesión recordada. */
export const DB_CUENTAS = 'cuentaclara-cuentas.db';

/** Archivo de datos de cada tienda: cada dueño trabaja con su propia base. */
export function archivoTienda(tienda: string): string {
  const limpio = tienda.replace(/[^a-z0-9-]/gi, '').toLowerCase();
  return !limpio || limpio === 'principal' ? DB_NAME : `cuentaclara-${limpio}.db`;
}

async function migrar(db: SQLiteDatabase, lista: string[]): Promise<void> {
  // WAL puede no estar disponible con el almacenamiento del navegador; el error se ignora.
  await db.execAsync('PRAGMA journal_mode = WAL;').catch(() => undefined);
  await db.execAsync('PRAGMA foreign_keys = ON;');
  const fila = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  const actual = fila?.user_version ?? 0;

  for (let i = actual; i < lista.length; i++) {
    await db.withTransactionAsync(async () => {
      await db.execAsync(lista[i]);
      await db.execAsync(`PRAGMA user_version = ${i + 1}`);
    });
  }
}

/** Crea o actualiza la base de datos de una tienda según el número de versión guardado. */
export function migrarBaseDeDatos(db: SQLiteDatabase): Promise<void> {
  return migrar(db, MIGRACIONES);
}

/** Crea o actualiza la base de cuentas. */
export function migrarCuentas(db: SQLiteDatabase): Promise<void> {
  return migrar(db, MIGRACIONES_CUENTAS);
}
