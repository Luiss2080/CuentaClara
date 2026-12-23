import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useMemo, useState } from 'react';
import { View } from 'react-native';

import { useSesion } from '../src/auth';
import { InsigniaDias } from '../src/components/InsigniaDias';
import { Text } from '../src/components/Texto';
import { Aparece, Avatar, Aviso, BarraUso, BotonRedondo, Buscador, Cargando, Chips, EncabezadoApp, Hoja, Pantalla, Pulsa, Separador, useDialogos, type OpcionChip } from '../src/components/ui';
import { cambiarFavorito, resumenClientes, totales, type ClienteResumen } from '../src/db/consultas';
import { diasEntre, hace } from '../src/lib/fechas';
import { formatearMonto, hoyISO } from '../src/lib/format';
import { mostrarTelefono } from '../src/lib/recordatorio';
import { colores } from '../src/theme';
import { anchoCelda, useDiseno } from '../src/ui/diseno';
import { imagenes } from '../src/ui/imagenes';
import { espacios } from '../src/ui/tokens';

/** Clientes que se dibujan por tanda. */
const TANDA = 60;

type Filtro = 'todos' | 'deuda' | 'atrasados' | 'limite' | 'aldia' | 'archivados';
type Orden = 'nombre' | 'saldo' | 'antiguedad';

const CUMPLE: Record<Filtro, (c: ClienteResumen) => boolean> = {
  todos: (c) => !!c.activo,
  deuda: (c) => !!c.activo && c.saldo > 0,
  atrasados: (c) => !!c.activo && c.saldo > 0 && c.antig.dias > 30,
  limite: (c) => !!c.activo && c.nivel === 'excedido',
  aldia: (c) => !!c.activo && c.saldo <= 0,
  archivados: (c) => !c.activo,
};

/** Normaliza para buscar sin importar tildes ni mayúsculas. */
const normalizar = (t: string) =>
  t
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

/** Lista de clientes (HU-01): buscador, filtros, orden, saldo y uso del límite (HU-02). */
export default function Clientes() {
  const db = useSQLiteContext();
  const { puede } = useSesion();
  const [lista, setLista] = useState<ClienteResumen[] | null>(null);
  const [error, setError] = useState(false);
  const [busqueda, setBusqueda] = useState('');
  const [filtro, setFiltro] = useState<Filtro>('todos');
  const [orden, setOrden] = useState<Orden>('nombre');
  const { esTablet, columnas, anchoUtil } = useDiseno();
  const { opciones: abrirOpciones, toast } = useDialogos();
  const hoy = hoyISO();

  const cargar = useCallback(async () => {
    setError(false);
    try {
      setLista(await resumenClientes(db, hoyISO()));
    } catch (e) {
      console.error(e);
      setError(true);
    }
  }, [db]);

  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  function menu(c: ClienteResumen) {
    abrirOpciones(c.nombre, [
      { icono: 'person', texto: 'Ver ficha', onPress: () => router.push(`/cliente/${c.id}`) },
      ...(c.activo ? [{ icono: 'cart' as const, texto: 'Anotar fiado', onPress: () => router.push({ pathname: '/fiado', params: { cliente: String(c.id) } }) }] : []),
      ...(c.saldo > 0 ? [{ icono: 'cash' as const, texto: 'Registrar abono', onPress: () => router.push({ pathname: '/abono', params: { cliente: String(c.id) } }) }] : []),
      {
        icono: c.favorito ? 'star-outline' : 'star',
        texto: c.favorito ? 'Quitar de favoritos' : 'Marcar como favorito',
        onPress: () =>
          void cambiarFavorito(db, c.id, !c.favorito).then(async () => {
            await cargar();
            toast({
              texto: c.favorito ? 'Quitado de favoritos' : 'Agregado a favoritos',
              icono: 'star',
              accion: { texto: 'Deshacer', onPress: () => void cambiarFavorito(db, c.id, !!c.favorito).then(cargar) },
            });
          }),
      },
    ]);
  }

  const visibles = useMemo(() => {
    if (!lista) return [];
    const q = normalizar(busqueda.trim());
    const filtrados = lista.filter((c) => CUMPLE[filtro](c) && (!q || normalizar(c.nombre).includes(q) || (c.telefono ?? '').includes(q) || normalizar(c.direccion ?? '').includes(q)));
    const porOrden: Record<Orden, (a: ClienteResumen, b: ClienteResumen) => number> = {
      nombre: (a, b) => a.nombre.localeCompare(b.nombre, 'es'),
      saldo: (a, b) => b.saldo - a.saldo,
      antiguedad: (a, b) => b.antig.dias - a.antig.dias || b.saldo - a.saldo,
    };
    return filtrados.sort(porOrden[orden]);
  }, [lista, busqueda, filtro, orden]);

  // Con libretas grandes se dibujan los clientes de a tandas para que la lista siga fluida.
  const [cuantos, setCuantos] = useState(TANDA);
  const [claveLista, setClaveLista] = useState('');
  const clave = `${busqueda}|${filtro}|${orden}`;
  if (clave !== claveLista) {
    setClaveLista(clave);
    setCuantos(TANDA);
  }
  const mostrados = visibles.slice(0, cuantos);
  const restan = visibles.length - mostrados.length;
  const verMas =
    restan > 0 ? (
      <Pulsa
        onPress={() => setCuantos((n) => n + TANDA)}
        accessibilityLabel={`Ver ${Math.min(TANDA, restan)} clientes más`}
        className="mt-m min-h-[48px] flex-row items-center justify-center gap-s self-center rounded-pildora border-[1.5px] border-marca bg-superficie px-xl"
      >
        <Ionicons name="chevron-down" size={18} color={colores.secundario} />
        <Text className="font-extra text-[14px] text-marca-secundario">
          Ver más ({restan} {restan === 1 ? 'cliente' : 'clientes'})
        </Text>
      </Pulsa>
    ) : null;

  const t = lista ? totales(lista) : null;
  const contar = (f: Filtro) => (lista ? lista.filter(CUMPLE[f]).length : undefined);
  const opciones: OpcionChip<Filtro>[] = [
    { valor: 'todos', texto: 'Todos', contador: contar('todos') },
    { valor: 'deuda', texto: 'Con deuda', contador: contar('deuda') },
    { valor: 'atrasados', texto: '+30 días', contador: contar('atrasados') },
    { valor: 'limite', texto: 'Sobre el límite', contador: contar('limite') },
    { valor: 'aldia', texto: 'Al día', contador: contar('aldia') },
    {
      valor: 'archivados',
      texto: 'Archivados',
      contador: contar('archivados'),
    },
  ];

  const encabezado = (
    <EncabezadoApp
      titulo="Clientes"
      subtitulo={t ? `${t.clientes} clientes · te deben ${formatearMonto(t.teDeben)}` : 'Tu libreta del barrio'}
      acciones={puede('alta_cliente') ? <BotonRedondo icono="person-add" etiqueta="Nuevo cliente" onPress={() => router.push('/cliente')} /> : null}
    />
  );

  return (
    <Pantalla encabezado={encabezado} barra="clientes">
      {lista && lista.length === 0 ? null : (
        <Aparece>
          <Hoja relleno={espacios.l} className="gap-m">
            <Buscador valor={busqueda} onCambiar={setBusqueda} placeholder="Buscar por nombre, teléfono o dirección" />
            <Chips opciones={opciones} valor={filtro} onCambiar={setFiltro} etiqueta="Filtrar clientes" />
            <View className="flex-row items-center gap-s flex-wrap">
              <Text className="text-[13px] font-negrita text-gris">Ordenar:</Text>
              <Chips
                opciones={[
                  { valor: 'nombre', texto: 'A-Z', icono: 'text' },
                  { valor: 'saldo', texto: 'Deuda', icono: 'cash' },
                  { valor: 'antiguedad', texto: 'Antigüedad', icono: 'time' },
                ]}
                valor={orden}
                onCambiar={setOrden}
                etiqueta="Ordenar clientes"
              />
            </View>
          </Hoja>
        </Aparece>
      )}

      {error ? (
        <Aviso titulo="No se pudo cargar" mensaje="Intenta de nuevo." icono="alert-circle-outline" accion="Reintentar" iconoAccion="refresh" onAccion={() => void cargar()} />
      ) : !lista ? (
        <Cargando />
      ) : lista.length === 0 ? (
        <Aviso
          titulo="Todavía no hay clientes"
          mensaje="Agrega a los vecinos que te compran fiado: nombre, celular y, si quieres, un límite de crédito."
          imagen={imagenes.vacios.clientes}
          accion="Agregar cliente"
          iconoAccion="person-add"
          onAccion={() => router.push('/cliente')}
        />
      ) : visibles.length === 0 ? (
        <Aviso titulo="Sin resultados" mensaje={busqueda ? `No hay clientes que coincidan con «${busqueda}».` : 'Ningún cliente cumple este filtro.'} imagen={imagenes.vacios.busqueda} />
      ) : esTablet ? (
        // En tablet, una tarjeta por cliente en 2 o 3 columnas.
        <View>
          <View className="flex-row flex-wrap gap-m">
            {mostrados.map((c, i) => (
              <Aparece key={c.id} indice={i % TANDA} style={{ width: anchoCelda(anchoUtil, columnas, 12) }}>
                <Hoja relleno={espacios.m}>
                  <FilaCliente cliente={c} hoy={hoy} onMenu={() => menu(c)} />
                </Hoja>
              </Aparece>
            ))}
          </View>
          {verMas}
        </View>
      ) : (
        <Aparece indice={1}>
          <Hoja relleno={espacios.m}>
            {mostrados.map((c, i) => (
              <View key={c.id}>
                {i > 0 ? <Separador /> : null}
                <FilaCliente cliente={c} hoy={hoy} onMenu={() => menu(c)} />
              </View>
            ))}
          </Hoja>
          {verMas}
        </Aparece>
      )}
    </Pantalla>
  );
}

function FilaCliente({ cliente: c, hoy, onMenu }: { cliente: ClienteResumen; hoy: string; onMenu: () => void }) {
  const debe = c.saldo > 0;
  const detalle = !c.activo
    ? 'Archivado'
    : debe
      ? `Deuda desde ${hace(c.antig.dias)}${c.sinConfirmar ? ` · ${c.sinConfirmar} sin confirmar` : ''}`
      : c.ultimo
        ? `Último movimiento ${hace(diasEntre(c.ultimo, hoy))}`
        : c.telefono
          ? mostrarTelefono(c.telefono)
          : 'Sin movimientos';
  return (
    <Pulsa
      onPress={() => router.push(`/cliente/${c.id}`)}
      onLongPress={onMenu}
      accessibilityHint="Mantén presionado para ver más opciones"
      accessibilityLabel={`${c.nombre}, ${debe ? `debe ${formatearMonto(c.saldo)}` : 'al día'}`}
      className="flex-row items-center gap-m py-m"
    >
      <Avatar nombre={c.nombre} apagado={!c.activo} />
      <View className="flex-1 gap-[4px]">
        <View className="flex-row items-center justify-between gap-s">
          <Text className="flex-1 text-[15.5px] font-extra text-tinta" numberOfLines={1}>
            {c.nombre}
          </Text>
          {c.favorito ? <Ionicons name="star" size={15} color={colores.dorado} accessibilityLabel="Favorito" /> : null}
          <Text className={`text-[15px] font-extra ${debe ? 'text-deuda' : 'text-exito'}`}>{debe ? formatearMonto(c.saldo) : 'Al día'}</Text>
        </View>
        <View className="flex-row items-center justify-between gap-s">
          <Text className="flex-1 text-[12.5px] text-gris" numberOfLines={1}>
            {detalle}
          </Text>
          {debe && c.activo ? <InsigniaDias dias={c.antig.dias} /> : null}
        </View>
        {c.limite && c.activo ? <BarraUso saldo={c.saldo} limite={c.limite} alto={6} /> : null}
      </View>
    </Pulsa>
  );
}
