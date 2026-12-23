/**
 * Tokens de diseño de CuentaClara con las medidas de CrucePass: radios 24 / 18 / 999,
 * sombra suave 0 4 16 al 7 % y degradados de marca (azul cielo profundo → celeste).
 */
import { colores } from '../theme';

export const radios = { tarjeta: 24, boton: 18, campo: 16, icono: 14, pildora: 999 } as const;

export const espacios = { xs: 4, s: 8, m: 12, l: 16, xl: 20, xxl: 24 } as const;

/** Sombra de las hojas y tarjetas. */
export const sombra = {
  shadowColor: '#0F172A',
  shadowOpacity: 0.07,
  shadowRadius: 16,
  shadowOffset: { width: 0, height: 4 },
  elevation: 3,
} as const;

export const neutros = {
  fondoClaro: '#F1F5F9',
  tinta: colores.texto,
  gris: colores.textoSuave,
  linea: colores.borde,
  blanco: '#FFFFFF',
} as const;

/** Degradados (de arriba a la izquierda a abajo a la derecha). */
export const degradados = {
  icono: [colores.primario, colores.secundario] as const,
  boton: [colores.secundario, '#0284C7', colores.primario] as const,
  oscuro: ['#0C4A6E', colores.oscuro] as const,
  deuda: ['#FB923C', colores.deuda] as const,
  exito: ['#4ADE80', colores.exito] as const,
  /** Velo de la cabecera: deja ver la foto arriba y oscurece abajo para leer el texto blanco. */
  velo: ['rgba(3,105,161,0.55)', 'rgba(8,47,73,0.6)'] as const,
};

/** Familias de Nunito por peso. */
export const fuentes = {
  normal: 'Nunito_400Regular',
  media: 'Nunito_600SemiBold',
  negrita: 'Nunito_700Bold',
  extra: 'Nunito_800ExtraBold',
} as const;
