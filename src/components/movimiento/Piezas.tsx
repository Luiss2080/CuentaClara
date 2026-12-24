/** Piezas del detalle de un movimiento: resumen con estado y lista de lo que llevó. */
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { View } from 'react-native';

import type { detalleMovimiento } from '../../db/consultas';
import { MENSAJES, type estadoConfirmacion } from '../../lib/cuenta';
import { formatearMonto } from '../../lib/format';
import { usePaleta } from '../../ui/paleta';
import { espacios } from '../../ui/tokens';
import { Text } from '../Texto';
import { Hoja, Insignia, Separador, TituloSeccion } from '../ui';

export type Detalle = NonNullable<Awaited<ReturnType<typeof detalleMovimiento>>>;
type Estado = ReturnType<typeof estadoConfirmacion>;

/** Hoja principal: a quién, cuánto, insignias de confirmación y de pago, y el motivo si se anuló. */
export function ResumenMovimiento({ d, cliente, estado }: { d: Detalle; cliente: NonNullable<Detalle['cliente']>; estado: Estado }) {
  const pal = usePaleta();
  const { mov } = d;
  const fiado = mov.tipo === 'fiado';
  return (
    <Hoja relleno={espacios.xl} curva className="gap-m">
      <View className="flex-row items-center gap-m">
        <View className="w-[52px] h-[52px] rounded-[16px] items-center justify-center" style={{ backgroundColor: estado === 'anulado' ? pal.fondo : fiado ? pal.deudaSuave : pal.exitoSuave }}>
          <Ionicons name={fiado ? 'cart' : 'cash'} size={26} color={estado === 'anulado' ? pal.gris : fiado ? pal.deuda : pal.exito} />
        </View>
        <View className="flex-1">
          <Text className="text-[13.5px] text-gris">{fiado ? 'Fiado a' : 'Abono de'}</Text>
          <Text className="text-[18px] font-extra text-acento" onPress={() => router.push(`/cliente/${cliente.id}`)} accessibilityRole="link">
            {cliente.nombre}
          </Text>
        </View>
      </View>
      <Text className={`text-[40px] font-extra tracking-[-1px] ${estado === 'anulado' ? 'line-through text-gris' : 'text-tinta'}`}>{formatearMonto(mov.monto)}</Text>
      <View className="flex-row flex-wrap gap-[6px]">
        {estado === 'anulado' ? <Insignia texto="Anulado" tono="neutro" icono="close-circle" /> : null}
        {estado === 'confirmado' ? <Insignia texto={`Confirmado ${mov.confirmado_por === 'firma' ? 'con firma' : 'por mensaje'}`} tono="exito" icono="checkmark-circle" /> : null}
        {estado === 'pendiente' ? <Insignia texto="Sin confirmar" tono="aviso" icono="time" /> : null}
        {fiado && estado !== 'anulado' ? <Insignia texto={d.pendiente > 0 ? `Falta pagar ${formatearMonto(d.pendiente)}` : 'Pagado'} tono={d.pendiente > 0 ? 'deuda' : 'exito'} /> : null}
      </View>
      {estado === 'pendiente' ? <Text className="text-[13px] text-gris leading-[18px]">{MENSAJES.pendiente}</Text> : null}
      {estado === 'anulado' && mov.anulado_motivo ? <Text className="text-[13px] text-gris leading-[18px]">Motivo: {mov.anulado_motivo}</Text> : null}
    </Hoja>
  );
}

/** Hoja «Lo que llevó» con cantidad, producto y subtotal. */
export function ProductosMovimiento({ items }: { items: Detalle['items'] }) {
  return (
    <Hoja relleno={espacios.l}>
      <TituloSeccion titulo="Lo que llevó" subtitulo={`${items.length} ${items.length === 1 ? 'producto' : 'productos'}`} />
      {items.map((i, n) => (
        <View key={i.id}>
          {n > 0 ? <Separador /> : null}
          <View className="flex-row items-center gap-m py-s">
            <View className="min-w-[34px] h-[34px] rounded-[10px] bg-marca-suave items-center justify-center px-[4px]">
              <Text className="text-[13.5px] font-extra text-acento">{String(i.cantidad).replace('.', ',')}</Text>
            </View>
            <Text className="flex-1 text-[14.5px] font-negrita text-tinta" numberOfLines={2}>
              {i.descripcion}
            </Text>
            <Text className="text-[14.5px] font-extra text-tinta">{formatearMonto(i.cantidad * i.precio)}</Text>
          </View>
        </View>
      ))}
    </Hoja>
  );
}
