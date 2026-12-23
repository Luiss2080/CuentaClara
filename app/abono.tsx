import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useMemo, useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, View } from 'react-native';

import { useSesion } from '../src/auth';
import { Text } from '../src/components/Texto';
import { Aparece, Avatar, Aviso, BotonDegradado, Buscador, Campo, Cargando, Chips, EncabezadoApp, Hoja, Pantalla, Pulsa, Separador, TituloSeccion, useDialogos } from '../src/components/ui';
import { crearAbono, historialCliente, resumenClientes, type ClienteResumen, type MovimientoFila } from '../src/db/consultas';
import { MENSAJES, validarAbono, vistaPreviaAbono } from '../src/lib/cuenta';
import { fechaCorta } from '../src/lib/fechas';
import { formatearMonto, hoyISO, leerMonto, montoParaCampo, redondear } from '../src/lib/format';
import { colores } from '../src/theme';
import { imagenes } from '../src/ui/imagenes';
import { espacios, fuentes, neutros, radios } from '../src/ui/tokens';

type Metodo = 'Efectivo' | 'Pago por QR' | 'Transferencia';

const normalizar = (t: string) =>
  t
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

/** Registrar un abono (HU-01): rechaza el abono mayor a la deuda (RP-01) y muestra qué fiados cancela (RP-05). */
export default function Abono() {
  const db = useSQLiteContext();
  const { usuario } = useSesion();
  const { avisar } = useDialogos();
  const params = useLocalSearchParams<{ cliente?: string }>();

  const [clientes, setClientes] = useState<ClienteResumen[] | null>(null);
  const [clienteId, setClienteId] = useState<number | null>(params.cliente ? Number(params.cliente) : null);
  const [movs, setMovs] = useState<MovimientoFila[]>([]);
  const [buscar, setBuscar] = useState('');
  const [monto, setMonto] = useState('');
  const [metodo, setMetodo] = useState<Metodo>('Efectivo');
  const [nota, setNota] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [errorCliente, setErrorCliente] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);

  useFocusEffect(
    useCallback(() => {
      void resumenClientes(db, hoyISO()).then((c) => setClientes(c.filter((x) => x.activo && x.saldo > 0)));
    }, [db]),
  );

  const elegir = useCallback(
    async (id: number | null) => {
      setClienteId(id);
      setErrorCliente(null);
      setError(null);
      setMovs(id ? await historialCliente(db, id) : []);
    },
    [db],
  );

  useFocusEffect(
    useCallback(() => {
      if (clienteId) void historialCliente(db, clienteId).then(setMovs);
    }, [db, clienteId]),
  );

  const cliente = clientes?.find((c) => c.id === clienteId) ?? null;
  const valor = leerMonto(monto);
  const vista = useMemo(() => (cliente && Number.isFinite(valor) && valor > 0 && valor <= cliente.saldo ? vistaPreviaAbono(movs, valor) : []), [cliente, movs, valor]);
  const filtrados = useMemo(() => {
    const q = normalizar(buscar.trim());
    return (clientes ?? []).filter((c) => !q || normalizar(c.nombre).includes(q)).sort((a, b) => b.saldo - a.saldo);
  }, [clientes, buscar]);

  const rapidos = cliente
    ? [
        { valor: 'todo', texto: `Todo (${formatearMonto(cliente.saldo)})`, monto: cliente.saldo },
        { valor: 'mitad', texto: 'La mitad', monto: redondear(cliente.saldo / 2) },
        ...[10, 20, 50, 100].filter((n) => n < cliente.saldo).map((n) => ({ valor: String(n), texto: `Bs ${n}`, monto: n })),
      ]
    : [];
  const rapidoElegido = rapidos.find((r) => Number.isFinite(valor) && redondear(r.monto) === redondear(valor))?.valor ?? null;

  async function guardar() {
    if (!cliente) {
      setErrorCliente('Elige quién paga');
      return;
    }
    if (!monto.trim()) return setError('Completa este campo');
    if (!Number.isFinite(valor)) return setError('Escribe un número, por ejemplo 25,50');
    const e = validarAbono(valor, cliente.saldo);
    setError(e);
    if (e || !usuario) return;
    setGuardando(true);
    try {
      await crearAbono(db, { clienteId: cliente.id, monto: valor, nota: [metodo, nota.trim()].filter(Boolean).join(' · '), usuario: usuario.nombre });
      const queda = redondear(cliente.saldo - valor);
      await avisar({
        titulo: 'Guardado correctamente.',
        mensaje: queda > 0 ? `${cliente.nombre} abonó ${formatearMonto(valor)}. Todavía debe ${formatearMonto(queda)}.` : `${cliente.nombre} pagó todo. ¡Quedó al día!`,
        tipo: 'exito',
      });
      router.replace(`/cliente/${cliente.id}`);
    } catch (err) {
      setError(err instanceof Error && err.message.startsWith(MENSAJES.abonoMayor) ? err.message : 'No se pudo guardar. Intenta de nuevo.');
    } finally {
      setGuardando(false);
    }
  }

  const volver = () => (router.canGoBack() ? router.back() : router.replace('/'));

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Pantalla
        encabezado={<EncabezadoApp titulo="Registrar abono" subtitulo={cliente ? `De ${cliente.nombre}` : 'Un pago a cuenta'} onAtras={volver} />}
        pie={
          clientes?.length ? (
            <BotonDegradado texto={Number.isFinite(valor) && valor > 0 ? `Registrar abono · ${formatearMonto(valor)}` : 'Registrar abono'} icono="cash" onPress={guardar} cargando={guardando} />
          ) : undefined
        }
      >
        {!clientes ? (
          <Cargando filas={3} />
        ) : clientes.length === 0 ? (
          <Aviso
            titulo="¡Todos al día!"
            mensaje="Ningún cliente tiene deuda, así que no hay abonos para registrar."
            imagen={imagenes.vacios.cobros}
            accion="Ir al inicio"
            iconoAccion="home"
            onAccion={() => router.replace('/')}
          />
        ) : (
          <>
            <Aparece>
              <Hoja relleno={espacios.l} style={{ gap: espacios.m }}>
                <TituloSeccion titulo="¿Quién paga?" accion={cliente ? 'Cambiar' : undefined} onAccion={() => void elegir(null)} />
                {cliente ? (
                  <View style={estilos.elegido}>
                    <Avatar nombre={cliente.nombre} tamano={48} />
                    <View style={{ flex: 1 }}>
                      <Text style={estilos.nombre}>{cliente.nombre}</Text>
                      <Text style={estilos.gris}>Debe {formatearMonto(cliente.saldo)}</Text>
                    </View>
                  </View>
                ) : (
                  <>
                    <Buscador valor={buscar} onCambiar={setBuscar} placeholder="Buscar cliente con deuda" />
                    {filtrados.map((c, i) => (
                      <View key={c.id}>
                        {i > 0 ? <Separador /> : null}
                        <Pulsa onPress={() => void elegir(c.id)} accessibilityLabel={`Elegir a ${c.nombre}, debe ${formatearMonto(c.saldo)}`} style={estilos.opcion}>
                          <Avatar nombre={c.nombre} />
                          <Text style={[estilos.nombre, { flex: 1 }]} numberOfLines={1}>
                            {c.nombre}
                          </Text>
                          <Text style={estilos.deuda}>{formatearMonto(c.saldo)}</Text>
                        </Pulsa>
                      </View>
                    ))}
                    {filtrados.length === 0 ? <Text style={estilos.gris}>No hay clientes con deuda con ese nombre.</Text> : null}
                    {errorCliente ? <Text style={estilos.error}>{errorCliente}</Text> : null}
                  </>
                )}
              </Hoja>
            </Aparece>

            {cliente ? (
              <>
                <Aparece indice={1}>
                  <Hoja relleno={espacios.l} style={{ gap: espacios.m }}>
                    <TituloSeccion titulo="¿Cuánto paga?" />
                    <Chips
                      opciones={rapidos.map((r) => ({ valor: r.valor, texto: r.texto }))}
                      valor={rapidoElegido}
                      onCambiar={(v) => {
                        const r = rapidos.find((x) => x.valor === v);
                        if (r) {
                          setMonto(montoParaCampo(r.monto));
                          setError(null);
                        }
                      }}
                      etiqueta="Montos rápidos"
                    />
                    <Campo
                      etiqueta="Monto del abono"
                      icono="cash"
                      placeholder="0,00"
                      value={monto}
                      onChangeText={(t) => {
                        setMonto(t);
                        setError(null);
                      }}
                      keyboardType="decimal-pad"
                      sufijo="Bs"
                      error={error}
                      ayuda={`Como máximo ${formatearMonto(cliente.saldo)}. ${MENSAJES.abonoMayor}`}
                    />
                    <Text style={estilos.etiqueta}>Cómo pagó</Text>
                    <Chips
                      opciones={[
                        { valor: 'Efectivo', texto: 'Efectivo', icono: 'cash-outline' },
                        { valor: 'Pago por QR', texto: 'QR', icono: 'qr-code-outline' },
                        { valor: 'Transferencia', texto: 'Transferencia', icono: 'swap-horizontal' },
                      ]}
                      valor={metodo}
                      onCambiar={setMetodo}
                      etiqueta="Cómo pagó"
                    />
                    <Campo etiqueta="Nota (opcional)" icono="document-text" placeholder="Ej.: Pagó su hija" value={nota} onChangeText={setNota} maxLength={120} />
                  </Hoja>
                </Aparece>

                <Aparece indice={2}>
                  <Hoja relleno={espacios.l} style={{ gap: espacios.s }}>
                    <TituloSeccion titulo="Qué fiados cancela" subtitulo={MENSAJES.masAntiguo} />
                    {vista.length === 0 ? (
                      <Text style={estilos.gris}>Escribe el monto para ver qué fiados quedan pagados.</Text>
                    ) : (
                      vista.map((f) => (
                        <View key={f.id} style={estilos.vista}>
                          <Ionicons name={f.completo ? 'checkmark-circle' : 'ellipse-outline'} size={20} color={f.completo ? colores.exito : colores.aviso} />
                          <Text style={[estilos.vistaTexto, { flex: 1 }]}>Fiado del {fechaCorta(f.fecha)}</Text>
                          <Text style={estilos.vistaTexto}>{f.completo ? `Pagado (${formatearMonto(f.cubre)})` : `Abona ${formatearMonto(f.cubre)}`}</Text>
                        </View>
                      ))
                    )}
                    {Number.isFinite(valor) && valor > 0 && valor <= cliente.saldo ? (
                      <View style={estilos.queda}>
                        <Text style={estilos.quedaEtiqueta}>Queda debiendo</Text>
                        <Text style={estilos.quedaValor}>{formatearMonto(redondear(cliente.saldo - valor))}</Text>
                      </View>
                    ) : null}
                  </Hoja>
                </Aparece>
              </>
            ) : null}
          </>
        )}
      </Pantalla>
    </KeyboardAvoidingView>
  );
}

const estilos = StyleSheet.create({
  gris: { color: neutros.gris, fontSize: 13 },
  etiqueta: { fontSize: 13, fontFamily: fuentes.negrita, color: neutros.tinta, marginLeft: 4 },
  elegido: { flexDirection: 'row', alignItems: 'center', gap: espacios.m },
  nombre: { fontSize: 16, fontFamily: fuentes.extra, color: neutros.tinta },
  opcion: { flexDirection: 'row', alignItems: 'center', gap: espacios.m, paddingVertical: espacios.s, minHeight: 56 },
  deuda: { fontSize: 15, fontFamily: fuentes.extra, color: colores.deuda },
  error: { color: colores.peligro, fontSize: 12.5, fontFamily: fuentes.negrita, marginLeft: 4 },
  vista: { flexDirection: 'row', alignItems: 'center', gap: espacios.s, paddingVertical: 4 },
  vistaTexto: { fontSize: 13.5, fontFamily: fuentes.negrita, color: neutros.tinta },
  queda: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colores.suave,
    borderRadius: radios.pildora,
    paddingHorizontal: espacios.l,
    paddingVertical: espacios.m,
    marginTop: espacios.s,
  },
  quedaEtiqueta: { fontSize: 14, fontFamily: fuentes.negrita, color: colores.secundario },
  quedaValor: { fontSize: 19, fontFamily: fuentes.extra, color: colores.oscuro },
});
