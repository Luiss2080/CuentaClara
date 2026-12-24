import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { RefreshControl, View } from 'react-native';

import { Text } from '../src/components/Texto';
import {
  Aparece,
  Avatar,
  Aviso,
  BarraRanking,
  BarrasDobles,
  Cargando,
  Chips,
  ContadorMonto,
  Dona,
  EncabezadoApp,
  Hoja,
  IconoMarca,
  Leyenda,
  Pantalla,
  Pulsa,
  TituloSeccion,
} from '../src/components/ui';
import { ordenarParaCobrar, resumenClientes, serieMeses, totalesPorTramo, type ClienteResumen, type Mes } from '../src/db/consultas';
import { TRAMOS, type Antiguedad, type Tramo } from '../src/lib/cuenta';
import { mesCorto, nombreMes } from '../src/lib/fechas';
import { formatearMonto, hoyISO, montoCorto } from '../src/lib/format';
import { colores } from '../src/theme';
import { anchoCelda, useDiseno } from '../src/ui/diseno';
import { imagenes } from '../src/ui/imagenes';
import { usePaleta, type Paleta } from '../src/ui/paleta';

const colorTramo = (pal: Paleta): Record<Tramo, string> => ({ reciente: colores.primario, medio: pal.deuda, viejo: pal.peligro });
type Datos = { meses: Mes[]; tramos: Antiguedad; top: ClienteResumen[]; clientes: number };

/** Estadísticas con gráficos: fiado y cobrado por mes, deuda por antigüedad y quién debe más. */
export default function Estadisticas() {
  const pal = usePaleta();
  const db = useSQLiteContext();
  const { esTablet, anchoUtil } = useDiseno();
  const [rango, setRango] = useState<3 | 6 | 12>(6);
  const [datos, setDatos] = useState<Datos | null>(null);
  const [refrescando, setRefrescando] = useState(false);
  const hoy = hoyISO();

  const cargar = useCallback(async () => {
    const dia = hoyISO();
    const [meses, clientes] = await Promise.all([serieMeses(db, dia, rango), resumenClientes(db, dia)]);
    const conDeuda = ordenarParaCobrar(clientes);
    setDatos({ meses, tramos: totalesPorTramo(conDeuda), top: [...conDeuda].sort((a, b) => b.saldo - a.saldo).slice(0, 5), clientes: conDeuda.length });
  }, [db, rango]);

  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  const fiado = datos?.meses.reduce((s, m) => s + m.fiado, 0) ?? 0;
  const cobrado = datos?.meses.reduce((s, m) => s + m.cobrado, 0) ?? 0;
  const tasa = fiado > 0 ? Math.min(100, Math.round((cobrado / fiado) * 100)) : null;
  const mitad = esTablet ? anchoCelda(anchoUtil, 2) : undefined;

  const encabezado = <EncabezadoApp titulo="Estadísticas" subtitulo="Cómo va tu libreta" onAtras={() => (router.canGoBack() ? router.back() : router.replace('/'))} />;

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
        <Hoja relleno={12}>
          <Chips<3 | 6 | 12>
            etiqueta="Período"
            valor={rango}
            onCambiar={setRango}
            opciones={[
              { valor: 3, texto: '3 meses' },
              { valor: 6, texto: '6 meses' },
              { valor: 12, texto: '12 meses' },
            ]}
          />
        </Hoja>
      </Aparece>
      {!datos ? (
        <Cargando filas={4} />
      ) : fiado === 0 && cobrado === 0 && datos.clientes === 0 ? (
        <Aviso
          titulo="Todavía no hay datos"
          mensaje="Cuando anotes fiados y abonos, aquí vas a ver cómo crece y se cobra tu libreta."
          imagen={imagenes.vacios.reporte}
          accion="Anotar fiado"
          iconoAccion="cart"
          onAccion={() => router.push('/fiado')}
        />
      ) : (
        <>
          <View className="flex-row flex-wrap gap-m">
            <Resumen indice={0} icono="cart" etiqueta={`Fiado en ${rango} meses`} valor={fiado} />
            <Resumen indice={1} icono="cash" etiqueta="Cobrado" valor={cobrado} oscuro />
            <Resumen indice={2} icono="trending-up" etiqueta="Se cobró del fiado" texto={tasa == null ? 'Sin fiados' : `${tasa} %`} />
            <Resumen indice={3} icono="people" etiqueta="Clientes con deuda" texto={String(datos.clientes)} oscuro />
          </View>

          <Aparece indice={2}>
            <Hoja className="gap-m">
              <TituloSeccion titulo="Fiado y cobrado por mes" subtitulo={`De ${nombreMes(datos.meses[0].mes)} a hoy`} />
              <BarrasDobles
                datos={datos.meses.map((m) => ({ etiqueta: mesCorto(m.mes), a: m.fiado, b: m.cobrado, resaltada: m.mes.slice(0, 7) === hoy.slice(0, 7) }))}
                describir={(d) => `${d.etiqueta}: fiado ${formatearMonto(d.a)}, cobrado ${formatearMonto(d.b)}`}
                alto={esTablet ? 200 : 150}
              />
              <View className="flex-row justify-center gap-l">
                <Leyenda color={pal.deuda} texto={`Fiado ${montoCorto(fiado)}`} />
                <Leyenda color={colores.primario} texto={`Cobrado ${montoCorto(cobrado)}`} />
              </View>
            </Hoja>
          </Aparece>

          <View className={esTablet ? 'flex-row gap-l' : 'gap-l'}>
            <Aparece indice={3} style={mitad ? { width: mitad } : undefined}>
              <Hoja className="gap-m" curva>
                <TituloSeccion titulo="Antigüedad de la deuda" subtitulo="Cuánto tiempo lleva sin pagarse" />
                <View className="items-center">
                  <Dona
                    centro={montoCorto(datos.tramos.total)}
                    subtitulo="te deben"
                    porciones={TRAMOS.map((t) => ({ clave: t.clave, texto: t.texto, valor: datos.tramos[t.clave], color: colorTramo(pal)[t.clave] }))}
                  />
                </View>
                <View className="gap-s">
                  {TRAMOS.map((t) => (
                    <View key={t.clave} className="flex-row items-center justify-between">
                      <Leyenda color={colorTramo(pal)[t.clave]} texto={t.texto} />
                      <Text className="font-extra text-[14px] text-tinta">{formatearMonto(datos.tramos[t.clave])}</Text>
                    </View>
                  ))}
                </View>
              </Hoja>
            </Aparece>

            <Aparece indice={4} style={mitad ? { width: mitad } : undefined}>
              <Hoja className="gap-m">
                <TituloSeccion titulo="Quién debe más" subtitulo="Los 5 saldos más altos" accion="Reporte" onAccion={() => router.push('/reportes')} />
                {datos.top.length === 0 ? (
                  <Text className="text-[14px] text-gris">Nadie te debe por ahora.</Text>
                ) : (
                  datos.top.map((c, i) => (
                    <Pulsa key={c.id} onPress={() => router.push(`/cliente/${c.id}`)} accessibilityLabel={`${c.nombre}, debe ${formatearMonto(c.saldo)}`} className="gap-[6px]">
                      <View className="flex-row items-center gap-m">
                        <Avatar nombre={c.nombre} tamano={36} />
                        <Text className="flex-1 font-extra text-[14.5px] text-tinta" numberOfLines={1}>
                          {c.nombre}
                        </Text>
                        <Text className="font-extra text-[14.5px] text-deuda dark:text-deuda-claro">{formatearMonto(c.saldo)}</Text>
                      </View>
                      <BarraRanking fraccion={c.saldo / datos.top[0].saldo} retraso={i * 80} color={c.antig.dias > 60 ? pal.peligro : c.antig.dias > 30 ? pal.deuda : colores.primario} />
                    </Pulsa>
                  ))
                )}
              </Hoja>
            </Aparece>
          </View>
        </>
      )}
    </Pantalla>
  );
}

function Resumen({
  indice,
  icono,
  etiqueta,
  valor,
  texto,
  oscuro,
}: {
  indice: number;
  icono: 'cart' | 'cash' | 'trending-up' | 'people';
  etiqueta: string;
  valor?: number;
  texto?: string;
  oscuro?: boolean;
}) {
  const { esTablet, anchoUtil } = useDiseno();
  // Dos por fila en celular y cuatro en tablet.
  const ancho = anchoCelda(anchoUtil, esTablet ? 4 : 2, 12);
  return (
    <Aparece indice={indice} style={{ width: ancho }}>
      <Hoja className="gap-s" relleno={14}>
        <IconoMarca icono={icono} tamano={40} variante={oscuro ? 'oscuro' : 'marca'} />
        {valor != null ? (
          <ContadorMonto valor={valor} className="font-extra text-[18px] text-tinta" numberOfLines={1} adjustsFontSizeToFit />
        ) : (
          <Text className="font-extra text-[18px] text-tinta">{texto}</Text>
        )}
        <Text className="text-[12.5px] text-gris" numberOfLines={2}>
          {etiqueta}
        </Text>
      </Hoja>
    </Aparece>
  );
}
