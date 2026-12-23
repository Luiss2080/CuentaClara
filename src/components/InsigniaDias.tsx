import { Insignia } from './ui';

/** Insignia con la antigüedad de la deuda más vieja de un cliente (HU-05). */
export function InsigniaDias({ dias, saldo }: { dias: number; saldo?: number }) {
  if (saldo != null && saldo <= 0) return <Insignia texto="Al día" tono="exito" icono="checkmark" />;
  if (dias > 60) return <Insignia texto="+60 días" tono="peligro" />;
  if (dias > 30) return <Insignia texto="+30 días" tono="deuda" />;
  return <Insignia texto="Reciente" tono="marca" />;
}
