import { csvReporte, escapar, htmlComprobante, htmlReporte } from '../documentos';

const antig = { reciente: 10, medio: 20, viejo: 30.5, total: 60.5, masViejo: '2026-09-01', dias: 110 };

describe('documentos', () => {
  it('escapa el texto del usuario', () => {
    expect(escapar('<b>"Ana" & Cía</b>')).toBe('&lt;b&gt;&quot;Ana&quot; &amp; Cía&lt;/b&gt;');
  });

  it('arma el comprobante de un fiado con su detalle y estado', () => {
    const html = htmlComprobante(
      {
        tienda: 'Tienda Doña Rosa',
        cliente: 'Ana <Rojas>',
        tipo: 'fiado',
        fecha: '2026-12-20',
        hora: '10:30',
        monto: 25,
        items: [
          { descripcion: 'Arroz 1 kg', cantidad: 2, precio: 9 },
          { descripcion: 'Pan', cantidad: 14, precio: 0.5 },
        ],
        nota: null,
        estado: 'pendiente',
        codigo: 'ABC234',
        saldo: 80,
      },
      '2026-12-21',
    );
    expect(html).toContain('Ana &lt;Rojas&gt;');
    expect(html).toContain('Sin confirmar');
    expect(html).toContain('Bs 18,00');
    expect(html).toContain('Total fiado');
    expect(html).toContain('Código: ABC234');
    expect(html).toContain('21/12/2026');
  });

  it('arma el reporte de antigüedad con los tramos', () => {
    const html = htmlReporte('Tienda', antig, [{ nombre: 'Ana', telefono: null, saldo: 60.5, antig }], '2026-12-21');
    expect(html).toContain('0 a 30 días');
    expect(html).toContain('Más de 60 días');
    expect(html).toContain('Bs 60,50');
    expect(html).toContain('50 %');
  });

  it('exporta el CSV con punto y coma y comillas cuando hace falta', () => {
    const csv = csvReporte([{ nombre: 'Rojas; Ana', telefono: '71234567', saldo: 60.5, antig }]);
    const [cabecera, fila] = csv.replace('\uFEFF', '').split('\r\n');
    expect(cabecera).toBe('Cliente;Teléfono;0-30 días;31-60 días;Más de 60 días;Total;Días de la deuda más vieja');
    expect(fila).toBe('"Rojas; Ana";71234567;10,00;20,00;30,50;60,50;110');
  });
});
