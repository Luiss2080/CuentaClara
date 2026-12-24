import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { RefreshControl, View } from 'react-native';

import { FilaMovimiento } from '../src/components/FilaMovimiento';
import { Text } from '../src/components/Texto';
import { Aparece, Aviso, BotonRedondo, Buscador, Cargando, Chips, EncabezadoApp, Hoja, Pantalla, SelectorFecha, Separador, useDialogos, VerMas } from '../src/components/ui';
import {
  buscarMovimientos,
  PAGINA_HISTORIAL,
  totalesHistorial,
  type FiltroHistorial,
  type MovimientoConCliente,
  type OrdenHistorial,
  type TotalesHistorial,
} from '../src/db/historial';
import { compartirTexto } from '../src/lib/archivos';
import { sumarDias, tituloDia } from '../src/lib/fechas';
import { formatearMonto, hoyISO } from '../src/lib/format';
import { useDiseno } from '../src/ui/diseno';
import { imagenes } from '../src/ui/imagenes';
import { usePaleta } from '../src/ui/paleta';

type Tipo = 'todos' | NonNullable<FiltroHistorial['tipo']>;
type Rango = 'todo' | 'hoy' | 'semana' | 'mes' | 'elegir';

/** Historial de toda la tienda: filtros por chips, buscador, rango con calendario y agrupado por día. */
export default function Historial() {
  const pal = usePaleta();
  const db = useSQLiteContext();
  const { opciones, avisar } = useDialogos();
  const { esTablet } = useDiseno();
  const hoy = hoyISO();
  const [tipo, setTipo] = useState<Tipo>('todos');
  const [rango, setRango] = useState<Rango>('todo');
  const [desde, setDesde] = useState<string | null>(null);
  const [hasta, setHasta] = useState<string | null>(null);
  const [texto, setTexto] = useState('');
  const [buscado, setBuscado] = useState('');
  const [orden, setOrden] = useState<OrdenHistorial>('nuevo');
  const [lista, setLista] = useState<MovimientoConCliente[] | null>(null);
  const [suma, setSuma] = useState<TotalesHistorial | null>(null);
  const [cargandoMas, setCargandoMas] = useState(false);
  const [error, setError] = useState(false);
  const [refrescando, setRefrescando] = useState(false);

  // Espera a que dejes de escribir para buscar.
  useEffect(() => {
    const t = setTimeout(() => setBuscado(texto), 250);
    return () => clearTimeout(t);
  }, [texto]);

  const fechas = useMemo((): { desde: string | null; hasta: string | null } => {
    if (rango === 'hoy') return { desde: hoy, hasta: hoy };
    if (rango === 'semana') return { desde: sumarDias(hoy, -6), hasta: hoy };
    if (rango === 'mes') return { desde: sumarDias(hoy, -29), hasta: hoy };
    if (rango === 'elegir') return { desde, hasta };
    return { desde: null, hasta: null };
  }, [rango, desde, hasta, hoy]);

  const filtro = useMemo((): FiltroHistorial => ({ tipo: tipo === 'todos' ? null : tipo, desde: fechas.desde, hasta: fechas.hasta, texto: buscado }), [tipo, fechas, buscado]);

  // Los totales salen de SQL sobre todo el rango; la lista se trae de a una página.
  const cargar = useCallback(async () => {
    try {
      const [t, primera] = await Promise.all([totalesHistorial(db, filtro), buscarMovimientos(db, filtro, { orden })]);
      setSuma(t);
      setLista(primera);
      setError(false);
    } catch {
      setError(true);
    }
  }, [db, filtro, orden]);

  async function verMas() {
    if (!lista || cargandoMas) return;
    setCargandoMas(true);
    try {
      const mas = await buscarMovimientos(db, filtro, { orden, desde: lista.length });
      setLista((l) => [...(l ?? []), ...mas]);
    } catch {
      void avisar({ titulo: 'No se pudieron traer más movimientos', mensaje: 'Intenta de nuevo.', tipo: 'error' });
    } finally {
      setCargandoMas(false);
    }
  }

  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  const grupos = useMemo(() => {
    const movs = lista ?? [];
    if (orden === 'monto') return [{ dia: null as string | null, movs }];
    const g: { dia: string | null; movs: MovimientoConCliente[] }[] = [];
    for (const m of movs) {
      const ultimo = g[g.length - 1];
      if (ultimo && ultimo.dia === m.fecha) ultimo.movs.push(m);
      else g.push({ dia: m.fecha, movs: [m] });
    }
    return g;
  }, [lista, orden]);

  const restan = (suma?.cantidad ?? 0) - (lista?.length ?? 0);

  async function compartir() {
    if (!suma?.cantidad) return void avisar({ titulo: 'No hay movimientos para compartir', tipo: 'info' });
    // El CSV lleva todo lo filtrado, no solo lo que ya se ve en pantalla.
    const todos = await buscarMovimientos(db, filtro, { orden, limite: null });
    const filas = ['fecha,hora,cliente,tipo,monto,estado,detalle'];
    for (const m of todos) {
      const estado = m.anulado ? 'anulado' : m.tipo === 'fiado' ? (m.confirmado_en ? 'confirmado' : 'sin confirmar') : '';
      const detalle = (m.detalle || m.nota || '').replace(/"/g, '""');
      filas.push(`${m.fecha},${m.hora ?? ''},"${m.cliente.replace(/"/g, '""')}",${m.tipo},${m.monto.toFixed(2)},${estado},"${detalle}"`);
    }
    try {
      await compartirTexto(`cuentaclara-historial-${hoy}.csv`, filas.join('\n'), 'text/csv');
    } catch (e) {
      void avisar({ titulo: 'No se pudo compartir', mensaje: e instanceof Error ? e.message : undefined, tipo: 'error' });
    }
  }

  function menuOrden() {
    opciones('Ordenar historial', [
      { icono: 'arrow-down', texto: 'Más nuevos primero', elegida: orden === 'nuevo', onPress: () => setOrden('nuevo') },
      { icono: 'arrow-up', texto: 'Más viejos primero', elegida: orden === 'viejo', onPress: () => setOrden('viejo') },
      { icono: 'cash', texto: 'Monto más alto primero', elegida: orden === 'monto', onPress: () => setOrden('monto') },
    ]);
  }

  const encabezado = (
    <EncabezadoApp
      titulo="Historial"
      subtitulo={suma ? (suma.cantidad === 1 ? '1 movimiento' : `${suma.cantidad} movimientos`) : 'Todos los fiados y abonos'}
      onAtras={() => (router.canGoBack() ? router.back() : router.replace('/'))}
      acciones={
        <>
          <BotonRedondo icono="swap-vertical" etiqueta="Ordenar" onPress={menuOrden} />
          <BotonRedondo icono="share-outline" etiqueta="Compartir como CSV" onPress={() => void compartir()} />
        </>
      }
    />
  );

  return (
    <Pantalla
      encabezado={encabezado}
      refreshControl={
        <RefreshControl
          refreshing={refrescando}
          onRefresh={async () => {
            setRefrescando(true);
            await cargar();
            setRefrescando(false);
          }}
          tintColor={pal.acento}
        />
      }
    >
      <Aparece>
        <Hoja className="gap-m">
          <Buscador valor={texto} onCambiar={setTexto} placeholder="Buscar cliente, producto o nota" />
          <Chips<Tipo>
            etiqueta="Tipo de movimiento"
            deslizable
            valor={tipo}
            onCambiar={setTipo}
            opciones={[
              { valor: 'todos', texto: 'Todos' },
              { valor: 'fiado', texto: 'Fiados', icono: 'cart-outline' },
              { valor: 'abono', texto: 'Abonos', icono: 'cash-outline' },
              { valor: 'sin_confirmar', texto: 'Sin confirmar', icono: 'time-outline' },
              { valor: 'anulado', texto: 'Anulados', icono: 'close-circle-outline' },
            ]}
          />
          <Chips<Rango>
            etiqueta="Fechas"
            deslizable
            valor={rango}
            onCambiar={setRango}
            opciones={[
              { valor: 'todo', texto: 'Siempre' },
              { valor: 'hoy', texto: 'Hoy' },
              { valor: 'semana', texto: '7 días' },
              { valor: 'mes', texto: '30 días' },
              { valor: 'elegir', texto: 'Elegir fechas', icono: 'calendar-outline' },
            ]}
          />
          {rango === 'elegir' ? (
            <View className={esTablet ? 'flex-row gap-m' : 'flex-row gap-s'}>
              <SelectorFecha etiqueta="Desde" valor={desde} onCambiar={setDesde} maximo={hasta ?? hoy} opcional />
              <SelectorFecha etiqueta="Hasta" valor={hasta} onCambiar={setHasta} minimo={desde ?? undefined} opcional />
            </View>
          ) : null}
        </Hoja>
      </Aparece>

      {lista && lista.length > 0 ? (
        <Aparece indice={1}>
          <View className="flex-row gap-m">
            <Total etiqueta="Fiado" valor={suma?.fiado ?? 0} color="text-deuda dark:text-deuda-claro" />
            <Total etiqueta="Cobrado" valor={suma?.cobrado ?? 0} color="text-exito dark:text-exito-claro" />
          </View>
        </Aparece>
      ) : null}

      {error ? (
        <Aviso titulo="No se pudo leer el historial" mensaje="Toca Reintentar o vuelve a abrir la pantalla." icono="cloud-offline-outline" accion="Reintentar" iconoAccion="refresh" onAccion={() => void cargar()} />
      ) : !lista ? (
        <Cargando filas={6} />
      ) : lista.length === 0 ? (
        <Aviso
          titulo="No hay movimientos"
          mensaje={buscado || tipo !== 'todos' || rango !== 'todo' ? 'Prueba con otro filtro o quita la búsqueda.' : 'Anota el primer fiado con el botón Fiar.'}
          imagen={imagenes.vacios.busqueda}
        />
      ) : (
        grupos.map((g, gi) => (
          <Aparece key={(g.dia ?? 'monto') + gi} indice={gi + 2} className="gap-s">
            {g.dia ? (
              <View className="flex-row items-center justify-between px-xs">
                <Text className="font-extra text-[14px] text-tinta">{tituloDia(g.dia, hoy)}</Text>
                <Text className="text-[12.5px] text-gris">{g.movs.length === 1 ? '1 movimiento' : `${g.movs.length} movimientos`}</Text>
              </View>
            ) : null}
            <Hoja relleno={12}>
              {g.movs.map((m, i) => (
                <View key={m.id}>
                  {i > 0 ? <Separador /> : null}
                  <FilaMovimiento mov={m} cliente={m.cliente} hoy={hoy} onPress={() => router.push(`/movimiento/${m.id}`)} />
                </View>
              ))}
            </Hoja>
          </Aparece>
        ))
      )}
      {lista && !error ? <VerMas restan={restan} tanda={PAGINA_HISTORIAL} nombre={['movimiento', 'movimientos']} cargando={cargandoMas} onPress={() => void verMas()} /> : null}
    </Pantalla>
  );
}

function Total({ etiqueta, valor, color }: { etiqueta: string; valor: number; color: string }) {
  return (
    <Hoja className="flex-1" relleno={14}>
      <Text className="text-[12.5px] text-gris">{etiqueta}</Text>
      <Text className={`font-extra text-[18px] ${color}`} numberOfLines={1} adjustsFontSizeToFit>
        {formatearMonto(valor)}
      </Text>
    </Hoja>
  );
}
