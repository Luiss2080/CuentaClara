import { mesCorto, semanasDelMes, sumarMeses, tituloDia } from '../fechas';

describe('calendario', () => {
  it('diciembre de 2026 empieza en martes (un hueco el lunes)', () => {
    const s = semanasDelMes('2026-12-15');
    expect(s[0][0]).toBeNull();
    expect(s[0][1]).toBe('2026-12-01');
    expect(s.flat().filter(Boolean)).toHaveLength(31);
    expect(s.every((f) => f.length === 7)).toBe(true);
  });
  it('suma y resta meses cruzando el año', () => {
    expect(sumarMeses('2026-12-20', 1)).toBe('2027-01-01');
    expect(sumarMeses('2026-01-31', -1)).toBe('2025-12-01');
    expect(mesCorto('2026-03-02')).toBe('mar');
  });
  it('titula los días del historial', () => {
    expect(tituloDia('2026-12-23', '2026-12-23')).toBe('Hoy');
    expect(tituloDia('2026-12-22', '2026-12-23')).toBe('Ayer');
    expect(tituloDia('2026-12-05', '2026-12-23')).toBe('Sábado 5 de diciembre');
    expect(tituloDia('2025-12-05', '2026-12-23')).toBe('Viernes 5 de diciembre de 2025');
  });
});
