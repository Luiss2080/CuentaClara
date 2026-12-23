/** Avisos de la libreta (notificaciones dentro de la app): se calculan con los datos, sin servidor. */
import type { ClienteResumen } from '../db/consultas';
import { formatearMonto } from './format';
import { hace } from './fechas';

export type TipoAviso = 'deuda_vieja' | 'limite' | 'sin_confirmar';

export type AvisoLibreta = {
  /** Cambia si cambia la situación: así un aviso leído vuelve si el problema empeora. */
  clave: string;
  tipo: TipoAviso;
  titulo: string;
  detalle: string;
  clienteId: number;
  cliente: string;
  /** Más alto = más urgente (para ordenar). */
  peso: number;
};

export type OpcionesAvisos = { diasDeudaVieja: number; avisarLimite: boolean; avisarSinConfirmar: boolean };

export function generarAvisos(clientes: ClienteResumen[], o: OpcionesAvisos): AvisoLibreta[] {
  const avisos: AvisoLibreta[] = [];
  for (const c of clientes) {
    if (!c.activo || c.saldo <= 0) continue;
    if (c.antig.masViejo && c.antig.dias >= o.diasDeudaVieja) {
      avisos.push({
        clave: `vieja:${c.id}:${c.antig.masViejo}`,
        tipo: 'deuda_vieja',
        titulo: `${c.nombre} debe desde ${hace(c.antig.dias)}`,
        detalle: `Debe ${formatearMonto(c.saldo)}. Mándale un recordatorio por WhatsApp.`,
        clienteId: c.id,
        cliente: c.nombre,
        peso: 300 + c.antig.dias,
      });
    }
    if (o.avisarLimite && (c.nivel === 'excedido' || c.nivel === 'cerca') && c.limite) {
      const excedido = c.nivel === 'excedido';
      avisos.push({
        clave: `limite:${c.id}:${c.nivel}`,
        tipo: 'limite',
        titulo: excedido ? `${c.nombre} pasó su límite` : `${c.nombre} está cerca de su límite`,
        detalle: `Debe ${formatearMonto(c.saldo)} de ${formatearMonto(c.limite)} (${Math.round((c.uso ?? 0) * 100)} %).`,
        clienteId: c.id,
        cliente: c.nombre,
        peso: excedido ? 250 : 150,
      });
    }
    if (o.avisarSinConfirmar && c.sinConfirmar > 0) {
      avisos.push({
        clave: `sinconf:${c.id}:${c.sinConfirmar}`,
        tipo: 'sin_confirmar',
        titulo: c.sinConfirmar === 1 ? `${c.nombre} tiene 1 fiado sin confirmar` : `${c.nombre} tiene ${c.sinConfirmar} fiados sin confirmar`,
        detalle: 'Pídele que lo confirme con su firma o por WhatsApp.',
        clienteId: c.id,
        cliente: c.nombre,
        peso: 100 + c.sinConfirmar,
      });
    }
  }
  return avisos.sort((a, b) => b.peso - a.peso);
}
