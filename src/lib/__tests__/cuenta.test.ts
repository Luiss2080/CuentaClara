import {
  aplicarAbonos,
  antiguedad,
  estadoConfirmacion,
  evaluarLimite,
  MENSAJES,
  motivoNoAnular,
  nivelLimite,
  resumenItems,
  saldo,
  totalItems,
  tramoDe,
  usoLimite,
  validarAbono,
  vistaPreviaAbono,
  type Movimiento,
} from '../cuenta';

const movs: Movimiento[] = [
  { id: 1, tipo: 'fiado', monto: 50, fecha: '2026-09-01' },
  { id: 2, tipo: 'fiado', monto: 30, fecha: '2026-10-25', confirmado_en: '2026-10-25' },
  { id: 3, tipo: 'abono', monto: 20, fecha: '2026-11-01' },
  { id: 4, tipo: 'fiado', monto: 40.5, fecha: '2026-12-10' },
  { id: 5, tipo: 'fiado', monto: 100, fecha: '2026-12-11', anulado: 1 },
];

describe('saldo por cliente (HU-01, RB-05)', () => {
  it('suma fiados, resta abonos y no cuenta los anulados', () => {
    expect(saldo(movs)).toBe(100.5);
    expect(saldo([])).toBe(0);
  });

  it('redondea a centavos', () => {
    expect(
      saldo([
        { id: 1, tipo: 'fiado', monto: 0.1, fecha: '2026-01-01' },
        { id: 2, tipo: 'fiado', monto: 0.2, fecha: '2026-01-01' },
      ]),
    ).toBe(0.3);
  });
});

describe('abonos (RP-01 y RP-05)', () => {
  it('rechaza un abono mayor a la deuda', () => {
    expect(validarAbono(101, 100.5)).toContain(MENSAJES.abonoMayor);
    expect(validarAbono(100.5, 100.5)).toBeNull();
    expect(validarAbono(0, 50)).toBe('Escribí un monto mayor a cero.');
    expect(validarAbono(10, 0)).toBe('Este cliente no tiene deuda.');
  });

  it('cancela primero el fiado más antiguo', () => {
    const r = aplicarAbonos(movs);
    expect(r.map((f) => [f.id, f.pendiente])).toEqual([
      [1, 30],
      [2, 30],
      [4, 40.5],
    ]);
  });

  it('con el mismo día respeta el orden de carga', () => {
    const r = aplicarAbonos([
      { id: 9, tipo: 'fiado', monto: 10, fecha: '2026-12-01' },
      { id: 8, tipo: 'fiado', monto: 10, fecha: '2026-12-01' },
      { id: 10, tipo: 'abono', monto: 10, fecha: '2026-12-02' },
    ]);
    expect(r.find((f) => f.id === 8)?.pagado).toBe(true);
    expect(r.find((f) => f.id === 9)?.pagado).toBe(false);
  });

  it('muestra qué fiados cancela un abono nuevo', () => {
    expect(vistaPreviaAbono(movs, 45)).toEqual([
      { id: 1, fecha: '2026-09-01', cubre: 30, completo: true },
      { id: 2, fecha: '2026-10-25', cubre: 15, completo: false },
    ]);
  });
});

describe('límite de crédito (HU-02, RP-02)', () => {
  it('sin límite definido no se avisa', () => {
    expect(evaluarLimite(500, 100, null)).toEqual({ avisar: false, nuevoSaldo: 600, exceso: 0, uso: null });
    expect(usoLimite(10, 0)).toBeNull();
  });

  it('avisa cuando el fiado supera el límite', () => {
    expect(evaluarLimite(80, 30, 100)).toEqual({ avisar: true, nuevoSaldo: 110, exceso: 10, uso: 1.1 });
    expect(evaluarLimite(70, 30, 100).avisar).toBe(false);
  });

  it('clasifica el uso del límite', () => {
    expect(nivelLimite(null)).toBe('sin');
    expect(nivelLimite(0.5)).toBe('bien');
    expect(nivelLimite(0.85)).toBe('cerca');
    expect(nivelLimite(1.2)).toBe('excedido');
  });
});

describe('confirmación (HU-03, RP-03)', () => {
  it('un fiado sin confirmar queda pendiente pero cuenta en el saldo', () => {
    expect(estadoConfirmacion(movs[0])).toBe('pendiente');
    expect(estadoConfirmacion(movs[1])).toBe('confirmado');
    expect(estadoConfirmacion(movs[2])).toBe('no_aplica');
    expect(estadoConfirmacion(movs[4])).toBe('anulado');
    expect(saldo(movs.filter((m) => m.id !== 2))).toBe(70.5);
  });
});

describe('antigüedad de la deuda (HU-05)', () => {
  it('agrupa lo pendiente en 0-30, 31-60 y más de 60 días después de aplicar los abonos', () => {
    const r = antiguedad(movs, '2026-12-20');
    expect(r).toEqual({ reciente: 40.5, medio: 30, viejo: 30, total: 100.5, masViejo: '2026-09-01', dias: 110 });
  });

  it('los límites de cada tramo', () => {
    expect(tramoDe(0)).toBe('reciente');
    expect(tramoDe(30)).toBe('reciente');
    expect(tramoDe(31)).toBe('medio');
    expect(tramoDe(60)).toBe('medio');
    expect(tramoDe(61)).toBe('viejo');
  });

  it('sin deuda no hay antigüedad', () => {
    expect(
      antiguedad(
        [
          { id: 1, tipo: 'fiado', monto: 10, fecha: '2026-01-01' },
          { id: 2, tipo: 'abono', monto: 10, fecha: '2026-01-02' },
        ],
        '2026-12-01',
      ).total,
    ).toBe(0);
  });
});

describe('anular', () => {
  it('no deja anular un fiado ya pagado si el cliente quedaría a favor', () => {
    const pagado: Movimiento[] = [
      { id: 1, tipo: 'fiado', monto: 20, fecha: '2026-12-01' },
      { id: 2, tipo: 'abono', monto: 20, fecha: '2026-12-02' },
    ];
    expect(motivoNoAnular(pagado, 1)).toMatch(/Primero anulá los abonos/);
    expect(motivoNoAnular(pagado, 2)).toBeNull();
    expect(motivoNoAnular(movs, 5)).toBe('Ya está anulado.');
  });
});

describe('productos del fiado', () => {
  const items = [
    { descripcion: 'Arroz 1 kg', cantidad: 2, precio: 9.5 },
    { descripcion: 'Pan', cantidad: 6, precio: 0.5 },
    { descripcion: 'Leche', cantidad: 1, precio: 6 },
    { descripcion: 'Huevo', cantidad: 12, precio: 1 },
  ];
  it('suma el total y arma el resumen', () => {
    expect(totalItems(items)).toBe(40);
    expect(resumenItems(items)).toBe('2 × Arroz 1 kg, 6 × Pan, Leche y 1 más');
  });
});
