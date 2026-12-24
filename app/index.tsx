import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Image, Pressable, RefreshControl, View } from 'react-native';

import { useSesion } from '../src/auth';
import { FilaMovimiento } from '../src/components/FilaMovimiento';
import { InsigniaDias } from '../src/components/InsigniaDias';
import { Text } from '../src/components/Texto';
import { HoySemana } from '../src/components/inicio/HoySemana';
import { AccesosInicio, DatoChip, FavoritosInicio } from '../src/components/inicio/Piezas';
import { useAvisos } from '../src/components/useAvisos';
import { textoAvisoDiario } from '../src/lib/avisoDiario';
import { programarAvisoDiario } from '../src/ui/notificaciones';
import {
  Aparece,
  Avatar,
  Aviso,
  BotonRedondo,
  Cargando,
  ContadorMonto,
  EncabezadoApp,
  Hoja,
  OpcionHoja,
  Pantalla,
  Separador,
  TituloSeccion,
  useDialogos,
} from '../src/components/ui';
import {
  nombreTienda,
  ordenarParaCobrar,
  resumenClientes,
  resumenPeriodo,
  serieDias,
  totales,
  ultimosMovimientos,
  type ClienteResumen,
  type Dia,
  type MovimientoConCliente,
  type Periodo,
  type Totales,
} from '../src/db/consultas';
import { hace, saludo } from '../src/lib/fechas';
import { formatearMonto, hoyISO } from '../src/lib/format';
import { useDiseno } from '../src/ui/diseno';
import { imagenes } from '../src/ui/imagenes';
import { usePreferencias } from '../src/ui/preferencias';
import { espacios } from '../src/ui/tokens';
import { usePaleta } from '../src/ui/paleta';

type Datos = {
  tienda: string;
  totales: Totales;
  hoy: Periodo;
  semana: Dia[];
  cobrar: ClienteResumen[];
  favoritos: ClienteResumen[];
  ultimos: MovimientoConCliente[];
};

export default function Inicio() {
  const pal = usePaleta();
  const db = useSQLiteContext();
  const { usuario, salir, puede } = useSesion();
  const { confirmar } = useDialogos();
  const { ocultarMontos, avisoDiario, horaAviso } = usePreferencias();
  const { esTablet } = useDiseno();
  const { sinLeer, cargar: cargarAvisos } = useAvisos();
  const [datos, setDatos] = useState<Datos | null>(null);
  const [error, setError] = useState(false);
  const [refrescando, setRefrescando] = useState(false);
  const [verMontos, setVerMontos] = useState<boolean | null>(null);
  const hoy = hoyISO();
  const oculto = verMontos == null ? ocultarMontos : !verMontos;

  const cargar = useCallback(async () => {
    setError(false);
    try {
      const dia = hoyISO();
      const [tienda, clientes, periodo, semana, ultimos, avisos] = await Promise.all([
        nombreTienda(db),
        resumenClientes(db, dia),
        resumenPeriodo(db, dia, dia),
        serieDias(db, dia, 7),
        ultimosMovimientos(db, 5),
        cargarAvisos(),
      ]);
      // El aviso diario se reprograma con lo pendiente de hoy (sin volver a pedir permiso).
      if (avisoDiario) void programarAvisoDiario(horaAviso, textoAvisoDiario(avisos), false);
      setDatos({
        tienda,
        totales: totales(clientes),
        hoy: periodo,
        semana,
        cobrar: ordenarParaCobrar(clientes).slice(0, 3),
        favoritos: clientes.filter((c) => c.activo && c.favorito),
        ultimos,
      });
    } catch (e) {
      console.error(e);
      setError(true);
    }
  }, [db, cargarAvisos, avisoDiario, horaAviso]);

  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  if (!usuario) return null;
  const dueno = puede('ver_reportes');

  async function confirmarSalida() {
    if (
      await confirmar({
        titulo: 'Cerrar sesión',
        mensaje: '¿Quieres salir de CuentaClara? La libreta queda guardada en el teléfono.',
        icono: 'log-out-outline',
        textoAceptar: 'Salir',
      })
    )
      void salir();
  }

  const encabezado = (
    <EncabezadoApp
      titulo={usuario.nombre.split(' ')[0]}
      subtitulo={`${saludo()} · ${usuario?.rol === 'ayudante' ? 'Ayudante' : 'Dueño'}`}
      solape={36}
      altoMinimo={150}
      izquierda={
        <Pressable onPress={() => router.push('/ajustes')} accessibilityRole="button" accessibilityLabel={`Perfil de ${usuario.nombre}`} className="rounded-pildora border-[2.5px] border-white/85">
          <Avatar nombre={usuario.nombre} clave={usuario.avatar} tamano={56} />
        </Pressable>
      }
      acciones={
        <>
          <BotonRedondo icono="notifications-outline" etiqueta="Avisos" contador={sinLeer} onPress={() => router.push('/avisos')} />
          <BotonRedondo icono="log-out-outline" etiqueta="Cerrar sesión" onPress={confirmarSalida} />
        </>
      }
    />
  );

  return (
    <Pantalla
      encabezado={encabezado}
      solape={36}
      barra="inicio"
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
      {error ? (
        <Aviso
          titulo="No se pudo cargar"
          mensaje="No se pudo leer la libreta. Intenta de nuevo."
          icono="alert-circle-outline"
          accion="Reintentar"
          iconoAccion="refresh"
          onAccion={() => void cargar()}
        />
      ) : !datos ? (
        <Cargando filas={3} />
      ) : (
        <>
          {/* Resumen principal, como el saldo de CrucePass */}
          <Aparece>
            <Hoja relleno={espacios.xl} curva className="gap-m">
              <View className="flex-row items-center gap-m">
                {/* Image en web necesita medidas en style. */}
                <Image source={imagenes.logo} style={{ width: 56, height: 56, borderRadius: 16 }} accessibilityIgnoresInvertColors />
                <View className="flex-1">
                  <Text className="font-extra text-[19px] text-tinta" numberOfLines={1}>
                    {datos.tienda}
                  </Text>
                  <Text className="text-[14px] text-gris">Te deben en total</Text>
                </View>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={oculto ? 'Mostrar montos' : 'Ocultar montos'}
                  onPress={() => setVerMontos(oculto)}
                  hitSlop={8}
                  className="h-11 w-11 items-center justify-center rounded-pildora bg-marca-suave"
                >
                  <Ionicons name={oculto ? 'eye-off' : 'eye'} size={21} color={pal.acento} />
                </Pressable>
              </View>
              <ContadorMonto valor={datos.totales.teDeben} oculto={oculto} className="font-extra text-[42px] tracking-[-1px] text-tinta" adjustsFontSizeToFit numberOfLines={1} />
              <View className="flex-row gap-s">
                <DatoChip icono="people" etiqueta="Con deuda" valor={datos.totales.clientes ? `${datos.totales.conDeuda} de ${datos.totales.clientes}` : 'Sin clientes'} />
                <DatoChip icono="alarm" etiqueta="Más de 30 días" valor={`${datos.totales.atrasados} ${datos.totales.atrasados === 1 ? 'cliente' : 'clientes'}`} alerta={datos.totales.atrasados > 0} />
              </View>
            </Hoja>
          </Aparece>

          {/* Accesos rápidos: deslizables en celular, en fila en tablet */}
          <Aparece indice={1}>
            <AccesosInicio dueno={dueno} esTablet={esTablet} />
          </Aparece>

          {datos.totales.clientes === 0 ? (
            <Aparece indice={2}>
              <Aviso
                titulo="Tu libreta está vacía"
                mensaje="Agrega a tus clientes del barrio para empezar a anotar lo que llevan fiado."
                imagen={imagenes.vacios.clientes}
                accion="Agregar cliente"
                iconoAccion="person-add"
                onAccion={() => router.push('/cliente')}
              />
            </Aparece>
          ) : (
            <>
              {/* Favoritos */}
              <Aparece indice={2} className="gap-m">
                <TituloSeccion titulo="Favoritos" subtitulo="Tus clientes de siempre" accion="Clientes" onAccion={() => router.push('/clientes')} />
                <FavoritosInicio favoritos={datos.favoritos} oculto={oculto} />
              </Aparece>

              <HoySemana hoy={hoy} periodo={datos.hoy} totales={datos.totales} semana={datos.semana} oculto={oculto} dueno={dueno} esTablet={esTablet} />

              <View className={esTablet ? 'flex-row items-start gap-l' : 'gap-l'}>
                {/* Para cobrar */}
                <Aparece indice={5} className={`gap-m ${esTablet ? 'flex-1' : ''}`}>
                  <TituloSeccion titulo="Para cobrar" subtitulo="Primero la deuda más vieja" accion="Ver todos" onAccion={() => router.push('/cobrar')} />
                  {datos.cobrar.length === 0 ? (
                    <Aviso titulo="Todos al día" mensaje="Nadie te debe por ahora." imagen={imagenes.vacios.cobros} />
                  ) : (
                    <Hoja relleno={espacios.m}>
                      {datos.cobrar.map((c, i) => (
                        <View key={c.id}>
                          {i > 0 ? <Separador /> : null}
                          <OpcionHoja
                            icono="person"
                            inicio={<Avatar nombre={c.nombre} />}
                            texto={c.nombre}
                            detalle={`Debe ${oculto ? '•••' : formatearMonto(c.saldo)} · desde ${hace(c.antig.dias)}`}
                            derecha={<InsigniaDias dias={c.antig.dias} />}
                            onPress={() => router.push(`/cliente/${c.id}`)}
                          />
                        </View>
                      ))}
                    </Hoja>
                  )}
                </Aparece>

                {/* Últimos movimientos */}
                <Aparece indice={6} className={`gap-m ${esTablet ? 'flex-1' : ''}`}>
                  <TituloSeccion titulo="Últimos movimientos" accion="Historial" onAccion={() => router.push('/historial')} />
                  {datos.ultimos.length === 0 ? (
                    <Aviso
                      titulo="Todavía no hay movimientos"
                      mensaje="Anota el primer fiado con el botón Fiar."
                      imagen={imagenes.vacios.movimientos}
                      accion="Anotar fiado"
                      iconoAccion="cart"
                      onAccion={() => router.push('/fiado')}
                    />
                  ) : (
                    <Hoja relleno={espacios.m}>
                      {datos.ultimos.map((m, i) => (
                        <View key={m.id}>
                          {i > 0 ? <Separador /> : null}
                          <FilaMovimiento mov={m} cliente={m.cliente} hoy={hoy} onPress={() => router.push(`/movimiento/${m.id}`)} />
                        </View>
                      ))}
                    </Hoja>
                  )}
                </Aparece>
              </View>
            </>
          )}
        </>
      )}
    </Pantalla>
  );
}
