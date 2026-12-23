import type { Ionicons } from '@expo/vector-icons';

/** Categorías del catálogo (la imagen de cada una se toma de src/ui/imagenes.ts). */
export const CATEGORIAS = [
  { valor: 'abarrotes', texto: 'Abarrotes', icono: 'basket' },
  { valor: 'bebidas', texto: 'Bebidas', icono: 'wine' },
  { valor: 'lacteos', texto: 'Lácteos', icono: 'water' },
  { valor: 'panaderia', texto: 'Panadería', icono: 'cafe' },
  { valor: 'verduras', texto: 'Frutas y verduras', icono: 'nutrition' },
  { valor: 'embutidos', texto: 'Huevos y embutidos', icono: 'egg' },
  { valor: 'golosinas', texto: 'Golosinas', icono: 'ice-cream' },
  { valor: 'limpieza', texto: 'Limpieza', icono: 'sparkles' },
  { valor: 'higiene', texto: 'Higiene', icono: 'medkit' },
  { valor: 'otros', texto: 'Otros', icono: 'bag-handle' },
] as const satisfies readonly { valor: string; texto: string; icono: keyof typeof Ionicons.glyphMap }[];

export type Categoria = (typeof CATEGORIAS)[number]['valor'];

export const nombreCategoria = (valor: string) => CATEGORIAS.find((c) => c.valor === valor)?.texto ?? 'Otros';
export const esCategoria = (valor: string): valor is Categoria => CATEGORIAS.some((c) => c.valor === valor);
