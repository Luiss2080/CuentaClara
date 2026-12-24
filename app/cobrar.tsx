import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useMemo, useState } from 'react';
import { Image, View } from 'react-native';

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
import { espacios } from '../src/ui/tokens';
import { usePaleta } from '../src/ui/paleta';

type Filtro = 'todos' | 'atrasados' | 'sin_recordar' | 'sin_telefono';

/** Para cobrar (HU-04): clientes con deuda, primero la más vieja, con el botón Recordar por WhatsApp. */
export default function Cobrar() {
  const pal = usePaleta();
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
        <Hoja relleno={espacios.l} curva className="gap-m">
          <View className="flex-row items-center gap-m">
            <Image source={imagenes.ilustraciones.recordatorio} style={{ width: 104, height: 70 }} resizeMode="contain" accessibilityIgnoresInvertColors />
            <View className="flex-1 gap-[4px]">
              <Text className="text-[16px] font-extra text-tinta">Cobra sin escribir cada mensaje</Text>
              <Text className="text-[12.5px] text-gris shrink">Toca Recordar: se abre WhatsApp con el nombre y el monto listos.</Text>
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
        <Aparece indice={1} className="gap-m">
          <TituloSeccion titulo="Primero la deuda más vieja" subtitulo={MENSAJES.masAntiguo} />
          <Hoja relleno={espacios.m}>
            {visibles.map((c, i) => {
              const d = recordadoHace(c);
              return (
                <View key={c.id}>
                  {i > 0 ? <Separador /> : null}
                  <View className="flex-row items-center gap-s py-s">
                    <Pulsa onPress={() => router.push(`/cliente/${c.id}`)} accessibilityLabel={`${c.nombre}, debe ${formatearMonto(c.saldo)}`} className="flex-1 flex-row items-center gap-m">
                      <Avatar nombre={c.nombre} />
                      <View className="flex-1 gap-[2px]">
                        <Text className="text-[15.5px] font-extra text-tinta" numberOfLines={1}>
                          {c.nombre}
                        </Text>
                        <Text className="text-[15px] font-extra text-deuda dark:text-deuda-claro">{formatearMonto(c.saldo)}</Text>
                        <View className="flex-row items-center gap-[6px]">
                          <InsigniaDias dias={c.antig.dias} />
                          <Text className="text-[12.5px] text-gris shrink" numberOfLines={1}>
                            {!c.telefono ? 'Sin teléfono' : d == null ? 'Nunca recordado' : `Recordado ${hace(d)}`}
                          </Text>
                        </View>
                      </View>
                    </Pulsa>
                    <Pulsa
                      onPress={() => void recordar(c)}
                      accessibilityLabel={`Recordar a ${c.nombre}`}
                      className={`rounded-pildora px-[14px] min-h-[40px] flex-row items-center gap-[6px] ${!c.telefono ? 'bg-fondo' : 'bg-marca-secundario'}`}
                    >
                      <Ionicons name="logo-whatsapp" size={17} color={c.telefono ? colores.blanco : pal.gris} />
                      <Text className={`text-white font-extra text-[13.5px] ${!c.telefono ? 'text-gris' : ''}`}>Recordar</Text>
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
