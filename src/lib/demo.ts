/** Cuentas y datos de demostración (ficticios, sin marcas reales). */
import type { Ionicons } from '@expo/vector-icons';

import { trazosATexto, type Trazo } from './firma';
import type { Rol } from './roles';

export type CuentaDemoDatos = {
  usuario: string;
  clave: string;
  nombre: string;
  rol: Rol;
  tienda: string;
  /** Texto corto del chip de acceso rápido. */
  etiqueta: string;
  detalle: string;
  icono: keyof typeof Ionicons.glyphMap;
};

export const CLAVE_DEMO = 'tienda123';

export const CUENTAS_DEMO: CuentaDemoDatos[] = [
  { usuario: 'rosa', clave: CLAVE_DEMO, nombre: 'Rosa Mamani', rol: 'dueno', tienda: 'demo', etiqueta: 'Rosa', detalle: 'Dueña', icono: 'storefront' },
  { usuario: 'jhonny', clave: CLAVE_DEMO, nombre: 'Jhonny Flores', rol: 'ayudante', tienda: 'demo', etiqueta: 'Jhonny', detalle: 'Ayudante', icono: 'person' },
  { usuario: 'carla', clave: CLAVE_DEMO, nombre: 'Carla Vaca', rol: 'dueno', tienda: 'vacia', etiqueta: 'Carla', detalle: 'Tienda vacía', icono: 'sparkles' },
];

/** Nombre de cada tienda de demostración. */
export const TIENDAS_DEMO: Record<string, string> = { demo: 'Tienda Doña Rosa', vacia: 'Minimarket La Esquina' };

export type ProductoDemo = { nombre: string; categoria: string; precio: number };

/** Catálogo sugerido: también se ofrece a una tienda nueva para empezar rápido. */
export const CATALOGO_SUGERIDO: ProductoDemo[] = [
  { nombre: 'Arroz 1 kg', categoria: 'abarrotes', precio: 9 },
  { nombre: 'Azúcar 1 kg', categoria: 'abarrotes', precio: 7.5 },
  { nombre: 'Fideo 400 g', categoria: 'abarrotes', precio: 6 },
  { nombre: 'Aceite 900 ml', categoria: 'abarrotes', precio: 18 },
  { nombre: 'Harina 1 kg', categoria: 'abarrotes', precio: 6.5 },
  { nombre: 'Gaseosa 2 L', categoria: 'bebidas', precio: 13 },
  { nombre: 'Agua 2 L', categoria: 'bebidas', precio: 6 },
  { nombre: 'Jugo en caja 1 L', categoria: 'bebidas', precio: 9 },
  { nombre: 'Leche en bolsa', categoria: 'lacteos', precio: 7 },
  { nombre: 'Yogur 1 L', categoria: 'lacteos', precio: 14 },
  { nombre: 'Queso ½ kg', categoria: 'lacteos', precio: 22 },
  { nombre: 'Pan (unidad)', categoria: 'panaderia', precio: 0.5 },
  { nombre: 'Cuñapé', categoria: 'panaderia', precio: 1.5 },
  { nombre: 'Pan dulce', categoria: 'panaderia', precio: 1 },
  { nombre: 'Tomate 1 kg', categoria: 'verduras', precio: 10 },
  { nombre: 'Cebolla 1 kg', categoria: 'verduras', precio: 6 },
  { nombre: 'Papa 1 kg', categoria: 'verduras', precio: 5 },
  { nombre: 'Plátano (mano)', categoria: 'verduras', precio: 7 },
  { nombre: 'Huevo (unidad)', categoria: 'embutidos', precio: 1 },
  { nombre: 'Mortadela ¼ kg', categoria: 'embutidos', precio: 9 },
  { nombre: 'Salchicha (paquete)', categoria: 'embutidos', precio: 12 },
  { nombre: 'Caramelos (bolsita)', categoria: 'golosinas', precio: 2 },
  { nombre: 'Galletas', categoria: 'golosinas', precio: 3.5 },
  { nombre: 'Chupetín', categoria: 'golosinas', precio: 1 },
  { nombre: 'Lavandina 1 L', categoria: 'limpieza', precio: 8 },
  { nombre: 'Detergente 1 kg', categoria: 'limpieza', precio: 16 },
  { nombre: 'Esponja', categoria: 'limpieza', precio: 3 },
  { nombre: 'Jabón de tocador', categoria: 'higiene', precio: 5 },
  { nombre: 'Pasta dental', categoria: 'higiene', precio: 12 },
  { nombre: 'Papel higiénico (4)', categoria: 'higiene', precio: 10 },
  { nombre: 'Velas (paquete)', categoria: 'otros', precio: 4 },
  { nombre: 'Bolsa de carbón', categoria: 'otros', precio: 15 },
];

export type ClienteDemo = {
  nombre: string;
  telefono: string | null;
  limite: number | null;
  direccion: string | null;
  nota?: string;
  activo?: boolean;
  /** Días atrás de cada fiado. */
  fiados: number[];
  /** Abonos: [días atrás, fracción de lo que debía ese día]. */
  abonos: [number, number][];
  /** Los fiados de los últimos N días quedan sin confirmar. */
  pendientesDesde?: number;
  recordadoHace?: number;
};

export const CLIENTES_DEMO: ClienteDemo[] = [
  {
    nombre: 'María Fernanda Rojas',
    telefono: '71234501',
    limite: 300,
    direccion: 'Calle Los Tajibos 12, casa verde',
    fiados: [52, 44, 30, 21, 12, 5, 1],
    abonos: [
      [40, 0.4],
      [18, 0.3],
    ],
    pendientesDesde: 5,
    recordadoHace: 9,
  },
  {
    nombre: 'Juan Carlos Quispe',
    telefono: '71234502',
    limite: 200,
    direccion: 'Av. Principal esquina 4',
    nota: 'Paga los sábados',
    fiados: [38, 26, 15, 9, 3],
    abonos: [[20, 0.25]],
    pendientesDesde: 9,
  },
  {
    nombre: 'Elena Vargas',
    telefono: '71234503',
    limite: null,
    direccion: 'Pasaje Las Flores 8',
    fiados: [96, 88, 75, 70, 64, 33],
    abonos: [
      [80, 0.3],
      [60, 0.2],
    ],
    pendientesDesde: 0,
    recordadoHace: 32,
  },
  { nombre: 'Pedro Gutiérrez', telefono: null, limite: 150, direccion: 'Frente a la cancha', nota: 'Pedirle su celular', fiados: [27, 19, 6], abonos: [[14, 0.5]], pendientesDesde: 6 },
  {
    nombre: 'Lucía Flores',
    telefono: '71234505',
    limite: 250,
    direccion: 'Calle 5 de Mayo 41',
    fiados: [45, 31, 22, 10],
    abonos: [
      [35, 1],
      [8, 1],
    ],
  },
  {
    nombre: 'Roberto Choque',
    telefono: '71234506',
    limite: 400,
    direccion: 'Barrio Lindo, manzana 3',
    fiados: [58, 47, 36, 24, 13, 4],
    abonos: [
      [42, 0.5],
      [20, 0.35],
    ],
    pendientesDesde: 4,
  },
  { nombre: 'Ana Paola Suárez', telefono: '71234507', limite: 60, direccion: null, fiados: [11, 2], abonos: [], pendientesDesde: 2 },
  { nombre: 'Wilfredo Mamani', telefono: '71234508', limite: null, direccion: 'Calle Sucre 230', fiados: [55, 49, 41], abonos: [[45, 0.2]], pendientesDesde: 0 },
  {
    nombre: 'Carmen Aguilera',
    telefono: '71234509',
    limite: 300,
    direccion: 'Condominio El Sol, bloque B',
    fiados: [29, 16, 7],
    abonos: [
      [25, 1],
      [5, 1],
    ],
  },
  { nombre: 'Felipe Torrez', telefono: '71234510', limite: 500, direccion: 'Av. Grigotá 1550', fiados: [17, 8, 0], abonos: [[6, 0.3]], pendientesDesde: 0 },
  { nombre: 'Silvia Rocha', telefono: '71234511', limite: 100, direccion: 'Calle Junín 77', fiados: [3, 0], abonos: [], pendientesDesde: 3 },
  { nombre: 'Nelson Arteaga', telefono: '71234512', limite: 200, direccion: null, activo: false, nota: 'Se mudó de barrio', fiados: [80, 70], abonos: [[60, 1]] },
];

/** Generador pseudoaleatorio con semilla: los datos de demostración salen siempre iguales. */
export function aleatorio(semilla: number): () => number {
  let s = semilla >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

/** Firma garabateada distinta para cada semilla (fiados confirmados en el mostrador). */
export function firmaDemo(semilla: number): string {
  const r = aleatorio(semilla);
  const trazos: Trazo[] = [];
  let x = 30;
  for (let t = 0; t < 2; t++) {
    const trazo: Trazo = [];
    const largo = 18 + Math.floor(r() * 10);
    for (let i = 0; i < largo; i++) {
      x += 4 + r() * 6;
      trazo.push({ x, y: 75 + Math.sin(i * (0.7 + r() * 0.5)) * (18 + r() * 14) });
    }
    trazos.push(trazo);
    x += 10;
  }
  return trazosATexto(trazos, 320, 150);
}
