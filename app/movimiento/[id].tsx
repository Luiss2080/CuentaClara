import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Linking, StyleSheet, View } from 'react-native';

import { useSesion } from '../../src/auth';
import { VerFirma } from '../../src/components/Firma';
import { Text } from '../../src/components/Texto';
import {
  Aparece,
  Aviso,
  BotonDegradado,
  Campo,
  Cargando,
  EncabezadoApp,
  FilaDato,
  Hoja,
  HojaApp,
  IconoMarca,
  Insignia,
  OpcionHoja,
  Pantalla,
  Separador,
  TituloSeccion,
  useDialogos,
} from '../../src/components/ui';
import { anularMovimiento, confirmarMovimiento, detalleMovimiento, nombreTienda, quitarConfirmacion, textoPlantilla } from '../../src/db/consultas';
import { compartirPdf } from '../../src/lib/archivos';
import { estadoConfirmacion, MENSAJES } from '../../src/lib/cuenta';
import { htmlComprobante } from '../../src/lib/documentos';
import { fechaAmigable, fechaCorta } from '../../src/lib/fechas';
import { formatearMonto, hoyISO } from '../../src/lib/format';
import { enlaceWhatsApp, llenarPlantilla, motivoSinRecordatorio, normalizarTelefono } from '../../src/lib/recordatorio';
import { colores } from '../../src/theme';
import { imagenes } from '../../src/ui/imagenes';
import { espacios, fuentes, neutros, radios } from '../../src/ui/tokens';

type Detalle = NonNullable<Awaited<ReturnType<typeof detalleMovimiento>>>;

/** Detalle de un fiado o abono: productos, confirmación de la deuda (HU-03), comprobante y anulación. */
export default function DetalleMovimiento() {
  const db = useSQLiteContext();
  const { puede } = useSesion();
  const { avisar, confirmar } = useDialogos();
  const id = Number(useLocalSearchParams<{ id: string }>().id);
  const [d, setD] = useState<Detalle | null | undefined>(undefined);
  const [hojaAnular, setHojaAnular] = useState(false);
  const [motivo, setMotivo] = useState('');
  const [errorMotivo, setErrorMotivo] = useState<string | null>(null);
  const [trabajando, setTrabajando] = useState<string | null>(null);

  const cargar = useCallback(async () => setD(await detalleMovimiento(db, id)), [db, id]);
  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  const volver = () => (router.canGoBack() ? router.back() : router.replace('/'));

  if (d === undefined || d === null || !d.cliente) {
    return (
      <Pantalla encabezado={<EncabezadoApp titulo="Movimiento" onAtras={volver} />}>
        {d === undefined ? (
          <Cargando />
        ) : (
          <Aviso
            titulo="No se encontró el movimiento"
            mensaje="Puede que se haya borrado junto con el cliente."
            imagen={imagenes.vacios.busqueda}
            accion="Ir al inicio"
            onAccion={() => router.replace('/')}
          />
        )}
      </Pantalla>
    );
  }

  const { mov, items, cliente } = d;
  const fiado = mov.tipo === 'fiado';
  const estado = estadoConfirmacion(mov);

  async function pedirConfirmacion() {
    const motivoNo = motivoSinRecordatorio(cliente!, 1);
    if (motivoNo) {
      void avisar({
        titulo: 'Falta el teléfono',
        mensaje: `${motivoNo.replace('el recordatorio', 'el pedido de confirmación')} También puedes hacerlo firmar en este teléfono.`,
        icono: 'call-outline',
        textoAceptar: 'Entendido',
      });
      return;
    }
    const texto = llenarPlantilla(await textoPlantilla(db, 'confirmacion'), {
      cliente: cliente!.nombre.split(' ')[0],
      tienda: await nombreTienda(db),
      saldo: formatearMonto(d!.saldoCliente),
      fecha: fechaCorta(mov.fecha),
      monto: formatearMonto(mov.monto),
      detalle: mov.detalle || mov.nota || 'varios productos',
      codigo: mov.token ?? '',
    });
    try {
      await Linking.openURL(enlaceWhatsApp(normalizarTelefono(cliente!.telefono)!, texto));
    } catch {
      void avisar({
        titulo: 'No se pudo abrir WhatsApp',
        mensaje: 'Revisa que esté instalado en el teléfono.',
        tipo: 'error',
      });
    }
  }

  async function marcarRespondio() {
    const ok = await confirmar({
      titulo: '¿El cliente confirmó?',
      mensaje: `Marcalo solo si ${cliente!.nombre} respondió el mensaje con «OK ${mov.token ?? ''}».`,
      icono: 'chatbubble-ellipses-outline',
      textoAceptar: 'Sí, confirmó',
    });
    if (!ok) return;
    await confirmarMovimiento(db, mov.id, 'whatsapp', null);
    await cargar();
    void avisar({
      titulo: 'Fiado confirmado',
      mensaje: 'Queda registrado con la fecha de hoy.',
      tipo: 'exito',
    });
  }

  async function desconfirmar() {
    const ok = await confirmar({
      titulo: '¿Quitar la confirmación?',
      mensaje: 'El fiado vuelve a quedar pendiente de confirmar.',
      icono: 'arrow-undo-outline',
      textoAceptar: 'Quitar',
    });
    if (!ok) return;
    await quitarConfirmacion(db, mov.id);
    await cargar();
  }

  async function comprobante() {
    setTrabajando('pdf');
    try {
      const html = htmlComprobante(
        {
          tienda: await nombreTienda(db),
          cliente: cliente!.nombre,
          tipo: mov.tipo,
          fecha: mov.fecha,
          hora: mov.hora,
          monto: mov.monto,
          items,
          nota: mov.nota,
          estado,
          codigo: mov.token,
          saldo: d!.saldoCliente,
        },
        hoyISO(),
      );
      await compartirPdf(html, `Comprobante de ${cliente!.nombre}`);
    } catch (e) {
      void avisar({
        titulo: 'No se pudo generar el comprobante',
        mensaje: e instanceof Error ? e.message : undefined,
        tipo: 'error',
      });
    } finally {
      setTrabajando(null);
    }
  }

  async function anular() {
    if (!motivo.trim()) {
      setErrorMotivo('Completa este campo');
      return;
    }
    // La hoja se cierra antes del diálogo: un diálogo no puede quedar detrás de la hoja.
    setHojaAnular(false);
    const ok = await confirmar({
      titulo: `¿Anular este ${fiado ? 'fiado' : 'abono'}?`,
      mensaje: `Deja de sumar en la cuenta de ${cliente!.nombre} pero queda en el historial como anulado. Esta acción no se puede deshacer.`,
      icono: 'close-circle-outline',
      textoAceptar: 'Anular',
      peligro: true,
    });
    if (!ok) {
      setHojaAnular(true);
      return;
    }
    try {
      await anularMovimiento(db, mov.id, motivo);
      await cargar();
      void avisar({ titulo: 'Movimiento anulado', tipo: 'exito' });
    } catch (e) {
      void avisar({
        titulo: 'No se pudo anular',
        mensaje: e instanceof Error ? e.message : undefined,
        tipo: 'error',
      });
    }
  }

  const encabezado = <EncabezadoApp titulo={fiado ? 'Fiado' : 'Abono'} subtitulo={`${fechaAmigable(mov.fecha, hoyISO())}${mov.hora ? ` · ${mov.hora}` : ''}`} onAtras={volver} />;

  return (
    <Pantalla encabezado={encabezado}>
      <Aparece>
        <Hoja relleno={espacios.xl} curva style={{ gap: espacios.m }}>
          <View style={estilos.cabeza}>
            <View
              style={[
                estilos.icono,
                {
                  backgroundColor: estado === 'anulado' ? neutros.fondoClaro : fiado ? '#FFEDD5' : '#DCFCE7',
                },
              ]}
            >
              <Ionicons name={fiado ? 'cart' : 'cash'} size={26} color={estado === 'anulado' ? neutros.gris : fiado ? colores.deuda : colores.exito} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={estilos.gris}>{fiado ? 'Fiado a' : 'Abono de'}</Text>
              <Text style={estilos.cliente} onPress={() => router.push(`/cliente/${cliente.id}`)} accessibilityRole="link">
                {cliente.nombre}
              </Text>
            </View>
          </View>
          <Text style={[estilos.grande, estado === 'anulado' && estilos.tachado]}>{formatearMonto(mov.monto)}</Text>
          <View style={estilos.insignias}>
            {estado === 'anulado' ? <Insignia texto="Anulado" tono="neutro" icono="close-circle" /> : null}
            {estado === 'confirmado' ? <Insignia texto={`Confirmado ${mov.confirmado_por === 'firma' ? 'con firma' : 'por mensaje'}`} tono="exito" icono="checkmark-circle" /> : null}
            {estado === 'pendiente' ? <Insignia texto="Sin confirmar" tono="aviso" icono="time" /> : null}
            {fiado && estado !== 'anulado' ? <Insignia texto={d.pendiente > 0 ? `Falta pagar ${formatearMonto(d.pendiente)}` : 'Pagado'} tono={d.pendiente > 0 ? 'deuda' : 'exito'} /> : null}
          </View>
          {estado === 'pendiente' ? <Text style={estilos.nota}>{MENSAJES.pendiente}</Text> : null}
          {estado === 'anulado' && mov.anulado_motivo ? <Text style={estilos.nota}>Motivo: {mov.anulado_motivo}</Text> : null}
        </Hoja>
      </Aparece>

      {items.length ? (
        <Aparece indice={1}>
          <Hoja relleno={espacios.l}>
            <TituloSeccion titulo="Lo que llevó" subtitulo={`${items.length} ${items.length === 1 ? 'producto' : 'productos'}`} />
            {items.map((i, n) => (
              <View key={i.id}>
                {n > 0 ? <Separador /> : null}
                <View style={estilos.item}>
                  <View style={estilos.cantidad}>
                    <Text style={estilos.cantidadTexto}>{String(i.cantidad).replace('.', ',')}</Text>
                  </View>
                  <Text style={estilos.itemNombre} numberOfLines={2}>
                    {i.descripcion}
                  </Text>
                  <Text style={estilos.itemMonto}>{formatearMonto(i.cantidad * i.precio)}</Text>
                </View>
              </View>
            ))}
          </Hoja>
        </Aparece>
      ) : null}

      {fiado && estado !== 'anulado' ? (
        <Aparece indice={2}>
          <Hoja relleno={espacios.l} style={{ gap: espacios.s }}>
            <TituloSeccion titulo="Confirmación del cliente" subtitulo="Para evitar discusiones sobre lo fiado" />
            {estado === 'confirmado' ? (
              <>
                <FilaDato etiqueta="Confirmado el" valor={mov.confirmado_en ? fechaCorta(mov.confirmado_en) : '—'} />
                <FilaDato etiqueta="Cómo" valor={mov.confirmado_por === 'firma' ? 'Firmó en el teléfono' : 'Respondió el mensaje'} separador={mov.confirmado_por === 'firma'} />
                {mov.confirmado_por === 'firma' ? <VerFirma firma={mov.firma} alto={100} /> : null}
                {puede('anular') ? <OpcionHoja icono="arrow-undo" texto="Quitar confirmación" detalle="Si se marcó por error" onPress={desconfirmar} /> : null}
              </>
            ) : (
              <>
                <OpcionHoja icono="logo-whatsapp" texto="Pedir confirmación por WhatsApp" detalle={`Le llega el detalle y el código ${mov.token ?? ''}`} onPress={() => void pedirConfirmacion()} />
                <Separador />
                <OpcionHoja icono="create" texto="Firmar en este teléfono" detalle="El cliente firma con el dedo en el mostrador" onPress={() => router.push(`/confirmar/${mov.id}`)} />
                <Separador />
                <OpcionHoja icono="checkmark-done" texto="Ya respondió «OK»" detalle="Marcar como confirmado por mensaje" onPress={() => void marcarRespondio()} />
              </>
            )}
          </Hoja>
        </Aparece>
      ) : null}

      <Aparece indice={3}>
        <Hoja relleno={espacios.l}>
          <TituloSeccion titulo="Datos" />
          <FilaDato etiqueta="Fecha" valor={`${fechaCorta(mov.fecha)}${mov.hora ? ` ${mov.hora}` : ''}`} />
          <FilaDato etiqueta="Anotó" valor={mov.registrado_por ?? '—'} />
          {mov.nota ? <FilaDato etiqueta={fiado ? 'Nota' : 'Forma de pago'} valor={mov.nota} /> : null}
          {fiado && mov.token ? <FilaDato etiqueta="Código" valor={mov.token} /> : null}
          <FilaDato etiqueta="Saldo actual del cliente" valor={formatearMonto(d.saldoCliente)} destacado separador={false} />
        </Hoja>
      </Aparece>

      <Aparece indice={4} style={{ gap: espacios.m }}>
        <BotonDegradado texto="Compartir comprobante (PDF)" icono="document-text-outline" variante="contorno" onPress={comprobante} cargando={trabajando === 'pdf'} />
        {puede('anular') && estado !== 'anulado' ? (
          d.motivoNoAnular ? (
            <View style={estilos.aviso}>
              <IconoMarca icono="information" tamano={32} variante="suave" />
              <Text style={[estilos.nota, { flex: 1 }]}>{d.motivoNoAnular}</Text>
            </View>
          ) : (
            <BotonDegradado
              texto={`Anular ${fiado ? 'fiado' : 'abono'}`}
              icono="close-circle-outline"
              variante="peligro"
              onPress={() => {
                setMotivo('');
                setErrorMotivo(null);
                setHojaAnular(true);
              }}
            />
          )
        ) : null}
      </Aparece>

      <HojaApp visible={hojaAnular} titulo={`Anular ${fiado ? 'fiado' : 'abono'}`} subtitulo="Queda en el historial, pero no suma en el saldo" onCerrar={() => setHojaAnular(false)}>
        <View style={{ gap: espacios.l, paddingTop: espacios.m }}>
          <Campo
            etiqueta="Motivo"
            icono="document-text"
            placeholder="Ej.: Se anotó dos veces"
            value={motivo}
            onChangeText={(t) => {
              setMotivo(t);
              setErrorMotivo(null);
            }}
            error={errorMotivo}
            maxLength={120}
          />
          <BotonDegradado texto="Anular" icono="close-circle-outline" variante="peligro" onPress={anular} />
        </View>
      </HojaApp>
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  cabeza: { flexDirection: 'row', alignItems: 'center', gap: espacios.m },
  icono: {
    width: 52,
    height: 52,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gris: { fontSize: 13.5, color: neutros.gris },
  cliente: {
    fontSize: 18,
    fontFamily: fuentes.extra,
    color: colores.secundario,
  },
  grande: {
    fontSize: 40,
    fontFamily: fuentes.extra,
    color: neutros.tinta,
    letterSpacing: -1,
  },
  tachado: { textDecorationLine: 'line-through', color: neutros.gris },
  insignias: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  nota: { fontSize: 13, color: neutros.gris, lineHeight: 18 },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacios.m,
    paddingVertical: espacios.s,
  },
  cantidad: {
    minWidth: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: colores.suave,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  cantidadTexto: {
    fontSize: 13.5,
    fontFamily: fuentes.extra,
    color: colores.secundario,
  },
  itemNombre: {
    flex: 1,
    fontSize: 14.5,
    fontFamily: fuentes.negrita,
    color: neutros.tinta,
  },
  itemMonto: {
    fontSize: 14.5,
    fontFamily: fuentes.extra,
    color: neutros.tinta,
  },
  aviso: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacios.m,
    backgroundColor: neutros.blanco,
    borderRadius: radios.boton,
    padding: espacios.m,
  },
});
