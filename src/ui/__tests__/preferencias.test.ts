import { anchoCelda } from '../diseno';
import { leerTextos, PREFERENCIAS_INICIALES } from '../preferencias';

describe('preferencias', () => {
  it('sin nada guardado quedan las iniciales', () => {
    expect(leerTextos({})).toEqual(PREFERENCIAS_INICIALES);
  });
  it('lee booleanos y días válidos', () => {
    const p = leerTextos({ bienvenida: '1', avisarLimite: '0', diasDeudaVieja: '60' });
    expect(p.bienvenida).toBe(true);
    expect(p.avisarLimite).toBe(false);
    expect(p.diasDeudaVieja).toBe(60);
  });
  it('lee el aviso diario y su hora', () => {
    const p = leerTextos({ avisoDiario: '1', horaAviso: '8' });
    expect(p.avisoDiario).toBe(true);
    expect(p.horaAviso).toBe(8);
  });
  it('un número de días raro vuelve a 30', () => {
    expect(leerTextos({ diasDeudaVieja: '7' }).diasDeudaVieja).toBe(30);
  });
});

describe('diseño', () => {
  it('reparte el ancho en columnas con hueco', () => {
    expect(anchoCelda(700, 2, 20)).toBe(340);
    expect(anchoCelda(380, 1)).toBe(380);
  });
});
