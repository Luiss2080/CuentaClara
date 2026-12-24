import { PALETAS, rgbDe, VARIABLES } from '../paleta';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { readFileSync } = require('node:fs') as { readFileSync: (ruta: string, cod: string) => string };

/** Lee las variables de un bloque de global.css («:root» o «.dark:root»). */
function variables(css: string, selector: string): Record<string, string> {
  const inicio = css.indexOf(`${selector} {`);
  const bloque = css.slice(inicio, css.indexOf('}', inicio));
  const r: Record<string, string> = {};
  for (const m of bloque.matchAll(/(--[a-z-]+):\s*([0-9 ]+);/g)) r[m[1]] = m[2].trim();
  return r;
}

describe('tema claro y oscuro', () => {
  const css = readFileSync('global.css', 'utf8');

  it.each([
    [':root', 'claro'],
    ['.dark:root', 'oscuro'],
  ] as const)('las variables de %s coinciden con la paleta %s', (selector, tema) => {
    const v = variables(css, selector);
    for (const [nombre, clave] of Object.entries(VARIABLES)) expect(v[nombre]).toBe(rgbDe(PALETAS[tema][clave]));
  });

  it('el texto se lee sobre la superficie en ambos temas (contraste AA)', () => {
    const lum = (hex: string) => {
      const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
      return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
    };
    const contraste = (a: string, b: string) => {
      const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
      return (x + 0.05) / (y + 0.05);
    };
    for (const p of Object.values(PALETAS)) {
      expect(contraste(p.tinta, p.superficie)).toBeGreaterThan(7);
      expect(contraste(p.gris, p.superficie)).toBeGreaterThan(4.5);
      expect(contraste(p.acento, p.superficie)).toBeGreaterThan(4.5);
      expect(contraste(p.acento, p.marcaSuave)).toBeGreaterThan(4.5);
      expect(contraste(p.deuda, p.superficie)).toBeGreaterThan(3);
      expect(contraste(p.exito, p.superficie)).toBeGreaterThan(3);
    }
  });
});
