import type { SQLiteDatabase } from 'expo-sqlite';

import { sumarDias } from '../lib/fechas';
import { hoyISO, redondear } from '../lib/format';
import { aleatorio, CATALOGO_SUGERIDO, CLIENTES_DEMO, firmaDemo, TIENDAS_DEMO } from '../lib/demo';
import { generarCodigo } from '../lib/recordatorio';
import { guardarAjuste } from './ajustes';

type Evento = { dias: number; tipo: 'fiado' | 'abono'; fraccion?: number };

/**
 * Siembra la tienda de demostración: catálogo, 12 clientes y sus fiados y abonos de los últimos
 * tres meses (algunos atrasados, uno sobre el límite, uno sin teléfono, dos al día y uno archivado).
 * Las fechas se calculan desde hoy, así los datos se ven siempre actuales.
 */
export async function sembrarDemo(db: SQLiteDatabase, hoy: string = hoyISO()): Promise<void> {
  const ya = await db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM clientes');
  if ((ya?.n ?? 0) > 0) return;
  const r = aleatorio(20261222);

  await db.withTransactionAsync(async () => {
    await guardarAjuste(db, 'tienda_nombre', TIENDAS_DEMO.demo);
    await guardarAjuste(db, 'tienda_direccion', 'Calle Warnes 145, Barrio Las Palmas');

    const productos: { id: number; nombre: string; precio: number }[] = [];
    for (const p of CATALOGO_SUGERIDO) {
      const res = await db.runAsync('INSERT INTO productos (nombre, categoria, precio) VALUES (?, ?, ?)', p.nombre, p.categoria, p.precio);
      productos.push({ id: res.lastInsertRowId, nombre: p.nombre, precio: p.precio });
    }

    for (const [indice, c] of CLIENTES_DEMO.entries()) {
      const alta = sumarDias(hoy, -(Math.max(...c.fiados, 0) + 3));
      const res = await db.runAsync(
        'INSERT INTO clientes (nombre, telefono, limite, activo, direccion, nota, creado_en, recordado_en) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        c.nombre,
        c.telefono,
        c.limite,
        c.activo === false ? 0 : 1,
        c.direccion,
        c.nota ?? null,
        alta,
        c.recordadoHace != null ? sumarDias(hoy, -c.recordadoHace) : null,
      );
      const clienteId = res.lastInsertRowId;

      const eventos: Evento[] = [...c.fiados.map((d) => ({ dias: d, tipo: 'fiado' as const })), ...c.abonos.map(([d, f]) => ({ dias: d, tipo: 'abono' as const, fraccion: f }))].sort(
        (a, b) => b.dias - a.dias || (a.tipo === 'fiado' ? -1 : 1),
      );

      let deuda = 0;
      for (const e of eventos) {
        const fecha = sumarDias(hoy, -e.dias);
        const hora = `${String(8 + Math.floor(r() * 12)).padStart(2, '0')}:${String(Math.floor(r() * 60)).padStart(2, '0')}`;
        const quien = r() < 0.7 ? 'Rosa Mamani' : 'Jhonny Flores';
        if (e.tipo === 'abono') {
          const monto = e.fraccion === 1 ? deuda : Math.max(5, Math.round((deuda * (e.fraccion ?? 0.5)) / 5) * 5);
          if (monto <= 0 || monto > deuda) continue;
          await db.runAsync(
            "INSERT INTO movimientos (cliente_id, tipo, monto, nota, fecha, hora, registrado_por) VALUES (?, 'abono', ?, ?, ?, ?, ?)",
            clienteId,
            monto,
            e.fraccion === 1 ? 'Pagó todo' : r() < 0.5 ? 'Efectivo' : 'Pago por QR',
            fecha,
            hora,
            quien,
          );
          deuda = redondear(deuda - monto);
          continue;
        }
        const cantidadItems = 1 + Math.floor(r() * 4);
        const elegidos = new Set<number>();
        while (elegidos.size < cantidadItems) elegidos.add(Math.floor(r() * productos.length));
        const items = [...elegidos].map((i) => {
          const p = productos[i];
          const cantidad = p.precio < 2 ? 2 + Math.floor(r() * 10) : 1 + Math.floor(r() * 2);
          return { ...p, cantidad };
        });
        const monto = redondear(items.reduce((s, i) => s + i.precio * i.cantidad, 0));
        const pendiente = c.pendientesDesde != null && e.dias <= c.pendientesDesde;
        const porFirma = r() < 0.5;
        const mov = await db.runAsync(
          `INSERT INTO movimientos (cliente_id, tipo, monto, nota, fecha, hora, token, confirmado_en, confirmado_por, firma, registrado_por)
           VALUES (?, 'fiado', ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          clienteId,
          monto,
          r() < 0.3 ? 'Para el almuerzo' : null,
          fecha,
          hora,
          generarCodigo(r),
          pendiente ? null : fecha,
          pendiente ? null : porFirma ? 'firma' : 'whatsapp',
          pendiente || !porFirma ? null : firmaDemo(indice * 100 + e.dias),
          quien,
        );
        for (const it of items) {
          await db.runAsync(
            'INSERT INTO movimiento_items (movimiento_id, producto_id, descripcion, cantidad, precio) VALUES (?, ?, ?, ?, ?)',
            mov.lastInsertRowId,
            it.id,
            it.nombre,
            it.cantidad,
            it.precio,
          );
        }
        deuda = redondear(deuda + monto);
      }

      // Un fiado anotado dos veces por error, anulado (queda en el historial pero no suma).
      if (indice === 0) {
        const fecha = sumarDias(hoy, -12);
        await db.runAsync(
          "INSERT INTO movimientos (cliente_id, tipo, monto, nota, fecha, hora, anulado, anulado_motivo, registrado_por) VALUES (?, 'fiado', 18, 'Aceite 900 ml', ?, '10:15', 1, 'Se anotó dos veces', 'Jhonny Flores')",
          clienteId,
          fecha,
        );
      }
    }
  });
}
