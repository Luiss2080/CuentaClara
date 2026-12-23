import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useMemo, useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';

import { useSesion } from '../src/auth';
import { InsigniaDias } from '../src/components/InsigniaDias';
import { Text } from '../src/components/Texto';
import { useRecordar } from '../src/components/useRecordar';
import { Aparece, Avatar, Aviso, BotonRedondo, Cargando, Chips, EncabezadoApp, Hoja, Pantalla, Pulsa, Separador, TituloSeccion } from '../src/components/ui';
import { ordenarParaCobrar, resumenClientes, type ClienteResumen } from '../src/db/consultas';
import { MENSAJES } from '../src/lib/cuenta';
import { diasEntre, hace } from '../src/lib/fechas';
import { formatearMonto, hoyISO } from '../src/lib/format';
import { colores } from '../src/theme';
import { imagenes } from '../src/ui/imagenes';
import { espacios, fuentes, neutros, radios } from '../src/ui/tokens';

type Filtro = 'todos' | 'atrasados' | 'sin_recordar' | 'sin_telefono';

/** Para cobrar (HU-04): clientes con deuda, primero la más vieja, con el botón Recordar por WhatsApp. */
export default function Cobrar() {
  const db = useSQLiteContext();
  const { puede } = useSesion();
  const [lista, setLista] = useState<ClienteResumen[] | null>(null);
  const [filtro, setFiltro] = useState<Filtro>('todos');
  const hoy = hoyISO();

  const cargar = useCallback(async () => setLista(ordenarParaCobrar(await resumenClientes(db, hoyISO()))), [db]);
  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );
  const recordar = useRecordar(() => void cargar());

  const recordadoHace = (c: ClienteResumen) => (c.recordado_en ? diasEntre(c.recordado_en, hoy) : null);
  const cumple: Record<Filtro, (c: ClienteResumen) => boolean> = {
    todos: () => true,
    atrasados: (c) => c.antig.dias > 30,
    sin_recordar: (c) => {
      const d = recordadoHace(c);
      return d == null || d > 7;
    },
    sin_telefono: (c) => !c.telefono,
  };
  const visibles = useMemo(() => (lista ?? []).filter(cumple[filtro]), [lista, filtro]); // eslint-disable-line react-hooks/exhaustive-deps
  const total = (lista ?? []).reduce((s, c) => s + c.saldo, 0);

  const encabezado = (
    <EncabezadoApp
      titulo="Para cobrar"
      subtitulo={lista ? `${lista.length} clientes · ${formatearMonto(total)}` : 'Recordatorios de cobro'}
      acciones={puede('plantillas') ? <BotonRedondo icono="create-outline" etiqueta="Editar mensajes" onPress={() => router.push('/plantillas')} /> : null}
    />
  );

  return (
    <Pantalla encabezado={encabezado} barra="cobrar">
      <Aparece>
        <Hoja relleno={espacios.l} curva style={{ gap: espacios.m }}>
          <View style={estilos.intro}>
            <Image source={imagenes.ilustraciones.recordatorio} style={estilos.imagen} resizeMode="contain" accessibilityIgnoresInvertColors />
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={estilos.introTitulo}>Cobrá sin escribir cada mensaje</Text>
              <Text style={estilos.gris}>Toca Recordar: se abre WhatsApp con el nombre y el monto listos.</Text>
            </View>
          </View>
          {lista && lista.length === 0 ? null : (
            <Chips
              opciones={[
                { valor: 'todos', texto: 'Todos', contador: lista?.length },
                {
                  valor: 'atrasados',
                  texto: '+30 días',
                  contador: lista?.filter(cumple.atrasados).length,
                },
                {
                  valor: 'sin_recordar',
                  texto: 'Sin recordar esta semana',
                  contador: lista?.filter(cumple.sin_recordar).length,
                },
                {
                  valor: 'sin_telefono',
                  texto: 'Sin teléfono',
                  contador: lista?.filter(cumple.sin_telefono).length,
                },
              ]}
              valor={filtro}
              onCambiar={setFiltro}
              etiqueta="Filtrar para cobrar"
            />
          )}
        </Hoja>
      </Aparece>

      {!lista ? (
        <Cargando />
      ) : lista.length === 0 ? (
        <Aviso titulo="¡Todos al día!" mensaje="Nadie te debe: no hay recordatorios para mandar." imagen={imagenes.vacios.cobros} />
      ) : visibles.length === 0 ? (
        <Aviso titulo="Nadie en este filtro" imagen={imagenes.vacios.busqueda} />
      ) : (
        <Aparece indice={1} style={{ gap: espacios.m }}>
          <TituloSeccion titulo="Primero la deuda más vieja" subtitulo={MENSAJES.masAntiguo} />
          <Hoja relleno={espacios.m}>
            {visibles.map((c, i) => {
              const d = recordadoHace(c);
              return (
                <View key={c.id}>
                  {i > 0 ? <Separador /> : null}
                  <View style={estilos.fila}>
                    <Pulsa onPress={() => router.push(`/cliente/${c.id}`)} accessibilityLabel={`${c.nombre}, debe ${formatearMonto(c.saldo)}`} style={estilos.datos}>
                      <Avatar nombre={c.nombre} />
                      <View style={{ flex: 1, gap: 2 }}>
                        <Text style={estilos.nombre} numberOfLines={1}>
                          {c.nombre}
                        </Text>
                        <Text style={estilos.deuda}>{formatearMonto(c.saldo)}</Text>
                        <View style={estilos.meta}>
                          <InsigniaDias dias={c.antig.dias} />
                          <Text style={estilos.gris} numberOfLines={1}>
                            {!c.telefono ? 'Sin teléfono' : d == null ? 'Nunca recordado' : `Recordado ${hace(d)}`}
                          </Text>
                        </View>
                      </View>
                    </Pulsa>
                    <Pulsa onPress={() => void recordar(c)} accessibilityLabel={`Recordar a ${c.nombre}`} style={[estilos.boton, !c.telefono && estilos.botonApagado]}>
                      <Ionicons name="logo-whatsapp" size={17} color={c.telefono ? colores.blanco : neutros.gris} />
                      <Text style={[estilos.botonTexto, !c.telefono && { color: neutros.gris }]}>Recordar</Text>
                    </Pulsa>
                  </View>
                </View>
              );
            })}
          </Hoja>
        </Aparece>
      )}
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  intro: { flexDirection: 'row', alignItems: 'center', gap: espacios.m },
  imagen: { width: 104, height: 70 },
  introTitulo: {
    fontSize: 16,
    fontFamily: fuentes.extra,
    color: neutros.tinta,
  },
  gris: { fontSize: 12.5, color: neutros.gris, flexShrink: 1 },
  fila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacios.s,
    paddingVertical: espacios.s,
  },
  datos: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacios.m,
  },
  nombre: { fontSize: 15.5, fontFamily: fuentes.extra, color: neutros.tinta },
  deuda: { fontSize: 15, fontFamily: fuentes.extra, color: colores.deuda },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  boton: {
    backgroundColor: colores.secundario,
    borderRadius: radios.pildora,
    paddingHorizontal: 14,
    minHeight: 40,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  botonApagado: { backgroundColor: neutros.fondoClaro },
  botonTexto: {
    color: colores.blanco,
    fontFamily: fuentes.extra,
    fontSize: 13.5,
  },
});
