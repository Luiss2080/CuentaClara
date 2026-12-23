import { migrar, sentencias } from '../index';
import { baseEnMemoria } from '../pruebas/memoria';
import { MIGRACIONES } from '../schema';

describe('migraciones', () => {
  it('separa cada migración en sentencias', () => {
    expect(sentencias('CREATE TABLE a (x);\nCREATE TABLE b (y);')).toEqual(['CREATE TABLE a (x)', 'CREATE TABLE b (y)']);
  });

  it('se pueden repetir sobre una base ya migrada sin errores (idempotentes)', async () => {
    // baseEnMemoria ya tiene todas las tablas pero user_version = 0: es el peor caso.
    const db = baseEnMemoria();
    await expect(migrar(db, MIGRACIONES)).resolves.toBeUndefined();
    const v = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
    expect(v?.user_version).toBe(MIGRACIONES.length);
  });

  it('dos aperturas a la vez no migran en paralelo', async () => {
    const db = baseEnMemoria();
    await Promise.all([migrar(db, MIGRACIONES), migrar(db, MIGRACIONES), migrar(db, MIGRACIONES)]);
    const columnas = await db.getAllAsync<{ name: string }>('PRAGMA table_info(clientes)');
    expect(columnas.filter((c) => c.name === 'favorito')).toHaveLength(1);
  });

  it('un error real sí se informa', async () => {
    const db = baseEnMemoria();
    await expect(migrar(db, ['CREATE TABLE ok (x)', 'ESTO NO ES SQL'])).rejects.toThrow();
  });
});
