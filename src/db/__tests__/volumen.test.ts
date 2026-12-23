import { crearFiado, guardarCliente, listarReclamos, crearReclamo, resumenClientes, totales, vaciarLibreta } from '../consultas';
import { baseEnMemoria } from '../pruebas/memoria';

describe('libreta grande (1.000 clientes)', () => {
  it('arma el resumen de todos los clientes rápido', async () => {
    const db = baseEnMemoria();
    for (let i = 1; i <= 1000; i++) {
      const id = await guardarCliente(db, { nombre: `Cliente ${i}`, telefono: null, direccion: null, limite: i % 3 ? 100 : null, nota: null });
      if (i % 2) await crearFiado(db, { clienteId: id, items: [], montoLibre: 10 + (i % 50), usuario: 'rosa' });
    }
    const inicio = Date.now();
    const lista = await resumenClientes(db);
    const ms = Date.now() - inicio;
    expect(lista).toHaveLength(1000);
    expect(lista.filter((c) => c.saldo > 0)).toHaveLength(500);
    expect(totales(lista).conDeuda).toBe(500);
    expect(ms).toBeLessThan(3000);
  }, 60000);
});

describe('vaciar la libreta', () => {
  it('borra clientes, movimientos y reclamos', async () => {
    const db = baseEnMemoria();
    const id = await guardarCliente(db, { nombre: 'Ana', telefono: null, direccion: null, limite: null, nota: null });
    await crearFiado(db, { clienteId: id, items: [], montoLibre: 20, usuario: 'rosa' });
    await crearReclamo(db, { tema: 'Prueba', detalle: 'Detalle' });
    await vaciarLibreta(db);
    expect(await resumenClientes(db)).toHaveLength(0);
    expect(await listarReclamos(db)).toHaveLength(0);
    const r = await db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM movimientos');
    expect(r?.n).toBe(0);
  });
});
