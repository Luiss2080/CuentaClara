import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';

import type { MovimientoFila } from '../db/consultas';
import { estadoConfirmacion } from '../lib/cuenta';
import { fechaAmigable } from '../lib/fechas';
import { formatearMonto } from '../lib/format';
import { colores } from '../theme';
import { espacios, fuentes, neutros } from '../ui/tokens';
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
      style={estilos.fila}
    >
      <View style={[estilos.icono, { backgroundColor: anulado ? neutros.fondoClaro : fiado ? '#FFEDD5' : '#DCFCE7' }]}>
        <Ionicons name={fiado ? 'cart' : 'cash'} size={20} color={anulado ? neutros.gris : fiado ? colores.deuda : colores.exito} />
      </View>
      <View style={estilos.textos}>
        <Text style={[estilos.titulo, anulado && estilos.tachado]} numberOfLines={1}>
          {titulo}
        </Text>
        <Text style={estilos.detalle} numberOfLines={1}>
          {detalle}
        </Text>
      </View>
      <View style={estilos.derecha}>
        <Text style={[estilos.monto, { color: anulado ? neutros.gris : fiado ? colores.deuda : colores.exito }, anulado && estilos.tachado]}>
          {fiado ? '+' : '−'} {formatearMonto(mov.monto)}
        </Text>
        {etiquetaEstado ? (
          <View style={estilos.estado}>
            <Ionicons
              name={anulado ? 'close-circle' : estado === 'pendiente' ? 'time' : 'checkmark-circle'}
              size={12}
              color={anulado ? neutros.gris : estado === 'pendiente' ? colores.aviso : colores.exito}
            />
            <Text style={[estilos.estadoTexto, { color: anulado ? neutros.gris : estado === 'pendiente' ? colores.aviso : colores.exito }]}>{etiquetaEstado}</Text>
          </View>
        ) : null}
      </View>
    </Pulsa>
  );
}

const estilos = StyleSheet.create({
  fila: { flexDirection: 'row', alignItems: 'center', minHeight: 64, paddingVertical: espacios.s, gap: espacios.m },
  icono: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  textos: { flex: 1 },
  titulo: { fontSize: 15, fontFamily: fuentes.extra, color: neutros.tinta },
  detalle: { fontSize: 12.5, color: neutros.gris, marginTop: 1 },
  derecha: { alignItems: 'flex-end', gap: 2 },
  monto: { fontSize: 15, fontFamily: fuentes.extra },
  estado: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  estadoTexto: { fontSize: 11.5, fontFamily: fuentes.negrita },
  tachado: { textDecorationLine: 'line-through' },
});
