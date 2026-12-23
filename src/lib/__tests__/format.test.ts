import { diasEntre, fechaAmigable, fechaCorta, hace, inicialDia, nombreMes, saludo, sumarDias } from '../fechas';
import { formatearMonto, hoyISO, iniciales, leerMonto, montoCorto, montoParaCampo, redondear } from '../format';

describe('montos en bolivianos', () => {
  it('formatea con miles y centavos', () => {
    expect(formatearMonto(1234.5)).toBe('Bs 1.234,50');
    expect(formatearMonto(-3)).toBe('-Bs 3,00');
    expect(montoCorto(1200)).toBe('Bs 1.200');
    expect(montoCorto(12.5)).toBe('Bs 12,50');
    expect(redondear(0.1 + 0.2)).toBe(0.3);
  });

  it('lee lo que escribe el usuario', () => {
    expect(leerMonto('12,50')).toBe(12.5);
    expect(leerMonto('12.5')).toBe(12.5);
    expect(leerMonto('1.200')).toBe(1200);
    expect(leerMonto('1.200,75')).toBe(1200.75);
    expect(leerMonto('Bs 30')).toBe(30);
    expect(leerMonto('abc')).toBeNaN();
    expect(leerMonto('')).toBeNaN();
    expect(montoParaCampo(12.5)).toBe('12,50');
    expect(montoParaCampo(10)).toBe('10');
  });

  it('iniciales y fecha local', () => {
    expect(iniciales('María Fernanda Rojas')).toBe('MR');
    expect(iniciales('Ana')).toBe('A');
    expect(hoyISO(new Date(2026, 0, 5))).toBe('2026-01-05');
  });
});

describe('fechas', () => {
  it('suma días y cuenta la diferencia sin zona horaria', () => {
    expect(sumarDias('2026-12-30', 3)).toBe('2027-01-02');
    expect(diasEntre('2026-02-27', '2026-03-01')).toBe(2);
    expect(fechaCorta('2026-12-05')).toBe('05/12/2026');
  });

  it('textos amigables', () => {
    expect(fechaAmigable('2026-12-05')).toBe('sáb 5 dic');
    expect(fechaAmigable('2026-12-05', '2026-12-05')).toBe('Hoy');
    expect(fechaAmigable('2026-12-04', '2026-12-05')).toBe('Ayer');
    expect(hace(0)).toBe('hoy');
    expect(hace(12)).toBe('hace 12 días');
    expect(hace(65)).toBe('hace 2 meses');
    expect(nombreMes('2026-12-05')).toBe('diciembre de 2026');
    expect(inicialDia('2026-12-21')).toBe('L');
    expect(saludo(9)).toBe('Buenos días');
    expect(saludo(15)).toBe('Buenas tardes');
    expect(saludo(21)).toBe('Buenas noches');
  });
});
