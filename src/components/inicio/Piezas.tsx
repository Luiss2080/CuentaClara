/** Piezas del Inicio: accesos rápidos, favoritos y datos chicos del resumen. */
import { Ionicons } from '@expo/vector-icons';
import { router, type Href } from 'expo-router';
import { Image, ScrollView, View } from 'react-native';

import type { ClienteResumen } from '../../db/consultas';
import { formatearMonto, montoCorto } from '../../lib/format';
import { imagenes } from '../../ui/imagenes';
import { usePaleta } from '../../ui/paleta';
import { espacios } from '../../ui/tokens';
import { Text } from '../Texto';
import { AccesoRapido, Aparece, Avatar, Hoja, IconoMarca, Pulsa } from '../ui';

type Acceso = { icono: keyof typeof Ionicons.glyphMap; titulo: string; detalle: string; ruta: Href; soloDueno?: boolean };

/** Los mismos accesos en celular (deslizables) y en tablet (en fila). */
const ACCESOS: Acceso[] = [
  { icono: 'cart', titulo: 'Fiar', detalle: 'anotar lo que lleva', ruta: '/fiado' },
  { icono: 'cash', titulo: 'Abonar', detalle: 'registrar un pago', ruta: '/abono' },
  { icono: 'receipt', titulo: 'Historial', detalle: 'con filtros', ruta: '/historial' },
  { icono: 'logo-whatsapp', titulo: 'Recordar', detalle: 'a los que deben', ruta: '/cobrar' },
  { icono: 'stats-chart', titulo: 'Estadísticas', detalle: 'gráficos del mes', ruta: '/estadisticas', soloDueno: true },
  { icono: 'bar-chart', titulo: 'Reporte', detalle: 'antigüedad', ruta: '/reportes', soloDueno: true },
];

export function AccesosInicio({ dueno, esTablet }: { dueno: boolean; esTablet: boolean }) {
  const lista = ACCESOS.filter((a) => dueno || !a.soloDueno);
  if (esTablet) {
    return (
      <View className="flex-row gap-m">
        {lista.map((a) => (
          <View key={a.titulo} className="flex-1">
            <AccesoRapido icono={a.icono} titulo={a.titulo} detalle={a.detalle} onPress={() => router.push(a.ruta)} />
          </View>
        ))}
      </View>
    );
  }
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} className="-mx-l" contentContainerClassName="gap-m px-l py-xs">
      {lista.map((a) => (
        <View key={a.titulo} className="w-[118px]">
          <AccesoRapido icono={a.icono} titulo={a.titulo} detalle={a.detalle} onPress={() => router.push(a.ruta)} />
        </View>
      ))}
    </ScrollView>
  );
}

/** Fila de clientes favoritos (o la explicación de cómo marcarlos). */
export function FavoritosInicio({ favoritos, oculto }: { favoritos: ClienteResumen[]; oculto: boolean }) {
  if (favoritos.length === 0) {
    return (
      <Hoja relleno={espacios.l}>
        <View className="flex-row items-center gap-m">
          <Image source={imagenes.vacios.favoritos} style={{ width: 64, height: 64 }} resizeMode="contain" accessibilityIgnoresInvertColors />
          <Text className="flex-1 text-[13.5px] leading-[19px] text-gris">Marca con la estrella a los que vienen seguido, desde su ficha, y aparecen aquí para fiarles con un toque.</Text>
        </View>
      </Hoja>
    );
  }
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} className="-mx-l" contentContainerClassName="gap-m px-l py-xs">
      {favoritos.map((c, i) => (
        <Aparece key={c.id} indice={i}>
          <Pulsa
            onPress={() => router.push(`/cliente/${c.id}`)}
            accessibilityLabel={`${c.nombre}, ${c.saldo > 0 ? `debe ${formatearMonto(c.saldo)}` : 'al día'}`}
            className="w-[104px] items-center gap-xs rounded-tarjeta bg-superficie px-s py-m shadow-tarjeta"
          >
            <Avatar nombre={c.nombre} tamano={48} />
            <Text className="text-center font-extra text-[13.5px] text-tinta" numberOfLines={1}>
              {c.nombre.split(' ')[0]}
            </Text>
            <Text className={`text-[12px] font-negrita ${c.saldo > 0 ? 'text-deuda dark:text-deuda-claro' : 'text-exito dark:text-exito-claro'}`} numberOfLines={1}>
              {oculto ? '•••' : c.saldo > 0 ? montoCorto(c.saldo) : 'Al día'}
            </Text>
          </Pulsa>
        </Aparece>
      ))}
    </ScrollView>
  );
}

export function DatoChip({ icono, etiqueta, valor, alerta }: { icono: keyof typeof Ionicons.glyphMap; etiqueta: string; valor: string; alerta?: boolean }) {
  const pal = usePaleta();
  return (
    <View className="flex-1 flex-row items-center gap-s rounded-pildora bg-fondo px-[14px] py-[10px]" accessible accessibilityLabel={`${etiqueta}: ${valor}`}>
      <Ionicons name={icono} size={20} color={alerta ? pal.deuda : pal.acento} />
      <View className="shrink">
        <Text className="text-[12px] text-gris" numberOfLines={1}>
          {etiqueta}
        </Text>
        <Text className="font-extra text-[14.5px] text-tinta" numberOfLines={1}>
          {valor}
        </Text>
      </View>
    </View>
  );
}

export function Estadistica({ icono, valor, etiqueta, oscuro }: { icono: keyof typeof Ionicons.glyphMap; valor: string; etiqueta: string; oscuro?: boolean }) {
  return (
    <View className="flex-1 flex-row items-center gap-m" accessible accessibilityLabel={`${valor} ${etiqueta}`}>
      <IconoMarca icono={icono} tamano={44} variante={oscuro ? 'oscuro' : 'marca'} />
      <View className="shrink">
        <Text className="font-extra text-[18px] text-tinta" numberOfLines={1} adjustsFontSizeToFit>
          {valor}
        </Text>
        <Text className="text-[13px] text-gris" numberOfLines={1}>
          {etiqueta}
        </Text>
      </View>
    </View>
  );
}
