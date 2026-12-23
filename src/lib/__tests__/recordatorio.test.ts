import {
  enlaceWhatsApp,
  generarCodigo,
  llenarPlantilla,
  mostrarTelefono,
  motivoSinRecordatorio,
  normalizarTelefono,
  PLANTILLAS_INICIALES,
  validarPlantilla,
  validarTelefono,
  variablesDesconocidas,
} from '../recordatorio';

describe('teléfonos para WhatsApp', () => {
  it('agrega el código de Bolivia a un celular de 8 cifras', () => {
    expect(normalizarTelefono('71234567')).toBe('59171234567');
    expect(normalizarTelefono('7123-4567')).toBe('59171234567');
    expect(normalizarTelefono('+591 712 34567')).toBe('59171234567');
    expect(normalizarTelefono('+54 9 11 1234 5678')).toBe('5491112345678');
  });

  it('rechaza números que no sirven', () => {
    expect(normalizarTelefono('3345678')).toBeNull();
    expect(normalizarTelefono('')).toBeNull();
    expect(validarTelefono('123')).toMatch(/8 cifras/);
    expect(validarTelefono('')).toBeNull();
  });

  it('muestra el número con formato', () => {
    expect(mostrarTelefono('71234567')).toBe('+591 712 34567');
  });
});

describe('recordatorio (HU-04, RP-04)', () => {
  it('sin teléfono el botón explica qué falta', () => {
    expect(motivoSinRecordatorio({ nombre: 'Ana', telefono: null }, 50)).toMatch(/Falta el teléfono de Ana/);
    expect(motivoSinRecordatorio({ nombre: 'Ana', telefono: '123' }, 50)).toMatch(/no es válido/);
    expect(motivoSinRecordatorio({ nombre: 'Ana', telefono: '71234567' }, 0)).toMatch(/al día/);
    expect(motivoSinRecordatorio({ nombre: 'Ana', telefono: '71234567' }, 10)).toBeNull();
  });

  it('llena la plantilla con los datos del cliente', () => {
    const texto = llenarPlantilla(PLANTILLAS_INICIALES[0].texto, { cliente: 'Ana', saldo: 'Bs 50,00', tienda: 'Tienda Doña Rosa' });
    expect(texto).toBe('Hola Ana, te saluda Tienda Doña Rosa. Te recordamos que tu cuenta tiene un saldo de Bs 50,00. Cuando puedas pasa a abonar. ¡Gracias por tu confianza!');
    expect(llenarPlantilla('{cliente} {raro}', { cliente: 'A', saldo: '', tienda: '' })).toBe('A {raro}');
  });

  it('arma el enlace con el texto codificado', () => {
    expect(enlaceWhatsApp('59171234567', 'Hola Ana & cía')).toBe('https://wa.me/59171234567?text=Hola%20Ana%20%26%20c%C3%ADa');
  });

  it('valida el editor de plantillas', () => {
    expect(validarPlantilla('')).toBe('Completa este campo');
    expect(validarPlantilla('Hola')).toMatch(/más largo/);
    expect(variablesDesconocidas('Hola {cliente} {nombre}')).toEqual(['nombre']);
    expect(validarPlantilla('Hola {nombre}, debes {saldo}')).toBe('No existe la variable {nombre}');
    for (const p of PLANTILLAS_INICIALES) expect(validarPlantilla(p.texto)).toBeNull();
  });
});

describe('código de confirmación (HU-03)', () => {
  it('tiene 6 caracteres sin letras confusas', () => {
    const c = generarCodigo();
    expect(c).toMatch(/^[A-HJ-NP-Z2-9]{6}$/);
    let i = 0;
    expect(generarCodigo(() => [0, 0.99, 0.5, 0.1, 0.2, 0.3][i++])).toBe('A9SDGK');
  });
});
