import { StyleSheet, View } from 'react-native';

import { iniciales } from '../../lib/format';
import { fuentes } from '../../ui/tokens';
import { Text } from '../Texto';

/** Colores de fondo para los avatares: siempre el mismo para el mismo nombre. */
const TONOS = [
  ['#E0F2FE', '#0369A1'],
  ['#DBEAFE', '#1D4ED8'],
  ['#CCFBF1', '#0F766E'],
  ['#EDE9FE', '#6D28D9'],
  ['#FCE7F3', '#BE185D'],
  ['#FEF3C7', '#B45309'],
  ['#E0E7FF', '#4338CA'],
] as const;

function tono(nombre: string) {
  let h = 0;
  for (const c of nombre) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return TONOS[h % TONOS.length];
}

/** Círculo con las iniciales del cliente. */
export function Avatar({ nombre, tamano = 44, apagado }: { nombre: string; tamano?: number; apagado?: boolean }) {
  const [fondo, texto] = apagado ? ['#F1F5F9', '#94A3B8'] : tono(nombre);
  return (
    <View style={[estilos.caja, { width: tamano, height: tamano, borderRadius: tamano / 2, backgroundColor: fondo }]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Text style={[estilos.texto, { color: texto, fontSize: Math.round(tamano * 0.38) }]}>{iniciales(nombre)}</Text>
    </View>
  );
}

const estilos = StyleSheet.create({
  caja: { alignItems: 'center', justifyContent: 'center' },
  texto: { fontFamily: fuentes.extra },
});
