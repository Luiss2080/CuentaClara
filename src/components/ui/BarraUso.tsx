import { View } from 'react-native';

import { nivelLimite } from '../../lib/cuenta';
import { formatearMonto } from '../../lib/format';
import { colores } from '../../theme';
import { Text } from '../Texto';
import { usePaleta, type Paleta } from '../../ui/paleta';

const colorNivel = (pal: Paleta) => ({ sin: pal.linea, bien: colores.primario, cerca: pal.aviso, excedido: pal.peligro }) as const;

type Props = {
  saldo: number;
  limite: number | null;
  /** Muestra el texto «Bs X de Bs Y» debajo. */
  conTexto?: boolean;
  alto?: number;
};

/** HU-02: barra del uso del límite de crédito. Sin límite no se dibuja (RP-02). */
export function BarraUso({ saldo, limite, conTexto, alto = 8 }: Props) {
  const pal = usePaleta();
  if (limite == null || limite <= 0) {
    return conTexto ? <Text className="text-[12.5px] text-gris">Sin límite de crédito</Text> : null;
  }
  const uso = Math.max(0, saldo) / limite;
  const nivel = nivelLimite(uso);
  const porcentaje = Math.round(uso * 100);
  return (
    <View className="gap-[6px]" accessible accessibilityLabel={`Usa ${porcentaje} % del límite de ${formatearMonto(limite)}`}>
      <View className="bg-fondo overflow-hidden" style={{ height: alto, borderRadius: alto / 2 }}>
        <View className="h-full" style={{ width: `${Math.min(100, porcentaje)}%`, backgroundColor: colorNivel(pal)[nivel], borderRadius: alto / 2 }} />
      </View>
      {conTexto ? (
        <View className="flex-row justify-between">
          <Text className="text-[12.5px] text-gris">
            {formatearMonto(Math.max(0, saldo))} de {formatearMonto(limite)}
          </Text>
          <Text className="text-[12.5px] font-extra" style={{ color: nivel === 'bien' ? pal.acento : colorNivel(pal)[nivel] }}>
            {nivel === 'excedido' ? `Excedido ${porcentaje - 100} %` : `${porcentaje} %`}
          </Text>
        </View>
      ) : null}
    </View>
  );
}
