/** Inicio: «Hoy en la tienda» y el gráfico de los últimos 7 días. */
import { router } from 'expo-router';
import { View } from 'react-native';

import type { Dia, Periodo, Totales } from '../../db/consultas';
import { inicialDia } from '../../lib/fechas';
import { formatearMonto, montoCorto } from '../../lib/format';
import { colores } from '../../theme';
import { usePaleta } from '../../ui/paleta';
import { espacios } from '../../ui/tokens';
import { Text } from '../Texto';
import { Aparece, BarrasDobles, Hoja, IconoMarca, Leyenda, TituloSeccion } from '../ui';
import { Estadistica } from './Piezas';

type Props = { hoy: string; periodo: Periodo; totales: Totales; semana: Dia[]; oculto: boolean; dueno: boolean; esTablet: boolean };

export function HoySemana({ hoy, periodo, totales, semana, oculto, dueno, esTablet }: Props) {
  const pal = usePaleta();
  const monto = (n: number) => (oculto ? '•••' : formatearMonto(n));
  return (
    <View className={esTablet ? 'flex-row items-start gap-l' : 'gap-l'}>
      <Aparece indice={3} className={`gap-m ${esTablet ? 'flex-1' : ''}`}>
        <View className="flex-row items-center gap-m">
          <IconoMarca icono="today" tamano={46} />
          <View className="flex-1">
            <Text className="font-extra text-[20px] text-tinta">Hoy en la tienda</Text>
            <Text className="text-[13.5px] text-gris">Lo que se fió y lo que se cobró</Text>
          </View>
        </View>
        <Hoja relleno={espacios.l} curva>
          <View className="flex-row gap-m">
            <Estadistica icono="cart" valor={monto(periodo.fiado)} etiqueta={`fiado · ${periodo.fiados}`} />
            <Estadistica icono="cash" valor={monto(periodo.cobrado)} etiqueta={`cobrado · ${periodo.abonos}`} oscuro />
          </View>
          <View className="my-m h-px bg-linea" />
          <View className="flex-row gap-m">
            <Estadistica icono="time" valor={String(totales.sinConfirmar)} etiqueta="sin confirmar" oscuro />
            <Estadistica icono="speedometer" valor={String(totales.sobreLimite)} etiqueta="sobre el límite" />
          </View>
        </Hoja>
      </Aparece>

      <Aparece indice={4} className={esTablet ? 'flex-1' : undefined}>
        <Hoja relleno={espacios.l} className="gap-m">
          <TituloSeccion titulo="Últimos 7 días" subtitulo="Fiado y cobrado por día" accion={dueno ? 'Estadísticas' : undefined} onAccion={() => router.push('/estadisticas')} />
          <BarrasDobles
            alto={96}
            datos={semana.map((d) => ({ etiqueta: inicialDia(d.fecha), a: d.fiado, b: d.cobrado, resaltada: d.fecha === hoy }))}
            describir={(d) => `${d.etiqueta}: fiado ${formatearMonto(d.a)}, cobrado ${formatearMonto(d.b)}`}
          />
          <View className="flex-row justify-center gap-l">
            <Leyenda color={pal.deuda} texto={`Fiado ${oculto ? '•••' : montoCorto(semana.reduce((s, d) => s + d.fiado, 0))}`} />
            <Leyenda color={colores.primario} texto={`Cobrado ${oculto ? '•••' : montoCorto(semana.reduce((s, d) => s + d.cobrado, 0))}`} />
          </View>
        </Hoja>
      </Aparece>
    </View>
  );
}
