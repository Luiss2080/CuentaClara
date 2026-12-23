import { NOMBRE_ROL, puede, validarClave, validarUsuario } from '../roles';
import { validarCantidad, validarLimite, validarMonto, validarNombre } from '../validacion';

describe('formularios', () => {
  it('nombre obligatorio', () => {
    expect(validarNombre('')).toBe('Completa este campo');
    expect(validarNombre('A')).toBe('Usa al menos 2 caracteres');
    expect(validarNombre('Ana Rojas')).toBeNull();
  });

  it('monto mayor a cero (RB-02)', () => {
    expect(validarMonto('')).toEqual({ error: 'Completa este campo' });
    expect(validarMonto('0')).toEqual({ error: 'El monto tiene que ser mayor a cero' });
    expect(validarMonto('x')).toEqual({ error: 'Escribe un número, por ejemplo 25,50' });
    expect(validarMonto('25,5')).toEqual({ valor: 25.5 });
  });

  it('límite opcional (RP-02)', () => {
    expect(validarLimite('')).toEqual({ valor: null });
    expect(validarLimite('300')).toEqual({ valor: 300 });
    expect(validarLimite('0')).toEqual({ error: 'Déjalo vacío para no poner límite, o escribe un monto mayor a cero' });
  });

  it('cantidad', () => {
    expect(validarCantidad(0)).toMatch(/mayor a cero/);
    expect(validarCantidad(1.5)).toBeNull();
  });
});

describe('roles', () => {
  it('el dueño hace todo; el ayudante anota, cobra y recuerda', () => {
    expect(puede('dueno', 'anular')).toBe(true);
    expect(puede('ayudante', 'fiar')).toBe(true);
    expect(puede('ayudante', 'abonar')).toBe(true);
    expect(puede('ayudante', 'anular')).toBe(false);
    expect(puede('ayudante', 'cambiar_limite')).toBe(false);
    expect(puede('ayudante', 'ver_reportes')).toBe(false);
    expect(puede(null, 'fiar')).toBe(false);
    expect(NOMBRE_ROL.dueno).toBe('Dueño de la tienda');
  });

  it('usuario y contraseña', () => {
    expect(validarUsuario('ro')).toBe('Usa al menos 3 caracteres');
    expect(validarUsuario('doña rosa')).toMatch(/Solo letras/);
    expect(validarUsuario('rosa')).toBeNull();
    expect(validarClave('123')).toBe('Usa al menos 6 caracteres');
    expect(validarClave('tienda123')).toBeNull();
  });
});
