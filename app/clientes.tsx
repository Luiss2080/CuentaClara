import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { useSesion } from '../src/auth';
import { InsigniaDias } from '../src/components/InsigniaDias';
import { Text } from '../src/components/Texto';
import { Aparece, Avatar, Aviso, BarraUso, BotonRedondo, Buscador, Cargando, Chips, EncabezadoApp, Hoja, Pantalla, Pulsa, Separador, type OpcionChip } from '../src/components/ui';
import { resumenClientes, totales, type ClienteResumen } from '../src/db/consultas';
import { diasEntre, hace } from '../src/lib/fechas';
import { formatearMonto, hoyISO } from '../src/lib/format';
import { mostrarTelefono } from '../src/lib/recordatorio';
import { colores } from '../src/theme';
import { imagenes } from '../src/ui/imagenes';
import { espacios, fuentes, neutros } from '../src/ui/tokens';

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
          <Hoja relleno={espacios.l} style={{ gap: espacios.m }}>
            <Buscador valor={busqueda} onCambiar={setBusqueda} placeholder="Buscar por nombre, teléfono o dirección" />
            <Chips opciones={opciones} valor={filtro} onCambiar={setFiltro} etiqueta="Filtrar clientes" />
            <View style={estilos.orden}>
              <Text style={estilos.ordenTexto}>Ordenar:</Text>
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
      ) : (
        <Aparece indice={1}>
          <Hoja relleno={espacios.m}>
            {visibles.map((c, i) => (
              <View key={c.id}>
                {i > 0 ? <Separador /> : null}
                <FilaCliente cliente={c} hoy={hoy} />
              </View>
            ))}
          </Hoja>
        </Aparece>
      )}
    </Pantalla>
  );
}

function FilaCliente({ cliente: c, hoy }: { cliente: ClienteResumen; hoy: string }) {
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
    <Pulsa onPress={() => router.push(`/cliente/${c.id}`)} accessibilityLabel={`${c.nombre}, ${debe ? `debe ${formatearMonto(c.saldo)}` : 'al día'}`} style={estilos.fila}>
      <Avatar nombre={c.nombre} apagado={!c.activo} />
      <View style={estilos.textos}>
        <View style={estilos.linea1}>
          <Text style={estilos.nombre} numberOfLines={1}>
            {c.nombre}
          </Text>
          <Text style={[estilos.saldo, { color: debe ? colores.deuda : colores.exito }]}>{debe ? formatearMonto(c.saldo) : 'Al día'}</Text>
        </View>
        <View style={estilos.linea1}>
          <Text style={estilos.detalle} numberOfLines={1}>
            {detalle}
          </Text>
          {debe && c.activo ? <InsigniaDias dias={c.antig.dias} /> : null}
        </View>
        {c.limite && c.activo ? <BarraUso saldo={c.saldo} limite={c.limite} alto={6} /> : null}
      </View>
    </Pulsa>
  );
}

const estilos = StyleSheet.create({
  orden: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacios.s,
    flexWrap: 'wrap',
  },
  ordenTexto: {
    fontSize: 13,
    fontFamily: fuentes.negrita,
    color: neutros.gris,
  },
  fila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacios.m,
    paddingVertical: espacios.m,
  },
  textos: { flex: 1, gap: 4 },
  linea1: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: espacios.s,
  },
  nombre: {
    flex: 1,
    fontSize: 15.5,
    fontFamily: fuentes.extra,
    color: neutros.tinta,
  },
  saldo: { fontSize: 15, fontFamily: fuentes.extra },
  detalle: { flex: 1, fontSize: 12.5, color: neutros.gris },
});
