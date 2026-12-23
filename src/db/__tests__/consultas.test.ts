import { generarAvisos } from '../../lib/avisos';
import {
  anularMovimiento,
  avisosLeidos,
  borrarReclamo,
  buscarMovimientos,
  cambiarEstadoReclamo,
  cambiarFavorito,
  crearReclamo,
  listarReclamos,
  marcarAvisoNoLeido,
  marcarAvisosLeidos,
  serieMeses,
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

describe('funciones nuevas: favoritos, historial con filtros, meses, avisos y reclamos', () => {
  it('marca y desmarca favoritos', async () => {
    const db = baseEnMemoria();
    const id = await guardarCliente(db, { nombre: 'Ana', telefono: null, limite: null, direccion: null, nota: null });
    await cambiarFavorito(db, id, true);
    expect((await resumenCliente(db, id, HOY))?.favorito).toBe(1);
    await cambiarFavorito(db, id, false);
    expect((await resumenCliente(db, id, HOY))?.favorito).toBe(0);
  });

  it('filtra el historial por tipo, texto y fechas', async () => {
    const db = baseEnMemoria();
    await sembrarDemo(db, HOY);
    const todos = await buscarMovimientos(db);
    const abonos = await buscarMovimientos(db, { tipo: 'abono' });
    expect(abonos.length).toBeGreaterThan(0);
    expect(abonos.every((m) => m.tipo === 'abono' && !m.anulado)).toBe(true);
    const nombre = todos[0].cliente;
    expect((await buscarMovimientos(db, { texto: nombre.slice(0, 4) })).every((m) => m.cliente.toLowerCase().includes(nombre.slice(0, 4).toLowerCase()) || m.nota || m.detalle)).toBe(true);
    const deHoy = await buscarMovimientos(db, { desde: HOY, hasta: HOY });
    expect(deHoy.every((m) => m.fecha === HOY)).toBe(true);
    const sinConf = await buscarMovimientos(db, { tipo: 'sin_confirmar' });
    expect(sinConf.every((m) => m.tipo === 'fiado' && !m.confirmado_en)).toBe(true);
  });

  it('suma fiado y cobrado por mes', async () => {
    const db = baseEnMemoria();
    await sembrarDemo(db, HOY);
    const meses = await serieMeses(db, HOY, 6);
    expect(meses).toHaveLength(6);
    expect(meses[5].mes).toBe(`${HOY.slice(0, 7)}-01`);
    const periodo = await resumenPeriodo(db, meses[0].mes, HOY);
    expect(meses.reduce((s, m) => s + m.fiado, 0)).toBeCloseTo(periodo.fiado, 2);
  });

  it('genera avisos y recuerda los leídos', async () => {
    const db = baseEnMemoria();
    await sembrarDemo(db, HOY);
    const avisos = generarAvisos(await resumenClientes(db, HOY), { diasDeudaVieja: 30, avisarLimite: true, avisarSinConfirmar: false });
    expect(avisos.some((a) => a.tipo === 'deuda_vieja')).toBe(true);
    expect(avisos.some((a) => a.tipo === 'limite')).toBe(true);
    expect(avisos.some((a) => a.tipo === 'sin_confirmar')).toBe(false);
    await marcarAvisosLeidos(db, [avisos[0].clave]);
    expect((await avisosLeidos(db)).has(avisos[0].clave)).toBe(true);
    await marcarAvisoNoLeido(db, avisos[0].clave);
    expect((await avisosLeidos(db)).size).toBe(0);
  });

  it('guarda reclamos y sigue su estado', async () => {
    const db = baseEnMemoria();
    const id = await crearReclamo(db, { tema: 'Error', detalle: 'No abre el PDF' });
    await cambiarEstadoReclamo(db, id, 'en_revision', 'Lo estoy viendo');
    let [r] = await listarReclamos(db);
    expect(r.estado).toBe('en_revision');
    expect(r.nota).toBe('Lo estoy viendo');
    await cambiarEstadoReclamo(db, id, 'resuelto');
    [r] = await listarReclamos(db);
    expect(r.estado).toBe('resuelto');
    expect(r.nota).toBe('Lo estoy viendo');
    await borrarReclamo(db, id);
    expect(await listarReclamos(db)).toHaveLength(0);
  });
});
