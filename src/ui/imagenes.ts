/**
 * Catálogo central de imágenes. Las pantallas piden las imágenes por nombre desde aquí,
 * así un cambio de archivo se hace en un solo lugar. Organización en assets/images/:
 * marca/ (ícono, splash, PDF), cabeceras/, decor/, ilustraciones/, bienvenida/, vacios/ y categorias/ (catálogo).
 */
import type { ImageSourcePropType } from 'react-native';

import type { Categoria } from './categorias';

export const imagenes = {
  logo: require('../../assets/images/marca/icon.png'),
  marcaPdf: require('../../assets/images/marca/recibo-marca.png'),
  cabeceraLogin: require('../../assets/images/cabeceras/cabecera-login.png'),
  pieLogin: require('../../assets/images/cabeceras/pie-login.png'),
  cabeceraInicio: require('../../assets/images/cabeceras/cabecera-inicio.png'),
  curva: require('../../assets/images/decor/card-curve.png'),
  vacios: {
    clientes: require('../../assets/images/vacios/vacio-clientes.png'),
    movimientos: require('../../assets/images/vacios/vacio-movimientos.png'),
    busqueda: require('../../assets/images/vacios/vacio-busqueda.png'),
    cobros: require('../../assets/images/vacios/vacio-cobros.png'),
    productos: require('../../assets/images/vacios/vacio-productos.png'),
    usuarios: require('../../assets/images/vacios/vacio-usuarios.png'),
    reporte: require('../../assets/images/vacios/vacio-reporte.png'),
    avisos: require('../../assets/images/vacios/vacio-avisos.png'),
    favoritos: require('../../assets/images/vacios/vacio-favoritos.png'),
    ayuda: require('../../assets/images/vacios/vacio-ayuda.png'),
  },
  bienvenida: {
    libreta: require('../../assets/images/bienvenida/bienvenida-libreta.png'),
    confirmar: require('../../assets/images/bienvenida/bienvenida-confirmar.png'),
    cobrar: require('../../assets/images/bienvenida/bienvenida-cobrar.png'),
  },
  ilustraciones: {
    bienvenida: require('../../assets/images/ilustraciones/bienvenida-tienda.png'),
    firma: require('../../assets/images/ilustraciones/confirmacion-firma.png'),
    recordatorio: require('../../assets/images/ilustraciones/recordatorio-mensaje.png'),
    respaldo: require('../../assets/images/ilustraciones/respaldo.png'),
    reporte: require('../../assets/images/ilustraciones/reporte-antiguedad.png'),
  },
} as const;

/** Catálogo de categorías de productos: una ilustración por categoría. */
const CATEGORIAS: Record<Categoria, ImageSourcePropType> = {
  abarrotes: require('../../assets/images/categorias/abarrotes.png'),
  bebidas: require('../../assets/images/categorias/bebidas.png'),
  lacteos: require('../../assets/images/categorias/lacteos.png'),
  panaderia: require('../../assets/images/categorias/panaderia.png'),
  verduras: require('../../assets/images/categorias/verduras.png'),
  embutidos: require('../../assets/images/categorias/embutidos.png'),
  golosinas: require('../../assets/images/categorias/golosinas.png'),
  limpieza: require('../../assets/images/categorias/limpieza.png'),
  higiene: require('../../assets/images/categorias/higiene.png'),
  otros: require('../../assets/images/categorias/otros.png'),
};

export const imagenCategoria = (categoria: string): ImageSourcePropType => CATEGORIAS[categoria as Categoria] ?? CATEGORIAS.otros;

/** Proporciones (ancho ÷ alto) de las cabeceras. */
export const proporciones = { cabeceraLogin: 1536 / 977, cabeceraInicio: 1536 / 685, pieLogin: 1536 / 466 } as const;
