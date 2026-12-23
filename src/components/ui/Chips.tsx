import { Ionicons } from '@expo/vector-icons';
import { ScrollView, StyleSheet, View } from 'react-native';

import { colores } from '../../theme';
import { espacios, fuentes, neutros, radios } from '../../ui/tokens';
import { Text } from '../Texto';
import { Pulsa } from './Pulsa';

export type OpcionChip<T> = {
  valor: T;
  texto: string;
  icono?: keyof typeof Ionicons.glyphMap;
  contador?: number;
};

type Props<T> = {
  opciones: OpcionChip<T>[];
  /** Opción elegida; null si ninguna. */
  valor: T | null;
  onCambiar: (valor: T) => void;
  /** Texto para lectores de pantalla, por ejemplo «Filtrar clientes». */
  etiqueta?: string;
  /** En una sola fila que se desliza de costado (muchas opciones, por ejemplo categorías). */
  deslizable?: boolean;
};

/** Fila de chips en píldora que pasa a la línea siguiente si no caben (filtros, opciones). */
export function Chips<T extends string | number>({ opciones, valor, onCambiar, etiqueta, deslizable }: Props<T>) {
  const chips = opciones.map((o) => {
    const activo = o.valor === valor;
    return (
      <Pulsa
        key={String(o.valor)}
        accessibilityRole="radio"
        accessibilityState={{ selected: activo }}
        accessibilityLabel={o.texto}
        onPress={() => onCambiar(o.valor)}
        style={[estilos.chip, activo && estilos.activo]}
      >
        {o.icono ? <Ionicons name={o.icono} size={16} color={activo ? colores.blanco : colores.secundario} /> : null}
        <Text style={[estilos.texto, activo && estilos.textoActivo]}>{o.texto}</Text>
        {o.contador != null ? (
          <View style={[estilos.contador, activo && estilos.contadorActivo]}>
            <Text style={[estilos.contadorTexto, activo && { color: colores.secundario }]}>{o.contador}</Text>
          </View>
        ) : null}
      </Pulsa>
    );
  });
  if (deslizable) {
    return (
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={estilos.deslizable} accessibilityRole="radiogroup" accessibilityLabel={etiqueta}>
        {chips}
      </ScrollView>
    );
  }
  return (
    <View style={estilos.fila} accessibilityRole="radiogroup" accessibilityLabel={etiqueta}>
      {chips}
    </View>
  );
}

const estilos = StyleSheet.create({
  fila: { flexDirection: 'row', flexWrap: 'wrap', gap: espacios.s },
  deslizable: {
    flexDirection: 'row',
    gap: espacios.s,
    paddingRight: espacios.s,
  },
  chip: {
    minHeight: 40,
    paddingHorizontal: 14,
    borderRadius: radios.pildora,
    backgroundColor: neutros.blanco,
    borderWidth: 1.5,
    borderColor: neutros.linea,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  activo: {
    backgroundColor: colores.secundario,
    borderColor: colores.secundario,
  },
  texto: { fontSize: 14, fontFamily: fuentes.negrita, color: neutros.tinta },
  textoActivo: { color: colores.blanco },
  contador: {
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    paddingHorizontal: 6,
    backgroundColor: colores.suave,
    alignItems: 'center',
    justifyContent: 'center',
  },
  contadorActivo: { backgroundColor: colores.blanco },
  contadorTexto: {
    fontSize: 12,
    fontFamily: fuentes.extra,
    color: colores.secundario,
  },
});
