/** Fechas en texto ISO (AAAA-MM-DD) sin zona horaria: se calculan en UTC para que no se corran de día. */
const DIAS = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const MESES_CORTOS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

function aUTC(iso: string): Date {
  const [a, m, d] = iso.slice(0, 10).split('-').map(Number);
  return new Date(Date.UTC(a, m - 1, d));
}

function aISO(fecha: Date): string {
  return fecha.toISOString().slice(0, 10);
}

export function sumarDias(iso: string, dias: number): string {
  const f = aUTC(iso);
  f.setUTCDate(f.getUTCDate() + dias);
  return aISO(f);
}

/** Días completos de `desde` a `hasta` (negativo si `hasta` es anterior). */
export function diasEntre(desde: string, hasta: string): number {
  return Math.round((aUTC(hasta).getTime() - aUTC(desde).getTime()) / 86400000);
}

/** 2026-12-05 -> 05/12/2026 */
export function fechaCorta(iso: string): string {
  const [a, m, d] = iso.slice(0, 10).split('-');
  return `${d}/${m}/${a}`;
}

/** 2026-12-05 -> «sáb 5 dic» */
export function fechaAmigable(iso: string, hoy?: string): string {
  if (hoy) {
    const dif = diasEntre(iso, hoy);
    if (dif === 0) return 'Hoy';
    if (dif === 1) return 'Ayer';
  }
  const f = aUTC(iso);
  return `${DIAS[f.getUTCDay()]} ${f.getUTCDate()} ${MESES_CORTOS[f.getUTCMonth()]}`;
}

/** «hace 3 días», «hace 2 meses» */
export function hace(dias: number): string {
  if (dias <= 0) return 'hoy';
  if (dias === 1) return 'ayer';
  if (dias < 31) return `hace ${dias} días`;
  const meses = Math.floor(dias / 30);
  return meses === 1 ? 'hace 1 mes' : `hace ${meses} meses`;
}

export function inicioMes(iso: string): string {
  return `${iso.slice(0, 7)}-01`;
}

/** «diciembre de 2026» */
export function nombreMes(iso: string): string {
  const f = aUTC(iso);
  return `${MESES[f.getUTCMonth()]} de ${f.getUTCFullYear()}`;
}

/** Inicial del día de la semana (L, M, M, J, V, S, D). */
export function inicialDia(iso: string): string {
  return ['D', 'L', 'M', 'M', 'J', 'V', 'S'][aUTC(iso).getUTCDay()];
}

export function saludo(hora: number = new Date().getHours()): string {
  if (hora < 12) return 'Buenos días';
  if (hora < 19) return 'Buenas tardes';
  return 'Buenas noches';
}
