import { ESPERA_MS, MAX_INTENTOS, mensajeEspera, registrarFallo, segundosDeEspera, SIN_INTENTOS } from '../intentos';

describe('límite de intentos de inicio de sesión', () => {
  it('deja probar hasta el máximo y después pide esperar', () => {
    let i = SIN_INTENTOS;
    for (let n = 1; n < MAX_INTENTOS; n++) {
      i = registrarFallo(i, 1000);
      expect(segundosDeEspera(i, 1000)).toBe(0);
    }
    i = registrarFallo(i, 1000);
    expect(segundosDeEspera(i, 1000)).toBe(ESPERA_MS / 1000);
    expect(segundosDeEspera(i, 1000 + ESPERA_MS - 500)).toBe(1);
    expect(segundosDeEspera(i, 1000 + ESPERA_MS)).toBe(0);
  });

  it('el mensaje dice cuánto falta', () => {
    expect(mensajeEspera(1)).toContain('1 segundo ');
    expect(mensajeEspera(30)).toContain('30 segundos');
  });
});
