import { estiloEscalado, medidasDeClase, TAMANO_BASE } from '../escala';
import { leerTextos } from '../preferencias';
import { ESCALA_TEXTO, esquemaDe } from '../tema';

describe('tamaño de texto', () => {
  it('lee el tamaño y el alto de línea de las clases', () => {
    expect(medidasDeClase('font-extra text-[15.5px] text-tinta leading-[20px]')).toEqual({ tamano: 15.5, linea: 20 });
    expect(medidasDeClase('text-sm')).toEqual({ tamano: 14, linea: 20 });
    // Las variantes y los colores no cuentan como tamaño.
    expect(medidasDeClase('text-gris dark:text-[30px]')).toEqual({ tamano: null, linea: null });
  });

  it('en normal no agrega nada', () => {
    expect(estiloEscalado('text-[15px]', null, 1)).toBeNull();
  });

  it('agranda la clase, el estilo propio o el tamaño base', () => {
    expect(estiloEscalado('text-[20px] leading-[24px]', null, ESCALA_TEXTO.grande)).toEqual({ fontSize: 23, lineHeight: 27.5 });
    expect(estiloEscalado('text-[12px]', { fontSize: 40 }, 1.3)).toEqual({ fontSize: 52 });
    expect(estiloEscalado(undefined, [{ color: 'red' }], 1.3)).toEqual({ fontSize: Math.round(TAMANO_BASE * 1.3 * 2) / 2 });
  });
});

describe('tema', () => {
  it('Sistema sigue al teléfono; Claro y Oscuro mandan', () => {
    expect(esquemaDe('sistema', true)).toBe('dark');
    expect(esquemaDe('sistema', false)).toBe('light');
    expect(esquemaDe('oscuro', false)).toBe('dark');
    expect(esquemaDe('claro', true)).toBe('light');
  });

  it('las preferencias guardan tema y tamaño, y lo desconocido vuelve al inicial', () => {
    expect(leerTextos({ tema: 'oscuro', tamanoTexto: 'muy_grande' })).toMatchObject({ tema: 'oscuro', tamanoTexto: 'muy_grande' });
    expect(leerTextos({ tema: 'violeta', tamanoTexto: 'enorme' })).toMatchObject({ tema: 'sistema', tamanoTexto: 'normal' });
  });
});
