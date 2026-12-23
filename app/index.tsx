import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Image, RefreshControl, StyleSheet, View } from 'react-native';

import { useSesion } from '../src/auth';
import { FilaMovimiento } from '../src/components/FilaMovimiento';
import { InsigniaDias } from '../src/components/InsigniaDias';
import { Text } from '../src/components/Texto';
import {
  AccesoRapido,
  Aparece,
  Avatar,
  Aviso,
  BotonRedondo,
  Cargando,
  EncabezadoApp,
  FondoDegradado,
  Hoja,
  IconoMarca,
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
import { hace, inicialDia, saludo } from '../src/lib/fechas';
import { formatearMonto, hoyISO, montoCorto } from '../src/lib/format';
import { colores } from '../src/theme';
import { imagenes } from '../src/ui/imagenes';
import { degradados, espacios, fuentes, neutros, radios } from '../src/ui/tokens';

type Datos = {
  tienda: string;
  totales: Totales;
  hoy: Periodo;
  semana: Dia[];
  cobrar: ClienteResumen[];
  ultimos: MovimientoConCliente[];
};

export default function Inicio() {
  const db = useSQLiteContext();
  const { usuario, salir, puede } = useSesion();
  const { confirmar } = useDialogos();
  const [datos, setDatos] = useState<Datos | null>(null);
  const [error, setError] = useState(false);
  const [refrescando, setRefrescando] = useState(false);
  const hoy = hoyISO();

  const cargar = useCallback(async () => {
    setError(false);
    try {
      const dia = hoyISO();
      const [tienda, clientes, periodo, semana, ultimos] = await Promise.all([
        nombreTienda(db),
        resumenClientes(db, dia),
        resumenPeriodo(db, dia, dia),
        serieDias(db, dia, 7),
        ultimosMovimientos(db, 5),
      ]);
      setDatos({
        tienda,
        totales: totales(clientes),
        hoy: periodo,
        semana,
        cobrar: ordenarParaCobrar(clientes).slice(0, 3),
        ultimos,
      });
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
        <View style={estilos.avatar} accessibilityLabel={`Usuario ${usuario.nombre}`}>
          <Text style={estilos.avatarTexto}>{usuario.nombre.trim().charAt(0).toUpperCase()}</Text>
        </View>
      }
      acciones={
        <>
          <BotonRedondo icono="refresh" etiqueta="Actualizar" onPress={() => void cargar()} />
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
          tintColor={colores.secundario}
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
            <Hoja relleno={espacios.xl} curva style={{ gap: espacios.m }}>
              <View style={estilos.resumenTop}>
                <Image source={imagenes.logo} style={estilos.logo} accessibilityIgnoresInvertColors />
                <View style={{ flex: 1 }}>
                  <Text style={estilos.marca} numberOfLines={1}>
                    {datos.tienda}
                  </Text>
                  <Text style={estilos.marcaSub}>Te deben en total</Text>
                </View>
              </View>
              <Text style={estilos.grande} adjustsFontSizeToFit numberOfLines={1}>
                {formatearMonto(datos.totales.teDeben)}
              </Text>
              <View style={estilos.chips}>
                <DatoChip icono="people" etiqueta="Con deuda" valor={datos.totales.clientes ? `${datos.totales.conDeuda} de ${datos.totales.clientes}` : 'Sin clientes'} />
                <DatoChip icono="alarm" etiqueta="Más de 30 días" valor={`${datos.totales.atrasados} ${datos.totales.atrasados === 1 ? 'cliente' : 'clientes'}`} alerta={datos.totales.atrasados > 0} />
              </View>
            </Hoja>
          </Aparece>

          {/* Accesos rápidos */}
          <Aparece indice={1} style={estilos.accesos}>
            <AccesoRapido icono="cart" titulo="Fiar" detalle="anotar lo que lleva" onPress={() => router.push('/fiado')} />
            <AccesoRapido icono="cash" titulo="Abonar" detalle="registrar un pago" onPress={() => router.push('/abono')} />
            {dueno ? (
              <AccesoRapido icono="bar-chart" titulo="Reporte" detalle="antigüedad" onPress={() => router.push('/reportes')} />
            ) : (
              <AccesoRapido icono="logo-whatsapp" titulo="Recordar" detalle="a los que deben" onPress={() => router.push('/cobrar')} />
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
              {/* Hoy */}
              <Aparece indice={2} style={{ gap: espacios.m }}>
                <View style={estilos.seccion}>
                  <IconoMarca icono="today" tamano={46} />
                  <View style={{ flex: 1 }}>
                    <Text style={estilos.seccionTitulo}>Hoy en la tienda</Text>
                    <Text style={estilos.seccionSub}>Lo que se fió y lo que se cobró</Text>
                  </View>
                </View>
                <Hoja relleno={espacios.l} curva>
                  <View style={estilos.fila2}>
                    <Estadistica icono="cart" valor={formatearMonto(datos.hoy.fiado)} etiqueta={`fiado · ${datos.hoy.fiados}`} />
                    <Estadistica icono="cash" valor={formatearMonto(datos.hoy.cobrado)} etiqueta={`cobrado · ${datos.hoy.abonos}`} oscuro />
                  </View>
                  <View style={estilos.linea} />
                  <View style={estilos.fila2}>
                    <Estadistica icono="time" valor={String(datos.totales.sinConfirmar)} etiqueta="sin confirmar" oscuro />
                    <Estadistica icono="speedometer" valor={String(datos.totales.sobreLimite)} etiqueta="sobre el límite" />
                  </View>
                </Hoja>
              </Aparece>

              {/* Semana */}
              <Aparece indice={3}>
                <Hoja relleno={espacios.l} style={{ gap: espacios.m }}>
                  <TituloSeccion titulo="Últimos 7 días" subtitulo="Fiado y cobrado por día" accion={dueno ? 'Reporte' : undefined} onAccion={() => router.push('/reportes')} />
                  <Grafico dias={datos.semana} hoy={hoy} />
                </Hoja>
              </Aparece>

              {/* Para cobrar */}
              <Aparece indice={4} style={{ gap: espacios.m }}>
                <TituloSeccion titulo="Para cobrar" subtitulo="Primero la deuda más vieja" accion="Ver todos" onAccion={() => router.push('/cobrar')} />
                {datos.cobrar.length === 0 ? (
                  <Aviso titulo="¡Todos al día!" mensaje="Nadie te debe por ahora." imagen={imagenes.vacios.cobros} />
                ) : (
                  <Hoja relleno={espacios.m}>
                    {datos.cobrar.map((c, i) => (
                      <View key={c.id}>
                        {i > 0 ? <Separador /> : null}
                        <OpcionHoja
                          icono="person"
                          inicio={<Avatar nombre={c.nombre} />}
                          texto={c.nombre}
                          detalle={`Debe ${formatearMonto(c.saldo)} · desde ${hace(c.antig.dias)}`}
                          derecha={<InsigniaDias dias={c.antig.dias} />}
                          onPress={() => router.push(`/cliente/${c.id}`)}
                        />
                      </View>
                    ))}
                  </Hoja>
                )}
              </Aparece>

              {/* Últimos movimientos */}
              <Aparece indice={5} style={{ gap: espacios.m }}>
                <TituloSeccion titulo="Últimos movimientos" accion="Clientes" onAccion={() => router.push('/clientes')} />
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
            </>
          )}
        </>
      )}
    </Pantalla>
  );
}

function DatoChip({ icono, etiqueta, valor, alerta }: { icono: keyof typeof Ionicons.glyphMap; etiqueta: string; valor: string; alerta?: boolean }) {
  return (
    <View style={estilos.chip} accessible accessibilityLabel={`${etiqueta}: ${valor}`}>
      <Ionicons name={icono} size={20} color={alerta ? colores.deuda : colores.secundario} />
      <View style={{ flexShrink: 1 }}>
        <Text style={estilos.chipEtiqueta} numberOfLines={1}>
          {etiqueta}
        </Text>
        <Text style={estilos.chipValor} numberOfLines={1}>
          {valor}
        </Text>
      </View>
    </View>
  );
}

function Estadistica({ icono, valor, etiqueta, oscuro }: { icono: keyof typeof Ionicons.glyphMap; valor: string; etiqueta: string; oscuro?: boolean }) {
  return (
    <View style={estilos.estadistica} accessible accessibilityLabel={`${valor} ${etiqueta}`}>
      <IconoMarca icono={icono} tamano={44} variante={oscuro ? 'oscuro' : 'marca'} />
      <View style={{ flexShrink: 1 }}>
        <Text style={estilos.estadisticaValor} numberOfLines={1} adjustsFontSizeToFit>
          {valor}
        </Text>
        <Text style={estilos.estadisticaEtiqueta} numberOfLines={1}>
          {etiqueta}
        </Text>
      </View>
    </View>
  );
}

function Grafico({ dias, hoy }: { dias: Dia[]; hoy: string }) {
  const maximo = Math.max(1, ...dias.flatMap((d) => [d.fiado, d.cobrado]));
  const alto = 84;
  return (
    <View style={{ gap: espacios.s }}>
      <View style={estilos.barras}>
        {dias.map((d) => (
          <View key={d.fecha} style={estilos.barraCol} accessible accessibilityLabel={`${inicialDia(d.fecha)}: fiado ${formatearMonto(d.fiado)}, cobrado ${formatearMonto(d.cobrado)}`}>
            <View style={[estilos.barraPista, { height: alto }]}>
              <View style={[estilos.barra, { height: Math.max(4, (d.fiado / maximo) * alto) }]}>
                <FondoDegradado colores={degradados.deuda} radio={6} direccion="vertical" />
              </View>
              <View style={[estilos.barra, { height: Math.max(4, (d.cobrado / maximo) * alto) }]}>
                <FondoDegradado colores={d.fecha === hoy ? degradados.icono : [colores.claro, colores.primario]} radio={6} direccion="vertical" />
              </View>
            </View>
            <Text style={[estilos.barraDia, d.fecha === hoy && estilos.barraDiaHoy]}>{inicialDia(d.fecha)}</Text>
          </View>
        ))}
      </View>
      <View style={estilos.leyenda}>
        <Leyenda color={colores.deuda} texto={`Fiado ${montoCorto(dias.reduce((s, d) => s + d.fiado, 0))}`} />
        <Leyenda color={colores.primario} texto={`Cobrado ${montoCorto(dias.reduce((s, d) => s + d.cobrado, 0))}`} />
      </View>
    </View>
  );
}

function Leyenda({ color, texto }: { color: string; texto: string }) {
  return (
    <View style={estilos.leyendaItem}>
      <View style={[estilos.punto, { backgroundColor: color }]} />
      <Text style={estilos.leyendaTexto}>{texto}</Text>
    </View>
  );
}

const estilos = StyleSheet.create({
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 2.5,
    borderColor: 'rgba(255,255,255,0.85)',
    backgroundColor: 'rgba(8,47,73,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarTexto: {
    color: colores.blanco,
    fontSize: 26,
    fontFamily: fuentes.extra,
  },
  resumenTop: { flexDirection: 'row', alignItems: 'center', gap: espacios.m },
  logo: { width: 56, height: 56, borderRadius: 16 },
  marca: { fontSize: 19, fontFamily: fuentes.extra, color: neutros.tinta },
  marcaSub: { fontSize: 14, color: neutros.gris },
  grande: {
    fontSize: 42,
    fontFamily: fuentes.extra,
    color: neutros.tinta,
    letterSpacing: -1,
  },
  chips: { flexDirection: 'row', gap: espacios.s },
  chip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacios.s,
    backgroundColor: neutros.fondoClaro,
    borderRadius: radios.pildora,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  chipEtiqueta: { fontSize: 12, color: neutros.gris },
  chipValor: {
    fontSize: 14.5,
    fontFamily: fuentes.extra,
    color: neutros.tinta,
  },
  accesos: { flexDirection: 'row', gap: espacios.m },
  seccion: { flexDirection: 'row', alignItems: 'center', gap: espacios.m },
  seccionTitulo: {
    fontSize: 20,
    fontFamily: fuentes.extra,
    color: neutros.tinta,
  },
  seccionSub: { fontSize: 13.5, color: neutros.gris },
  fila2: { flexDirection: 'row', gap: espacios.m },
  linea: {
    height: 1,
    backgroundColor: neutros.linea,
    marginVertical: espacios.m,
  },
  estadistica: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacios.m,
  },
  estadisticaValor: {
    fontSize: 18,
    fontFamily: fuentes.extra,
    color: neutros.tinta,
  },
  estadisticaEtiqueta: { fontSize: 13, color: neutros.gris },
  barras: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  barraCol: { flex: 1, alignItems: 'center', gap: 6 },
  barraPista: { flexDirection: 'row', alignItems: 'flex-end', gap: 3 },
  barra: { width: 12, borderRadius: 6, overflow: 'hidden' },
  barraDia: {
    fontSize: 12.5,
    fontFamily: fuentes.negrita,
    color: neutros.gris,
  },
  barraDiaHoy: { color: colores.secundario, fontFamily: fuentes.extra },
  leyenda: { flexDirection: 'row', gap: espacios.l, justifyContent: 'center' },
  leyendaItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  punto: { width: 10, height: 10, borderRadius: 5 },
  leyendaTexto: {
    fontSize: 12.5,
    fontFamily: fuentes.negrita,
    color: neutros.gris,
  },
});
