import {
  anularMovimiento,
  borrarCliente,
  confirmarMovimiento,
  crearAbono,
  crearFiado,
  detalleMovimiento,
  guardarCliente,
  historialCliente,
  ordenarParaCobrar,
  resumenCliente,
  resumenClientes,
  resumenPeriodo,
  serieDias,
  totales,
  totalesPorTramo,
} from '../consultas';
import { sembrarDemo } from '../demo';
import { MENSAJES } from '../../lib/cuenta';
import { hoyISO } from '../../lib/format';
import { crearRespaldo, leerRespaldo, MENSAJE_ARCHIVO_INVALIDO, restaurarRespaldo, resumenRespaldo } from '../../lib/respaldo';
import { baseEnMemoria } from '../pruebas/memoria';

const HOY = hoyISO();

describe('tienda de demostración', () => {
  it('tiene clientes con deuda, atrasados, sobre el límite, al día y archivados', async () => {
    const db = baseEnMemoria();
    await sembrarDemo(db, HOY);
    const clientes = await resumenClientes(db, HOY);
    const t = totales(clientes);
    expect(clientes).toHaveLength(12);
    expect(t.clientes).toBe(11);
    expect(t.conDeuda).toBeGreaterThanOrEqual(8);
    expect(t.atrasados).toBeGreaterThan(0);
    expect(t.sobreLimite).toBeGreaterThan(0);
    expect(t.sinConfirmar).toBeGreaterThan(0);
    expect(clientes.filter((c) => c.activo && c.saldo === 0).length).toBeGreaterThanOrEqual(2);
    expect(clientes.some((c) => c.activo && c.saldo > 0 && !c.telefono)).toBe(true);
    // Ningún saldo negativo y los tramos suman el total.
    expect(clientes.every((c) => c.saldo >= 0)).toBe(true);
    const tramos = totalesPorTramo(clientes);
    expect(tramos.reciente + tramos.medio + tramos.viejo).toBeCloseTo(t.teDeben, 2);
    expect(tramos.viejo).toBeGreaterThan(0);
    // Para cobrar: primero la deuda más vieja.
    const cobrar = ordenarParaCobrar(clientes);
    expect(cobrar[0].antig.dias).toBeGreaterThanOrEqual(cobrar[cobrar.length - 1].antig.dias);
    // Sembrar otra vez no duplica.
    await sembrarDemo(db, HOY);
    expect(await resumenClientes(db, HOY)).toHaveLength(12);
  });
});

describe('fiados y abonos en la base (HU-01)', () => {
  it('anota un fiado con productos, rechaza el abono mayor a la deuda y anula con la regla del saldo', async () => {
    const db = baseEnMemoria();
    const id = await guardarCliente(db, { nombre: 'Ana Rojas', telefono: '71234567', limite: 50, direccion: null, nota: null });
    const fiado = await crearFiado(db, { clienteId: id, items: [{ producto_id: null, descripcion: 'Arroz 1 kg', cantidad: 2, precio: 9 }], montoLibre: 4.5, nota: 'Pan', usuario: 'Rosa' });
    const d = await detalleMovimiento(db, fiado);
    expect(d?.mov.monto).toBe(22.5);
    expect(d?.items).toHaveLength(2);
    expect(d?.mov.token).toMatch(/^[A-Z2-9]{6}$/);
    expect((await resumenCliente(db, id))?.saldo).toBe(22.5);
    expect((await resumenCliente(db, id))?.sinConfirmar).toBe(1);

    await expect(crearAbono(db, { clienteId: id, monto: 30, usuario: 'Rosa' })).rejects.toThrow(MENSAJES.abonoMayor);
    const abono = await crearAbono(db, { clienteId: id, monto: 22.5, nota: 'Efectivo', usuario: 'Rosa' });
    expect((await resumenCliente(db, id))?.saldo).toBe(0);
    expect((await detalleMovimiento(db, fiado))?.pendiente).toBe(0);

    // No se puede anular el fiado pagado (el cliente quedaría a favor); sí el abono.
    await expect(anularMovimiento(db, fiado, 'Error')).rejects.toThrow(/Primero anulá los abonos/);
    await anularMovimiento(db, abono, 'Se cargó mal');
    expect((await resumenCliente(db, id))?.saldo).toBe(22.5);
    expect((await historialCliente(db, id)).find((m) => m.id === abono)?.anulado_motivo).toBe('Se cargó mal');

    await confirmarMovimiento(db, fiado, 'firma', '{"ancho":1}');
    expect((await resumenCliente(db, id))?.sinConfirmar).toBe(0);

    const periodo = await resumenPeriodo(db, HOY, HOY);
    expect(periodo).toEqual({ fiado: 22.5, cobrado: 0, fiados: 1, abonos: 0 });
    const serie = await serieDias(db, HOY, 7);
    expect(serie).toHaveLength(7);
    expect(serie[6]).toEqual({ fecha: HOY, fiado: 22.5, cobrado: 0 });

    await borrarCliente(db, id);
    expect(await resumenCliente(db, id)).toBeNull();
    expect(await historialCliente(db, id)).toEqual([]);
  });
});

describe('respaldo (F4-T2)', () => {
  it('lo que se respalda se restaura igual en otra base', async () => {
    const origen = baseEnMemoria();
    await sembrarDemo(origen, HOY);
    const r = await crearRespaldo(origen, 'demo', new Date('2026-12-16T20:00:00Z'));
    const destino = baseEnMemoria();
    await destino.runAsync("INSERT INTO clientes (nombre) VALUES ('Se borra')");
    await restaurarRespaldo(destino, leerRespaldo(JSON.stringify(r)));
    expect(await resumenClientes(destino, HOY)).toEqual(await resumenClientes(origen, HOY));
    expect(resumenRespaldo(r).clientes).toBe(12);
    expect(resumenRespaldo(r).fiados).toBeGreaterThan(20);
  });

  it('rechaza archivos que no son respaldos', () => {
    expect(() => leerRespaldo('hola')).toThrow(MENSAJE_ARCHIVO_INVALIDO);
    expect(() => leerRespaldo('{"formato":"otro","tablas":{}}')).toThrow(MENSAJE_ARCHIVO_INVALIDO);
    expect(() => leerRespaldo('{"formato":"cuentaclara-respaldo","version":1,"tablas":{"clientes":"x"}}')).toThrow(MENSAJE_ARCHIVO_INVALIDO);
    expect(() => leerRespaldo('{"formato":"cuentaclara-respaldo","version":9,"tablas":{}}')).toThrow(/versión más nueva/);
  });
});

