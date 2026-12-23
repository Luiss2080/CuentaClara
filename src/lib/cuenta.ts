/**
 * Reglas de la cuenta de cada cliente (sin base de datos, con pruebas):
 * saldo (RB-05), abonos que cancelan primero el fiado más antiguo (RP-05), abono mayor a la deuda (RP-01),
 * límite de crédito (RP-02), confirmación pendiente (RP-03) y antigüedad de la deuda (HU-05).
 */
import { diasEntre } from './fechas';
import { formatearMonto, redondear } from './format';

export type TipoMovimiento = 'fiado' | 'abono';

export type Movimiento = {
  id: number;
  tipo: TipoMovimiento | string;
  monto: number;
  fecha: string;
  anulado?: number | null;
  confirmado_en?: string | null;
};

export const MENSAJES = {
  abonoMayor: 'Un abono mayor a la deuda se rechaza.',
  sinLimite: 'Sin límite definido no se avisa.',
  pendiente: 'Sin confirmar el fiado sigue contando, marcado como pendiente.',
  sinTelefono: 'Sin teléfono el botón explica qué falta.',
  masAntiguo: 'Los abonos cancelan primero el fiado más antiguo.',
} as const;

const vigentes = (movs: Movimiento[]) => movs.filter((m) => !m.anulado);

/** Orden cronológico estable: por fecha y, el mismo día, por orden de carga. */
const cronologico = (a: Movimiento, b: Movimiento) => (a.fecha < b.fecha ? -1 : a.fecha > b.fecha ? 1 : a.id - b.id);

export function totalFiado(movs: Movimiento[]): number {
  return redondear(
    vigentes(movs)
      .filter((m) => m.tipo === 'fiado')
      .reduce((s, m) => s + m.monto, 0),
  );
}

export function totalAbonado(movs: Movimiento[]): number {
  return redondear(
    vigentes(movs)
      .filter((m) => m.tipo === 'abono')
      .reduce((s, m) => s + m.monto, 0),
  );
}

/** Saldo = fiados − abonos, sin los anulados (RB-05: se calcula, no se escribe a mano). */
export function saldo(movs: Movimiento[]): number {
  return redondear(totalFiado(movs) - totalAbonado(movs));
}

export type FiadoPendiente = { id: number; fecha: string; monto: number; pendiente: number; pagado: boolean; confirmado: boolean };

/**
 * RP-05: reparte el total abonado sobre los fiados del más antiguo al más nuevo.
 * Devuelve cada fiado con lo que todavía falta pagar.
 */
export function aplicarAbonos(movs: Movimiento[], abonoExtra = 0): FiadoPendiente[] {
  let disponible = totalAbonado(movs) + abonoExtra;
  return vigentes(movs)
    .filter((m) => m.tipo === 'fiado')
    .sort(cronologico)
    .map((m) => {
      const cubre = Math.min(disponible, m.monto);
      disponible = redondear(disponible - cubre);
      const pendiente = redondear(m.monto - cubre);
      return { id: m.id, fecha: m.fecha, monto: m.monto, pendiente, pagado: pendiente <= 0, confirmado: !!m.confirmado_en };
    });
}

/** Qué fiados cancela (total o parcialmente) un abono nuevo, para mostrarlo antes de guardar. */
export function vistaPreviaAbono(movs: Movimiento[], monto: number): { id: number; fecha: string; cubre: number; completo: boolean }[] {
  const antes = aplicarAbonos(movs);
  const despues = aplicarAbonos(movs, monto);
  return antes.map((f, i) => ({ id: f.id, fecha: f.fecha, cubre: redondear(f.pendiente - despues[i].pendiente), completo: f.pendiente > 0 && despues[i].pagado })).filter((f) => f.cubre > 0);
}

/** RP-01: el abono tiene que ser mayor a cero y no puede superar la deuda. Devuelve el error o null. */
export function validarAbono(monto: number, deuda: number): string | null {
  if (!Number.isFinite(monto) || monto <= 0) return 'Escribe un monto mayor a cero.';
  if (deuda <= 0) return 'Este cliente no tiene deuda.';
  if (redondear(monto) > redondear(deuda)) return `${MENSAJES.abonoMayor} Debe ${formatearMonto(deuda)}.`;
  return null;
}

/** Cuánto del límite usa el saldo (0,5 = 50 %). null si no tiene límite. */
export function usoLimite(saldoActual: number, limite: number | null | undefined): number | null {
  if (limite == null || limite <= 0) return null;
  return Math.max(0, saldoActual) / limite;
}

export type EvaluacionLimite = { avisar: boolean; nuevoSaldo: number; exceso: number; uso: number | null };

/**
 * RP-02 / HU-02: un fiado que deja el saldo por encima del límite pide confirmación.
 * Sin límite definido no se avisa.
 */
export function evaluarLimite(saldoActual: number, monto: number, limite: number | null | undefined): EvaluacionLimite {
  const nuevoSaldo = redondear(saldoActual + monto);
  const uso = usoLimite(nuevoSaldo, limite);
  if (uso == null) return { avisar: false, nuevoSaldo, exceso: 0, uso: null };
  const exceso = redondear(nuevoSaldo - (limite as number));
  return { avisar: exceso > 0, nuevoSaldo, exceso: Math.max(0, exceso), uso };
}

/** Tono de la barra de uso del límite. */
export function nivelLimite(uso: number | null): 'sin' | 'bien' | 'cerca' | 'excedido' {
  if (uso == null) return 'sin';
  if (uso > 1) return 'excedido';
  if (uso >= 0.8) return 'cerca';
  return 'bien';
}

/** RP-03: estado de un fiado. Un fiado sin confirmar suma igual al saldo. */
export function estadoConfirmacion(m: Pick<Movimiento, 'tipo' | 'confirmado_en' | 'anulado'>): 'anulado' | 'confirmado' | 'pendiente' | 'no_aplica' {
  if (m.anulado) return 'anulado';
  if (m.tipo !== 'fiado') return 'no_aplica';
  return m.confirmado_en ? 'confirmado' : 'pendiente';
}

export type Tramo = 'reciente' | 'medio' | 'viejo';

export const TRAMOS: { clave: Tramo; texto: string; desde: number; hasta: number | null }[] = [
  { clave: 'reciente', texto: '0 a 30 días', desde: 0, hasta: 30 },
  { clave: 'medio', texto: '31 a 60 días', desde: 31, hasta: 60 },
  { clave: 'viejo', texto: 'Más de 60 días', desde: 61, hasta: null },
];

export function tramoDe(dias: number): Tramo {
  if (dias <= 30) return 'reciente';
  if (dias <= 60) return 'medio';
  return 'viejo';
}

export type Antiguedad = Record<Tramo, number> & { total: number; masViejo: string | null; dias: number };

/** HU-05: lo que se debe agrupado por antigüedad del fiado (después de aplicar los abonos, RP-05). */
export function antiguedad(movs: Movimiento[], hoy: string): Antiguedad {
  const r: Antiguedad = { reciente: 0, medio: 0, viejo: 0, total: 0, masViejo: null, dias: 0 };
  for (const f of aplicarAbonos(movs)) {
    if (f.pendiente <= 0) continue;
    const dias = Math.max(0, diasEntre(f.fecha, hoy));
    r[tramoDe(dias)] = redondear(r[tramoDe(dias)] + f.pendiente);
    r.total = redondear(r.total + f.pendiente);
    if (!r.masViejo || f.fecha < r.masViejo) {
      r.masViejo = f.fecha;
      r.dias = dias;
    }
  }
  return r;
}

/**
 * Anular un movimiento no puede dejar el saldo en negativo (el cliente quedaría «a favor»
 * por un error de carga). Devuelve el motivo si no se puede, o null.
 */
export function motivoNoAnular(movs: Movimiento[], id: number): string | null {
  const m = movs.find((x) => x.id === id);
  if (!m) return 'No se encontró el movimiento.';
  if (m.anulado) return 'Ya está anulado.';
  const resto = movs.map((x) => (x.id === id ? { ...x, anulado: 1 } : x));
  if (saldo(resto) < 0) return 'Primero anulá los abonos que pagaron este fiado: si no, el cliente quedaría con saldo a favor.';
  return null;
}

export type ItemFiado = { descripcion: string; cantidad: number; precio: number };

export function totalItems(items: ItemFiado[]): number {
  return redondear(items.reduce((s, i) => s + i.cantidad * i.precio, 0));
}

/** «2 × Arroz 1 kg, Pan (6), …» para la nota y los mensajes. */
export function resumenItems(items: ItemFiado[], maximo = 3): string {
  const partes = items.map((i) => (i.cantidad === 1 ? i.descripcion : `${String(i.cantidad).replace('.', ',')} × ${i.descripcion}`));
  if (partes.length <= maximo) return partes.join(', ');
  return `${partes.slice(0, maximo).join(', ')} y ${partes.length - maximo} más`;
}
