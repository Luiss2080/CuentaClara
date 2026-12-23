/** Base SQLite en memoria (node:sqlite) con la misma interfaz que expo-sqlite, para probar las consultas en Jest. */
import type { SQLiteDatabase } from 'expo-sqlite';

import { MIGRACIONES } from '../schema';

type Sentencia = { all: (...p: never[]) => unknown[]; get: (...p: never[]) => unknown; run: (...p: never[]) => { lastInsertRowid: number | bigint; changes: number | bigint } };
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { DatabaseSync } = require('node:sqlite') as { DatabaseSync: new (ruta: string) => { exec: (s: string) => void; prepare: (s: string) => Sentencia } };

export function baseEnMemoria(): SQLiteDatabase {
  const sqlite = new DatabaseSync(':memory:');
  sqlite.exec('PRAGMA foreign_keys = ON;');
  for (const m of MIGRACIONES) sqlite.exec(m);
  return {
    execAsync: async (sql: string) => sqlite.exec(sql),
    getAllAsync: async (sql: string, ...a: never[]) => sqlite.prepare(sql).all(...a),
    getFirstAsync: async (sql: string, ...a: never[]) => sqlite.prepare(sql).get(...a) ?? null,
    runAsync: async (sql: string, ...a: never[]) => {
      const r = sqlite.prepare(sql).run(...a);
      return { lastInsertRowId: Number(r.lastInsertRowid), changes: Number(r.changes) };
    },
    withTransactionAsync: async (tarea: () => Promise<void>) => {
      sqlite.exec('BEGIN');
      try {
        await tarea();
        sqlite.exec('COMMIT');
      } catch (e) {
        sqlite.exec('ROLLBACK');
        throw e;
      }
    },
  } as unknown as SQLiteDatabase;
}
