import type { AvisoLibreta } from './avisos';

/** Horas posibles para el aviso diario local. */
export const HORAS_AVISO = [8, 13, 19] as const;
export type HoraAviso = (typeof HORAS_AVISO)[number];

/** Texto del aviso diario según lo que hay pendiente en la libreta (sin nombres: se ve en la pantalla bloqueada). */
export function textoAvisoDiario(avisos: Pick<AvisoLibreta, 'tipo'>[]): { titulo: string; cuerpo: string } {
  const viejas = avisos.filter((a) => a.tipo === 'deuda_vieja').length;
  const limite = avisos.filter((a) => a.tipo === 'limite').length;
  const sinConfirmar = avisos.filter((a) => a.tipo === 'sin_confirmar').length;
  const partes: string[] = [];
  if (viejas) partes.push(`${viejas} ${viejas === 1 ? 'deuda vieja' : 'deudas viejas'}`);
  if (limite) partes.push(`${limite} ${limite === 1 ? 'cliente cerca del límite' : 'clientes cerca del límite'}`);
  if (sinConfirmar) partes.push(`${sinConfirmar} ${sinConfirmar === 1 ? 'fiado sin confirmar' : 'fiados sin confirmar'}`);
  if (!partes.length) return { titulo: 'Tu libreta está al día', cuerpo: 'Abre CuentaClara para anotar los fiados y abonos de hoy.' };
  const lista = partes.length > 1 ? `${partes.slice(0, -1).join(', ')} y ${partes[partes.length - 1]}` : partes[0];
  return { titulo: 'Para cobrar hoy', cuerpo: `Tienes ${lista}. Toca para ver los avisos.` };
}

/** Lee la hora guardada; cualquier otro valor vuelve a las 19. */
export function leerHoraAviso(texto: string | undefined): HoraAviso {
  const n = Number(texto);
  return (HORAS_AVISO as readonly number[]).includes(n) ? (n as HoraAviso) : 19;
}
