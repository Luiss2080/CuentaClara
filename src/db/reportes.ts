/** Resúmenes y reportes: periodos, series por día y por mes, totales del inicio y tramos de antigüedad (HU-05). */
import type { SQLiteDatabase } from 'expo-sqlite';

import type { Antiguedad } from '../lib/cuenta';
import { sumarDias, sumarMeses } from '../lib/fechas';
import { redondear } from '../lib/format';
import type { ClienteResumen } from './consultas';

export type Periodo = { fiado: number; cobrado: number; fiados: number; abonos: number };

export async function resumenPeriodo(db: SQLiteDatabase, desde: string, hasta: string): Promise<Periodo> {
  const f = await db.getFirstAsync<Periodo>(
    `SELECT COALESCE(SUM(CASE WHEN tipo = 'fiado' THEN monto END), 0) AS fiado, COALESCE(SUM(CASE WHEN tipo = 'abono' THEN monto END), 0) AS cobrado,
       COUNT(CASE WHEN tipo = 'fiado' THEN 1 END) AS fiados, COUNT(CASE WHEN tipo = 'abono' THEN 1 END) AS abonos
     FROM movimientos WHERE anulado = 0 AND fecha BETWEEN ? AND ?`,
    desde,
    hasta,
  );
  return { fiado: redondear(f?.fiado ?? 0), cobrado: redondear(f?.cobrado ?? 0), fiados: f?.fiados ?? 0, abonos: f?.abonos ?? 0 };
}

export type Dia = { fecha: string; fiado: number; cobrado: number };

/** Fiado y cobrado por día, de `dias` días hasta hoy inclusive. */
export async function serieDias(db: SQLiteDatabase, hoy: string, dias = 7): Promise<Dia[]> {
  const desde = sumarDias(hoy, -(dias - 1));
  const filas = await db.getAllAsync<Dia>(
    `SELECT fecha, COALESCE(SUM(CASE WHEN tipo = 'fiado' THEN monto END), 0) AS fiado, COALESCE(SUM(CASE WHEN tipo = 'abono' THEN monto END), 0) AS cobrado
     FROM movimientos WHERE anulado = 0 AND fecha BETWEEN ? AND ? GROUP BY fecha`,
    desde,
    hoy,
  );
  return Array.from({ length: dias }, (_, i) => {
    const fecha = sumarDias(desde, i);
    const f = filas.find((x) => x.fecha === fecha);
    return { fecha, fiado: redondear(f?.fiado ?? 0), cobrado: redondear(f?.cobrado ?? 0) };
  });
}

export type Mes = { mes: string; fiado: number; cobrado: number };

/** Fiado y cobrado por mes, de `meses` meses hasta el actual inclusive. */
export async function serieMeses(db: SQLiteDatabase, hoy: string, meses = 6): Promise<Mes[]> {
  const desde = sumarMeses(hoy, -(meses - 1));
  const filas = await db.getAllAsync<Mes>(
    `SELECT substr(fecha, 1, 7) || '-01' AS mes, COALESCE(SUM(CASE WHEN tipo = 'fiado' THEN monto END), 0) AS fiado, COALESCE(SUM(CASE WHEN tipo = 'abono' THEN monto END), 0) AS cobrado
     FROM movimientos WHERE anulado = 0 AND fecha >= ? AND fecha <= ? GROUP BY substr(fecha, 1, 7)`,
    desde,
    hoy,
  );
  return Array.from({ length: meses }, (_, i) => {
    const mes = sumarMeses(desde, i);
    const f = filas.find((x) => x.mes === mes);
    return { mes, fiado: redondear(f?.fiado ?? 0), cobrado: redondear(f?.cobrado ?? 0) };
  });
}

/** Clientes con deuda ordenados para cobrar: primero la deuda más vieja. */
export function ordenarParaCobrar(clientes: ClienteResumen[]): ClienteResumen[] {
  return clientes.filter((c) => c.activo && c.saldo > 0).sort((a, b) => b.antig.dias - a.antig.dias || b.saldo - a.saldo);
}

export type Totales = { teDeben: number; conDeuda: number; atrasados: number; sobreLimite: number; sinConfirmar: number; clientes: number };

export function totales(clientes: ClienteResumen[]): Totales {
  const activos = clientes.filter((c) => c.activo);
  const conDeuda = activos.filter((c) => c.saldo > 0);
  return {
    teDeben: redondear(conDeuda.reduce((s, c) => s + c.saldo, 0)),
    conDeuda: conDeuda.length,
    atrasados: conDeuda.filter((c) => c.antig.dias > 30).length,
    sobreLimite: activos.filter((c) => c.nivel === 'excedido').length,
    sinConfirmar: activos.reduce((s, c) => s + c.sinConfirmar, 0),
    clientes: activos.length,
  };
}

/** HU-05: totales por tramo de antigüedad de todos los clientes. */
export function totalesPorTramo(clientes: ClienteResumen[]): Antiguedad {
  const r: Antiguedad = { reciente: 0, medio: 0, viejo: 0, total: 0, masViejo: null, dias: 0 };
  for (const c of clientes) {
    if (!c.activo || c.saldo <= 0) continue;
    r.reciente = redondear(r.reciente + c.antig.reciente);
    r.medio = redondear(r.medio + c.antig.medio);
    r.viejo = redondear(r.viejo + c.antig.viejo);
    r.total = redondear(r.total + c.antig.total);
    if (c.antig.masViejo && (!r.masViejo || c.antig.masViejo < r.masViejo)) {
      r.masViejo = c.antig.masViejo;
      r.dias = c.antig.dias;
    }
  }
  return r;
}
