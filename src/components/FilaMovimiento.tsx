import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';

import type { MovimientoFila } from '../db/consultas';
import { estadoConfirmacion } from '../lib/cuenta';
import { fechaAmigable } from '../lib/fechas';
import { formatearMonto } from '../lib/format';
import { colores } from '../theme';
import { neutros } from '../ui/tokens';
import { Text } from './Texto';
import { Pulsa } from './ui';

type Props = {
  mov: MovimientoFila;
  /** Nombre del cliente (en listas de varios clientes). */
  cliente?: string;
  hoy: string;
  onPress?: () => void;
};

/** Fila de un fiado o abono: ícono, qué llevó o cómo pagó, fecha, monto y estado de confirmación (RP-03). */
export function FilaMovimiento({ mov, cliente, hoy, onPress }: Props) {
  const fiado = mov.tipo === 'fiado';
  const estado = estadoConfirmacion(mov);
  const anulado = estado === 'anulado';
  const titulo = cliente ?? (fiado ? 'Fiado' : 'Abono');
  const detalle = [fiado ? mov.detalle || mov.nota || 'Sin detalle' : mov.nota || 'Abono a la cuenta', `${fechaAmigable(mov.fecha, hoy)}${mov.hora ? ` · ${mov.hora}` : ''}`].join(' · ');
  const etiquetaEstado = anulado ? 'Anulado' : estado === 'pendiente' ? 'Sin confirmar' : estado === 'confirmado' ? 'Confirmado' : null;

  return (
    <Pulsa
      onPress={onPress}
      disabled={!onPress}
      accessibilityLabel={`${titulo}, ${fiado ? 'fiado' : 'abono'} de ${formatearMonto(mov.monto)}, ${detalle}${etiquetaEstado ? `, ${etiquetaEstado}` : ''}`}
      className="flex-row items-center min-h-[64px] py-s gap-m"
    >
      <View className="w-[44px] h-[44px] rounded-[14px] items-center justify-center" style={{ backgroundColor: anulado ? neutros.fondoClaro : fiado ? '#FFEDD5' : '#DCFCE7' }}>
        <Ionicons name={fiado ? 'cart' : 'cash'} size={20} color={anulado ? neutros.gris : fiado ? colores.deuda : colores.exito} />
      </View>
      <View className="flex-1">
        <Text className={`text-[15px] font-extra text-tinta ${anulado ? 'line-through' : ''}`} numberOfLines={1}>
          {titulo}
        </Text>
        <Text className="text-[12.5px] text-gris mt-[1px]" numberOfLines={1}>
          {detalle}
        </Text>
      </View>
      <View className="items-end gap-[2px]">
        <Text className={`text-[15px] font-extra ${anulado ? 'line-through' : ''}`} style={{ color: anulado ? neutros.gris : fiado ? colores.deuda : colores.exito }}>
          {fiado ? '+' : '−'} {formatearMonto(mov.monto)}
        </Text>
        {etiquetaEstado ? (
          <View className="flex-row items-center gap-[3px]">
            <Ionicons
              name={anulado ? 'close-circle' : estado === 'pendiente' ? 'time' : 'checkmark-circle'}
              size={12}
              color={anulado ? neutros.gris : estado === 'pendiente' ? colores.aviso : colores.exito}
            />
            <Text className="text-[11.5px] font-negrita" style={{ color: anulado ? neutros.gris : estado === 'pendiente' ? colores.aviso : colores.exito }}>
              {etiquetaEstado}
            </Text>
          </View>
        ) : null}
      </View>
    </Pulsa>
  );
}
