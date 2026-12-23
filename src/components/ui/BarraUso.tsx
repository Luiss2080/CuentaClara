import { StyleSheet, View } from 'react-native';

import { nivelLimite } from '../../lib/cuenta';
import { formatearMonto } from '../../lib/format';
import { colores } from '../../theme';
import { fuentes, neutros } from '../../ui/tokens';
import { Text } from '../Texto';

const COLOR = { sin: neutros.linea, bien: colores.primario, cerca: colores.aviso, excedido: colores.peligro } as const;

type Props = {
  saldo: number;
  limite: number | null;
  /** Muestra el texto «Bs X de Bs Y» debajo. */
  conTexto?: boolean;
  alto?: number;
};

/** HU-02: barra del uso del límite de crédito. Sin límite no se dibuja (RP-02). */
export function BarraUso({ saldo, limite, conTexto, alto = 8 }: Props) {
  if (limite == null || limite <= 0) {
    return conTexto ? <Text style={estilos.texto}>Sin límite de crédito</Text> : null;
  }
  const uso = Math.max(0, saldo) / limite;
  const nivel = nivelLimite(uso);
  const porcentaje = Math.round(uso * 100);
  return (
    <View style={{ gap: 6 }} accessible accessibilityLabel={`Usa ${porcentaje} % del límite de ${formatearMonto(limite)}`}>
      <View style={[estilos.pista, { height: alto, borderRadius: alto / 2 }]}>
        <View style={[estilos.relleno, { width: `${Math.min(100, porcentaje)}%`, backgroundColor: COLOR[nivel], borderRadius: alto / 2 }]} />
      </View>
      {conTexto ? (
        <View style={estilos.fila}>
          <Text style={estilos.texto}>
            {formatearMonto(Math.max(0, saldo))} de {formatearMonto(limite)}
          </Text>
          <Text style={[estilos.porcentaje, { color: nivel === 'bien' ? colores.secundario : COLOR[nivel] }]}>{nivel === 'excedido' ? `Excedido ${porcentaje - 100} %` : `${porcentaje} %`}</Text>
        </View>
      ) : null}
    </View>
  );
}

const estilos = StyleSheet.create({
  pista: { backgroundColor: neutros.fondoClaro, overflow: 'hidden' },
  relleno: { height: '100%' },
  fila: { flexDirection: 'row', justifyContent: 'space-between' },
  texto: { fontSize: 12.5, color: neutros.gris },
  porcentaje: { fontSize: 12.5, fontFamily: fuentes.extra },
});
