/** Piezas de «Anotar fiado»: catálogo de productos, líneas del carrito y mensajes de error. */
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useMemo } from 'react';
import { Image, Pressable, View } from 'react-native';

import type { Producto } from '../../db/consultas';
import type { ItemFiado } from '../../lib/cuenta';
import { formatearMonto } from '../../lib/format';
import { CATEGORIAS } from '../../ui/categorias';
import { imagenCategoria } from '../../ui/imagenes';
import { usePaleta } from '../../ui/paleta';
import { espacios } from '../../ui/tokens';
import { Text } from '../Texto';
import { Buscador, Chips, Hoja, Pulsa, TituloSeccion, type OpcionChip } from '../ui';

export type Linea = ItemFiado & { producto_id: number; categoria: string };

/** Minúsculas y sin tildes, para buscar. */
export const normalizar = (t: string) =>
  t
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

type PropsCatalogo = {
  productos: Producto[];
  carrito: Linea[];
  categoria: string;
  onCategoria: (c: string) => void;
  buscar: string;
  onBuscar: (t: string) => void;
  onAgregar: (p: Producto) => void;
  puedeCatalogo: boolean;
};

/** Hoja «¿Qué lleva?»: buscador, categorías y la grilla de productos con su cantidad en el carrito. */
export function CatalogoFiado({ productos, carrito, categoria, onCategoria, buscar, onBuscar, onAgregar, puedeCatalogo }: PropsCatalogo) {
  const filtrados = useMemo(() => {
    const q = normalizar(buscar.trim());
    return productos.filter((p) => (categoria === 'todas' || p.categoria === categoria) && (!q || normalizar(p.nombre).includes(q)));
  }, [productos, categoria, buscar]);

  const categorias: OpcionChip<string>[] = [
    { valor: 'todas', texto: 'Todas' },
    ...CATEGORIAS.filter((c) => productos.some((p) => p.categoria === c.valor)).map((c) => ({ valor: c.valor as string, texto: c.texto })),
  ];

  return (
    <Hoja relleno={espacios.l} className="gap-m">
      <TituloSeccion titulo="¿Qué lleva?" subtitulo="Toca un producto para sumarlo" accion={puedeCatalogo ? 'Catálogo' : undefined} onAccion={() => router.push('/productos')} />
      {productos.length === 0 ? (
        <Text className="text-gris text-[13px]">
          Tu catálogo está vacío. Escribe el monto abajo
          {puedeCatalogo ? ' o carga productos desde «Catálogo»' : ''}.
        </Text>
      ) : (
        <>
          <Buscador valor={buscar} onCambiar={onBuscar} placeholder="Buscar producto" />
          <Chips opciones={categorias} valor={categoria} onCambiar={onCategoria} etiqueta="Filtrar por categoría" deslizable />
          <View className="flex-row flex-wrap gap-s">
            {filtrados.map((p) => {
              const enCarrito = carrito.find((l) => l.producto_id === p.id)?.cantidad;
              return (
                <Pulsa
                  key={p.id}
                  onPress={() => onAgregar(p)}
                  accessibilityLabel={`Agregar ${p.nombre}, ${formatearMonto(p.precio)}`}
                  className={`min-h-[132px] w-[31.5%] items-center gap-[2px] rounded-boton border-[1.5px] p-s md:w-[18.5%] ${enCarrito ? 'border-marca bg-marca-suave' : 'border-transparent bg-fondo'}`}
                >
                  <Image source={imagenCategoria(p.categoria)} style={{ width: 52, height: 52 }} accessibilityIgnoresInvertColors />
                  <Text className="text-[12.5px] font-negrita text-tinta text-center min-h-[32px]" numberOfLines={2}>
                    {p.nombre}
                  </Text>
                  <Text className="text-[13px] font-extra text-acento">{formatearMonto(p.precio)}</Text>
                  {enCarrito ? (
                    <View className="absolute top-[6px] right-[6px] min-w-[22px] h-[22px] rounded-[11px] bg-marca-secundario items-center justify-center px-[5px]">
                      <Text className="text-white text-[12px] font-extra">{enCarrito}</Text>
                    </View>
                  ) : null}
                </Pulsa>
              );
            })}
          </View>
          {filtrados.length === 0 ? <Text className="text-gris text-[13px]">No hay productos con ese nombre.</Text> : null}
        </>
      )}
    </Hoja>
  );
}

/** Una línea del carrito con menos / cantidad / más. */
export function LineaCarrito({ linea: l, onCambiar }: { linea: Linea; onCambiar: (delta: number) => void }) {
  return (
    <View className="flex-row items-center gap-m py-s">
      <Image source={imagenCategoria(l.categoria)} style={{ width: 40, height: 40 }} accessibilityIgnoresInvertColors />
      <View className="flex-1">
        <Text className="text-[14.5px] font-extra text-tinta" numberOfLines={1}>
          {l.descripcion}
        </Text>
        <Text className="text-gris text-[13px]">
          {formatearMonto(l.precio)} c/u · {formatearMonto(l.precio * l.cantidad)}
        </Text>
      </View>
      <View className="flex-row items-center gap-s">
        <BotonCantidad
          icono={l.cantidad === 1 ? 'trash-outline' : 'remove'}
          etiqueta={l.cantidad === 1 ? `Quitar ${l.descripcion}` : `Uno menos de ${l.descripcion}`}
          onPress={() => onCambiar(-1)}
        />
        <Text className="min-w-[22px] text-center text-[15px] font-extra text-tinta">{l.cantidad}</Text>
        <BotonCantidad icono="add" etiqueta={`Uno más de ${l.descripcion}`} onPress={() => onCambiar(1)} />
      </View>
    </View>
  );
}

function BotonCantidad({ icono, etiqueta, onPress }: { icono: keyof typeof Ionicons.glyphMap; etiqueta: string; onPress: () => void }) {
  const pal = usePaleta();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={etiqueta} onPress={onPress} hitSlop={6} className="h-9 w-9 items-center justify-center rounded-pildora bg-marca-suave active:opacity-70">
      <Ionicons name={icono} size={18} color={pal.acento} />
    </Pressable>
  );
}

export function TextoError({ texto }: { texto: string }) {
  const pal = usePaleta();
  return (
    <View className="flex-row items-center gap-[4px] ml-[4px]" accessibilityLiveRegion="polite">
      <Ionicons name="alert-circle" size={14} color={pal.peligro} />
      <Text className="text-peligro dark:text-peligro-claro text-[12.5px] font-negrita">{texto}</Text>
    </View>
  );
}
