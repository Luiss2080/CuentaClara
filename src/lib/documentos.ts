/** HTML de los PDF (comprobante, estado de cuenta y reporte de antigüedad) y CSV del reporte. Sin dependencias: se prueba en Jest. */
import { TRAMOS, type Antiguedad } from './cuenta';
import { fechaCorta } from './fechas';
import { formatearMonto } from './format';

export const escapar = (t: string) => t.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

const ESTILO = `
  body { font-family: -apple-system, 'Segoe UI', Roboto, sans-serif; color: #0f172a; margin: 0; padding: 28px; }
  .banda { background: linear-gradient(90deg, #0369a1, #0ea5e9); color: #fff; border-radius: 18px; padding: 18px 22px; }
  .banda h1 { margin: 0; font-size: 22px; } .banda p { margin: 4px 0 0; opacity: .9; font-size: 13px; }
  h2 { font-size: 15px; border-left: 4px solid #0ea5e9; padding-left: 8px; margin: 22px 0 8px; }
  table { width: 100%; border-collapse: collapse; font-size: 13px; }
  th { text-align: left; color: #64748b; font-weight: 600; border-bottom: 1px solid #e2e8f0; padding: 6px 4px; }
  td { border-bottom: 1px solid #f1f5f9; padding: 7px 4px; } td.n, th.n { text-align: right; }
  .total { display: flex; justify-content: space-between; background: #e0f2fe; border-radius: 999px; padding: 10px 18px; margin-top: 14px; font-weight: 800; font-size: 16px; }
  .pie { margin-top: 26px; color: #64748b; font-size: 11px; text-align: center; }
  .chip { display: inline-block; padding: 3px 10px; border-radius: 999px; font-size: 12px; font-weight: 700; }
  .ok { background: #dcfce7; color: #15803d; } .pend { background: #fef3c7; color: #b45309; } .anul { background: #f1f5f9; color: #475569; }
`;

function pagina(titulo: string, cuerpo: string, generado: string): string {
  return `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>${escapar(titulo)}</title><style>${ESTILO}</style></head><body>${cuerpo}<p class="pie">Generado con CuentaClara el ${fechaCorta(generado)}. Documento interno de la tienda, sin valor fiscal.</p></body></html>`;
}

export type DatosComprobante = {
  tienda: string;
  cliente: string;
  tipo: 'fiado' | 'abono';
  fecha: string;
  hora: string | null;
  monto: number;
  items: { descripcion: string; cantidad: number; precio: number }[];
  nota: string | null;
  estado: 'confirmado' | 'pendiente' | 'anulado' | 'no_aplica';
  codigo: string | null;
  saldo: number;
};

export function htmlComprobante(d: DatosComprobante, generado: string): string {
  const estado =
    d.estado === 'confirmado'
      ? '<span class="chip ok">Confirmado por el cliente</span>'
      : d.estado === 'pendiente'
        ? '<span class="chip pend">Sin confirmar</span>'
        : d.estado === 'anulado'
          ? '<span class="chip anul">Anulado</span>'
          : '';
  const filas = d.items
    .map(
      (i) =>
        `<tr><td>${escapar(i.descripcion)}</td><td class="n">${String(i.cantidad).replace('.', ',')}</td><td class="n">${formatearMonto(i.precio)}</td><td class="n">${formatearMonto(i.precio * i.cantidad)}</td></tr>`,
    )
    .join('');
  const cuerpo = `
    <div class="banda"><h1>${escapar(d.tienda)}</h1><p>Comprobante de ${d.tipo === 'fiado' ? 'fiado' : 'abono'} · ${fechaCorta(d.fecha)}${d.hora ? ` ${d.hora}` : ''}</p></div>
    <h2>Cliente</h2><p><strong>${escapar(d.cliente)}</strong> ${estado}</p>
    ${d.items.length ? `<h2>Detalle</h2><table><tr><th>Producto</th><th class="n">Cant.</th><th class="n">Precio</th><th class="n">Subtotal</th></tr>${filas}</table>` : ''}
    ${d.nota ? `<p>Nota: ${escapar(d.nota)}</p>` : ''}
    <div class="total"><span>${d.tipo === 'fiado' ? 'Total fiado' : 'Monto abonado'}</span><span>${formatearMonto(d.monto)}</span></div>
    <p>Saldo actual del cliente: <strong>${formatearMonto(d.saldo)}</strong>${d.codigo && d.tipo === 'fiado' ? ` · Código: ${escapar(d.codigo)}` : ''}</p>`;
  return pagina(`Comprobante ${d.cliente}`, cuerpo, generado);
}

export type FilaReporte = { nombre: string; telefono: string | null; saldo: number; antig: Antiguedad };

export function htmlReporte(tienda: string, totales: Antiguedad, filas: FilaReporte[], generado: string): string {
  const tramos = TRAMOS.map(
    (t) => `<tr><td>${t.texto}</td><td class="n">${formatearMonto(totales[t.clave])}</td><td class="n">${totales.total ? Math.round((totales[t.clave] / totales.total) * 100) : 0} %</td></tr>`,
  ).join('');
  const clientes = filas
    .map(
      (f) =>
        `<tr><td>${escapar(f.nombre)}</td><td class="n">${formatearMonto(f.antig.reciente)}</td><td class="n">${formatearMonto(f.antig.medio)}</td><td class="n">${formatearMonto(f.antig.viejo)}</td><td class="n"><strong>${formatearMonto(f.saldo)}</strong></td><td class="n">${f.antig.dias}</td></tr>`,
    )
    .join('');
  const cuerpo = `
    <div class="banda"><h1>${escapar(tienda)}</h1><p>Reporte de antigüedad de la deuda · ${fechaCorta(generado)}</p></div>
    <h2>Totales por tramo</h2><table><tr><th>Antigüedad</th><th class="n">Monto</th><th class="n">%</th></tr>${tramos}</table>
    <div class="total"><span>Te deben en total</span><span>${formatearMonto(totales.total)}</span></div>
    <h2>Por cliente (primero la deuda más vieja)</h2>
    <table><tr><th>Cliente</th><th class="n">0-30</th><th class="n">31-60</th><th class="n">+60</th><th class="n">Total</th><th class="n">Días</th></tr>${clientes}</table>`;
  return pagina(`Reporte de antigüedad ${tienda}`, cuerpo, generado);
}

const celda = (v: string | number) => {
  const t = String(v);
  return /[";\r\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t;
};

/** CSV con punto y coma (Excel en español) y decimales con coma. */
export function csvReporte(filas: FilaReporte[]): string {
  const num = (n: number) => n.toFixed(2).replace('.', ',');
  const lineas = [['Cliente', 'Teléfono', '0-30 días', '31-60 días', 'Más de 60 días', 'Total', 'Días de la deuda más vieja'].join(';')];
  for (const f of filas) lineas.push([f.nombre, f.telefono ?? '', num(f.antig.reciente), num(f.antig.medio), num(f.antig.viejo), num(f.saldo), f.antig.dias].map(celda).join(';'));
  return '\uFEFF' + lineas.join('\r\n');
}
