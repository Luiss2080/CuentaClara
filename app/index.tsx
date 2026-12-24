import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Image, Pressable, RefreshControl, ScrollView, View } from 'react-native';

import { useSesion } from '../src/auth';
import { FilaMovimiento } from '../src/components/FilaMovimiento';
import { InsigniaDias } from '../src/components/InsigniaDias';
import { Text } from '../src/components/Texto';
import { useAvisos } from '../src/components/useAvisos';
import { textoAvisoDiario } from '../src/lib/avisoDiario';
import { programarAvisoDiario } from '../src/ui/notificaciones';
import {
  AccesoRapido,
  Aparece,
  Avatar,
  Aviso,
  BarrasDobles,
  BotonRedondo,
  Cargando,
  ContadorMonto,
  EncabezadoApp,
  Hoja,
  IconoMarca,
  Leyenda,
  OpcionHoja,
  Pantalla,
  Pulsa,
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
import { hace, inicialDia, saludo } from '../src/lib/fechas';
import { formatearMonto, hoyISO, montoCorto } from '../src/lib/format';
import { colores } from '../src/theme';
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

  const accesos = (
    <>
      <AccesoRapido icono="cart" titulo="Fiar" detalle="anotar lo que lleva" onPress={() => router.push('/fiado')} />
      <AccesoRapido icono="cash" titulo="Abonar" detalle="registrar un pago" onPress={() => router.push('/abono')} />
      <AccesoRapido icono="receipt" titulo="Historial" detalle="con filtros" onPress={() => router.push('/historial')} />
      {esTablet || !dueno ? <AccesoRapido icono="logo-whatsapp" titulo="Recordar" detalle="a los que deben" onPress={() => router.push('/cobrar')} /> : null}
      {dueno ? <AccesoRapido icono="stats-chart" titulo="Estadísticas" detalle="gráficos del mes" onPress={() => router.push('/estadisticas')} /> : null}
    </>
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
            {esTablet ? (
              <View className="flex-row gap-m">{accesos}</View>
            ) : (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} className="-mx-l" contentContainerClassName="gap-m px-l py-xs">
                <View className="w-[118px]">
                  <AccesoRapido icono="cart" titulo="Fiar" detalle="anotar lo que lleva" onPress={() => router.push('/fiado')} />
                </View>
                <View className="w-[118px]">
                  <AccesoRapido icono="cash" titulo="Abonar" detalle="registrar un pago" onPress={() => router.push('/abono')} />
                </View>
                <View className="w-[118px]">
                  <AccesoRapido icono="receipt" titulo="Historial" detalle="con filtros" onPress={() => router.push('/historial')} />
                </View>
                {dueno ? (
                  <View className="w-[118px]">
                    <AccesoRapido icono="stats-chart" titulo="Estadísticas" detalle="gráficos" onPress={() => router.push('/estadisticas')} />
                  </View>
                ) : null}
                <View className="w-[118px]">
                  <AccesoRapido icono="logo-whatsapp" titulo="Recordar" detalle="a los que deben" onPress={() => router.push('/cobrar')} />
                </View>
                {dueno ? (
                  <View className="w-[118px]">
                    <AccesoRapido icono="bar-chart" titulo="Reporte" detalle="antigüedad" onPress={() => router.push('/reportes')} />
                  </View>
                ) : null}
              </ScrollView>
            )}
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
                {datos.favoritos.length === 0 ? (
                  <Hoja relleno={espacios.l}>
                    <View className="flex-row items-center gap-m">
                      <Image source={imagenes.vacios.favoritos} style={{ width: 64, height: 64 }} resizeMode="contain" accessibilityIgnoresInvertColors />
                      <Text className="flex-1 text-[13.5px] leading-[19px] text-gris">Marca con la estrella a los que vienen seguido, desde su ficha, y aparecen aquí para fiarles con un toque.</Text>
                    </View>
                  </Hoja>
                ) : (
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} className="-mx-l" contentContainerClassName="gap-m px-l py-xs">
                    {datos.favoritos.map((c, i) => (
                      <Aparece key={c.id} indice={i}>
                        <Pulsa
                          onPress={() => router.push(`/cliente/${c.id}`)}
                          accessibilityLabel={`${c.nombre}, ${c.saldo > 0 ? `debe ${formatearMonto(c.saldo)}` : 'al día'}`}
                          className="w-[104px] items-center gap-xs rounded-tarjeta bg-superficie px-s py-m shadow-tarjeta"
                        >
                          <Avatar nombre={c.nombre} tamano={48} />
                          <Text className="text-center font-extra text-[13.5px] text-tinta" numberOfLines={1}>
                            {c.nombre.split(' ')[0]}
                          </Text>
                          <Text className={`text-[12px] font-negrita ${c.saldo > 0 ? 'text-deuda dark:text-deuda-claro' : 'text-exito dark:text-exito-claro'}`} numberOfLines={1}>
                            {oculto ? '•••' : c.saldo > 0 ? montoCorto(c.saldo) : 'Al día'}
                          </Text>
                        </Pulsa>
                      </Aparece>
                    ))}
                  </ScrollView>
                )}
              </Aparece>

              <View className={esTablet ? 'flex-row items-start gap-l' : 'gap-l'}>
                {/* Hoy */}
                <Aparece indice={3} className={`gap-m ${esTablet ? 'flex-1' : ''}`}>
                  <View className="flex-row items-center gap-m">
                    <IconoMarca icono="today" tamano={46} />
                    <View className="flex-1">
                      <Text className="font-extra text-[20px] text-tinta">Hoy en la tienda</Text>
                      <Text className="text-[13.5px] text-gris">Lo que se fió y lo que se cobró</Text>
                    </View>
                  </View>
                  <Hoja relleno={espacios.l} curva>
                    <View className="flex-row gap-m">
                      <Estadistica icono="cart" valor={oculto ? '•••' : formatearMonto(datos.hoy.fiado)} etiqueta={`fiado · ${datos.hoy.fiados}`} />
                      <Estadistica icono="cash" valor={oculto ? '•••' : formatearMonto(datos.hoy.cobrado)} etiqueta={`cobrado · ${datos.hoy.abonos}`} oscuro />
                    </View>
                    <View className="my-m h-px bg-linea" />
                    <View className="flex-row gap-m">
                      <Estadistica icono="time" valor={String(datos.totales.sinConfirmar)} etiqueta="sin confirmar" oscuro />
                      <Estadistica icono="speedometer" valor={String(datos.totales.sobreLimite)} etiqueta="sobre el límite" />
                    </View>
                  </Hoja>
                </Aparece>

                {/* Semana */}
                <Aparece indice={4} className={esTablet ? 'flex-1' : undefined}>
                  <Hoja relleno={espacios.l} className="gap-m">
                    <TituloSeccion titulo="Últimos 7 días" subtitulo="Fiado y cobrado por día" accion={dueno ? 'Estadísticas' : undefined} onAccion={() => router.push('/estadisticas')} />
                    <BarrasDobles
                      alto={96}
                      datos={datos.semana.map((d) => ({ etiqueta: inicialDia(d.fecha), a: d.fiado, b: d.cobrado, resaltada: d.fecha === hoy }))}
                      describir={(d) => `${d.etiqueta}: fiado ${formatearMonto(d.a)}, cobrado ${formatearMonto(d.b)}`}
                    />
                    <View className="flex-row justify-center gap-l">
                      <Leyenda color={pal.deuda} texto={`Fiado ${oculto ? '•••' : montoCorto(datos.semana.reduce((s, d) => s + d.fiado, 0))}`} />
                      <Leyenda color={colores.primario} texto={`Cobrado ${oculto ? '•••' : montoCorto(datos.semana.reduce((s, d) => s + d.cobrado, 0))}`} />
                    </View>
                  </Hoja>
                </Aparece>
              </View>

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

function DatoChip({ icono, etiqueta, valor, alerta }: { icono: keyof typeof Ionicons.glyphMap; etiqueta: string; valor: string; alerta?: boolean }) {
  const pal = usePaleta();
  return (
    <View className="flex-1 flex-row items-center gap-s rounded-pildora bg-fondo px-[14px] py-[10px]" accessible accessibilityLabel={`${etiqueta}: ${valor}`}>
      <Ionicons name={icono} size={20} color={alerta ? pal.deuda : pal.acento} />
      <View className="shrink">
        <Text className="text-[12px] text-gris" numberOfLines={1}>
          {etiqueta}
        </Text>
        <Text className="font-extra text-[14.5px] text-tinta" numberOfLines={1}>
          {valor}
        </Text>
      </View>
    </View>
  );
}

function Estadistica({ icono, valor, etiqueta, oscuro }: { icono: keyof typeof Ionicons.glyphMap; valor: string; etiqueta: string; oscuro?: boolean }) {
  return (
    <View className="flex-1 flex-row items-center gap-m" accessible accessibilityLabel={`${valor} ${etiqueta}`}>
      <IconoMarca icono={icono} tamano={44} variante={oscuro ? 'oscuro' : 'marca'} />
      <View className="shrink">
        <Text className="font-extra text-[18px] text-tinta" numberOfLines={1} adjustsFontSizeToFit>
          {valor}
        </Text>
        <Text className="text-[13px] text-gris" numberOfLines={1}>
          {etiqueta}
        </Text>
      </View>
    </View>
  );
}
