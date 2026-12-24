import { anularMovimiento, crearAbono, crearFiado, guardarCliente } from '../consultas';
import { buscarMovimientos, PAGINA_HISTORIAL, totalesHistorial } from '../historial';
import { baseEnMemoria } from '../pruebas/memoria';

async function libretaDe(n: number) {
  const db = baseEnMemoria();
  const ana = await guardarCliente(db, { nombre: 'Ana Pérez', telefono: null, direccion: null, limite: null, nota: null });
  const beto = await guardarCliente(db, { nombre: 'Beto Rojas', telefono: null, direccion: null, limite: null, nota: null });
  for (let i = 1; i <= n; i++) await crearFiado(db, { clienteId: i % 2 ? ana : beto, items: [], montoLibre: i, nota: i % 10 ? null : 'pan', usuario: 'rosa' });
  return { db, ana, beto };
}

describe('historial de la tienda', () => {
  it('suma los totales sobre todo el rango aunque haya más de 300 movimientos', async () => {
    const { db, ana } = await libretaDe(400);
    await crearAbono(db, { clienteId: ana, monto: 50, usuario: 'rosa' });
    const t = await totalesHistorial(db);
    expect(t.cantidad).toBe(401);
    // 1 + 2 + … + 400
    expect(t.fiado).toBe(80200);
    expect(t.cobrado).toBe(50);
    // La lista trae solo la primera página.
    expect(await buscarMovimientos(db)).toHaveLength(PAGINA_HISTORIAL);
  }, 60000);

  it('pagina sin repetir ni saltar movimientos', async () => {
    const { db } = await libretaDe(130);
    const vistos: number[] = [];
    for (let desde = 0; desde < 130; desde += PAGINA_HISTORIAL) {
      const pagina = await buscarMovimientos(db, {}, { desde });
      vistos.push(...pagina.map((m) => m.id));
    }
    expect(vistos).toHaveLength(130);
    expect(new Set(vistos).size).toBe(130);
    expect(await buscarMovimientos(db, {}, { limite: null })).toHaveLength(130);
  }, 30000);

  it('ordena en SQL: nuevo, viejo y monto', async () => {
    const { db } = await libretaDe(20);
    const nuevo = await buscarMovimientos(db, {}, { orden: 'nuevo' });
    const viejo = await buscarMovimientos(db, {}, { orden: 'viejo' });
    const monto = await buscarMovimientos(db, {}, { orden: 'monto' });
    expect(nuevo[0].id).toBeGreaterThan(nuevo[1].id);
    expect(viejo[0].id).toBeLessThan(viejo[1].id);
    expect(monto[0].monto).toBe(20);
    expect(monto.every((m, i) => i === 0 || monto[i - 1].monto >= m.monto)).toBe(true);
  });

  it('los filtros valen para la lista y para los totales; los anulados no suman', async () => {
    const { db } = await libretaDe(20);
    const [ultimo] = await buscarMovimientos(db, {}, { limite: 1 });
    await anularMovimiento(db, ultimo.id, 'Error de carga');
    const todos = await totalesHistorial(db);
    expect(todos.cantidad).toBe(20);
    expect(todos.fiado).toBe(210 - ultimo.monto);
    const anulados = await totalesHistorial(db, { tipo: 'anulado' });
    expect(anulados).toEqual({ cantidad: 1, fiado: 0, cobrado: 0 });
    const conPan = await totalesHistorial(db, { texto: 'pan' });
    expect(conPan.cantidad).toBe(2);
    const deBeto = await buscarMovimientos(db, { texto: 'Beto' }, { limite: null });
    expect(deBeto.every((m) => m.cliente === 'Beto Rojas')).toBe(true);
    // El texto se pasa como parámetro: una comilla no rompe la consulta.
    expect((await totalesHistorial(db, { texto: "O'Brien" })).cantidad).toBe(0);
  });
});
