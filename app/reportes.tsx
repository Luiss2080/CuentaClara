import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useMemo, useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';

import { Text } from '../src/components/Texto';
import { Aparece, Avatar, Aviso, BotonDegradado, Cargando, Chips, EncabezadoApp, FilaDato, Hoja, OpcionHoja, Pantalla, Separador, TituloSeccion, useDialogos } from '../src/components/ui';
import { nombreTienda, ordenarParaCobrar, resumenClientes, resumenPeriodo, totalesPorTramo, type ClienteResumen, type Periodo } from '../src/db/consultas';
import { compartirPdf, compartirTexto } from '../src/lib/archivos';
import { MENSAJES, TRAMOS, type Antiguedad, type Tramo } from '../src/lib/cuenta';
import { csvReporte, htmlReporte } from '../src/lib/documentos';
import { inicioMes, nombreMes, sumarDias } from '../src/lib/fechas';
import { formatearMonto, hoyISO } from '../src/lib/format';
import { colores } from '../src/theme';
import { imagenes } from '../src/ui/imagenes';
import { espacios, fuentes, neutros } from '../src/ui/tokens';

const COLOR: Record<Tramo, string> = { reciente: colores.primario, medio: colores.deuda, viejo: colores.peligro };

type Datos = { tienda: string; clientes: ClienteResumen[]; tramos: Antiguedad; mes: Periodo; anterior: Periodo };

/** Reporte de antigüedad (HU-05): deudas en 0-30, 31-60 y más de 60 días, resumen del mes, PDF y CSV. */
export default function Reportes() {
  const db = useSQLiteContext();
  const { avisar } = useDialogos();
  const [datos, setDatos] = useState<Datos | null>(null);
  const [tramo, setTramo] = useState<Tramo | 'todos'>('todos');
  const [exportando, setExportando] = useState<'pdf' | 'csv' | null>(null);
  const hoy = hoyISO();

  useFocusEffect(
    useCallback(() => {
      (async () => {
        const dia = hoyISO();
        const desdeMes = inicioMes(dia);
        const finAnterior = sumarDias(desdeMes, -1);
        const [tienda, todos, mes, anterior] = await Promise.all([
          nombreTienda(db),
          resumenClientes(db, dia),
          resumenPeriodo(db, desdeMes, dia),
          resumenPeriodo(db, inicioMes(finAnterior), finAnterior),
        ]);
        const clientes = ordenarParaCobrar(todos);
        setDatos({ tienda, clientes, tramos: totalesPorTramo(clientes), mes, anterior });
      })();
    }, [db]),
  );

  const visibles = useMemo(() => (datos?.clientes ?? []).filter((c) => tramo === 'todos' || c.antig[tramo] > 0), [datos, tramo]);

  async function exportar(tipo: 'pdf' | 'csv') {
    if (!datos) return;
    setExportando(tipo);
    try {
      const filas = datos.clientes.map((c) => ({ nombre: c.nombre, telefono: c.telefono, saldo: c.saldo, antig: c.antig }));
      if (tipo === 'pdf') await compartirPdf(htmlReporte(datos.tienda, datos.tramos, filas, hoy), 'Reporte de antigüedad');
      else await compartirTexto(`cuentaclara-antiguedad-${hoy}.csv`, csvReporte(filas), 'text/csv');
    } catch (e) {
      void avisar({ titulo: 'No se pudo exportar', mensaje: e instanceof Error ? e.message : undefined, tipo: 'error' });
    } finally {
      setExportando(null);
    }
  }

  const volver = () => (router.canGoBack() ? router.back() : router.replace('/'));

  return (
    <Pantalla encabezado={<EncabezadoApp titulo="Reporte de antigüedad" subtitulo="Para priorizar las deudas viejas" onAtras={volver} />}>
      {!datos ? (
        <Cargando />
      ) : datos.clientes.length === 0 ? (
        <Aviso
          titulo="No hay deudas para reportar"
          mensaje="Cuando anotes fiados, acá vas a ver cuánto tiempo llevan sin pagarse."
          imagen={imagenes.vacios.reporte}
          accion="Anotar fiado"
          iconoAccion="cart"
          onAccion={() => router.push('/fiado')}
        />
      ) : (
        <>
          <Aparece>
            <Hoja relleno={espacios.xl} curva style={{ gap: espacios.m }}>
              <View style={estilos.cabeza}>
                <View style={{ flex: 1 }}>
                  <Text style={estilos.gris}>Te deben en total</Text>
                  <Text style={estilos.grande} adjustsFontSizeToFit numberOfLines={1}>
                    {formatearMonto(datos.tramos.total)}
                  </Text>
                  <Text style={estilos.gris}>{datos.clientes.length} clientes con deuda</Text>
                </View>
                <Image source={imagenes.ilustraciones.reporte} style={estilos.imagen} resizeMode="contain" accessibilityIgnoresInvertColors />
              </View>
              <View style={estilos.apilada} accessible accessibilityLabel="Distribución de la deuda por antigüedad">
                {TRAMOS.map((t) => (datos.tramos[t.clave] > 0 ? <View key={t.clave} style={{ flex: datos.tramos[t.clave], backgroundColor: COLOR[t.clave] }} /> : null))}
              </View>
              {TRAMOS.map((t) => (
                <View key={t.clave} style={estilos.tramo}>
                  <View style={[estilos.punto, { backgroundColor: COLOR[t.clave] }]} />
                  <Text style={estilos.tramoTexto}>{t.texto}</Text>
                  <Text style={estilos.tramoPorcentaje}>{datos.tramos.total ? Math.round((datos.tramos[t.clave] / datos.tramos.total) * 100) : 0} %</Text>
                  <Text style={[estilos.tramoValor, { color: COLOR[t.clave] }]}>{formatearMonto(datos.tramos[t.clave])}</Text>
                </View>
              ))}
              <Text style={estilos.nota}>{MENSAJES.masAntiguo} Por eso la antigüedad se calcula sobre lo que sigue sin pagar.</Text>
            </Hoja>
          </Aparece>

          <Aparece indice={1} style={{ gap: espacios.m }}>
            <TituloSeccion titulo="Clientes por tramo" subtitulo="Primero la deuda más vieja" />
            <Chips
              opciones={[
                { valor: 'todos' as const, texto: 'Todos', contador: datos.clientes.length },
                ...TRAMOS.map((t) => ({ valor: t.clave, texto: t.texto, contador: datos.clientes.filter((c) => c.antig[t.clave] > 0).length })),
              ]}
              valor={tramo}
              onCambiar={setTramo}
              etiqueta="Filtrar por tramo"
            />
            <Hoja relleno={espacios.m}>
              {visibles.map((c, i) => (
                <View key={c.id}>
                  {i > 0 ? <Separador /> : null}
                  <OpcionHoja
                    icono="person"
                    inicio={<Avatar nombre={c.nombre} />}
                    texto={c.nombre}
                    detalle={tramo === 'todos' ? `Deuda más vieja: ${c.antig.dias} días` : `En este tramo: ${formatearMonto(c.antig[tramo])}`}
                    derecha={<Text style={estilos.saldo}>{formatearMonto(c.saldo)}</Text>}
                    onPress={() => router.push(`/cliente/${c.id}`)}
                  />
                </View>
              ))}
            </Hoja>
          </Aparece>

          <Aparece indice={2}>
            <Hoja relleno={espacios.l}>
              <TituloSeccion titulo="Resumen del mes" subtitulo={nombreMes(hoy)} />
              <FilaDato etiqueta={`Fiado (${datos.mes.fiados})`} valor={formatearMonto(datos.mes.fiado)} />
              <FilaDato etiqueta={`Cobrado (${datos.mes.abonos})`} valor={formatearMonto(datos.mes.cobrado)} />
              <FilaDato etiqueta="Diferencia" valor={`${datos.mes.fiado - datos.mes.cobrado > 0 ? '+' : ''}${formatearMonto(datos.mes.fiado - datos.mes.cobrado)}`} destacado />
              <FilaDato etiqueta="Mes anterior: fiado / cobrado" valor={`${formatearMonto(datos.anterior.fiado)} / ${formatearMonto(datos.anterior.cobrado)}`} separador={false} />
            </Hoja>
          </Aparece>

          <Aparece indice={3} style={{ gap: espacios.m }}>
            <BotonDegradado texto="Compartir reporte en PDF" icono="document-text-outline" onPress={() => void exportar('pdf')} cargando={exportando === 'pdf'} />
            <BotonDegradado texto="Exportar planilla (CSV)" icono="grid-outline" variante="contorno" onPress={() => void exportar('csv')} cargando={exportando === 'csv'} />
          </Aparece>
        </>
      )}
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  cabeza: { flexDirection: 'row', alignItems: 'center', gap: espacios.m },
  gris: { fontSize: 13.5, color: neutros.gris },
  grande: { fontSize: 36, fontFamily: fuentes.extra, color: neutros.tinta, letterSpacing: -1 },
  imagen: { width: 120, height: 80 },
  apilada: { flexDirection: 'row', height: 16, borderRadius: 8, overflow: 'hidden', backgroundColor: neutros.fondoClaro },
  tramo: { flexDirection: 'row', alignItems: 'center', gap: espacios.s, paddingVertical: 2 },
  punto: { width: 12, height: 12, borderRadius: 6 },
  tramoTexto: { flex: 1, fontSize: 14.5, fontFamily: fuentes.negrita, color: neutros.tinta },
  tramoPorcentaje: { fontSize: 13, color: neutros.gris, minWidth: 44, textAlign: 'right' },
  tramoValor: { fontSize: 15, fontFamily: fuentes.extra, minWidth: 104, textAlign: 'right' },
  nota: { fontSize: 12.5, color: neutros.gris, lineHeight: 18 },
  saldo: { fontSize: 15, fontFamily: fuentes.extra, color: colores.deuda },
});
