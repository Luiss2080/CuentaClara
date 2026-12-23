import { leerHoraAviso, textoAvisoDiario } from '../avisoDiario';

describe('aviso diario', () => {
  it('sin pendientes invita a anotar', () => {
    expect(textoAvisoDiario([]).titulo).toBe('Tu libreta está al día');
  });
  it('resume lo pendiente sin nombres de clientes', () => {
    const t = textoAvisoDiario([{ tipo: 'deuda_vieja' }, { tipo: 'deuda_vieja' }, { tipo: 'limite' }, { tipo: 'sin_confirmar' }]);
    expect(t.titulo).toBe('Para cobrar hoy');
    expect(t.cuerpo).toBe('Tienes 2 deudas viejas, 1 cliente cerca del límite y 1 fiado sin confirmar. Toca para ver los avisos.');
  });
  it('una sola clase de aviso', () => {
    expect(textoAvisoDiario([{ tipo: 'limite' }, { tipo: 'limite' }]).cuerpo).toBe('Tienes 2 clientes cerca del límite. Toca para ver los avisos.');
  });
  it('la hora guardada se valida', () => {
    expect(leerHoraAviso('8')).toBe(8);
    expect(leerHoraAviso('3')).toBe(19);
    expect(leerHoraAviso(undefined)).toBe(19);
  });
});
