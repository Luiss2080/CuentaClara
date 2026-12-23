import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useMemo, useState } from 'react';
import { Linking, StyleSheet, View } from 'react-native';

import { useSesion } from '../../src/auth';
import { FilaMovimiento } from '../../src/components/FilaMovimiento';
import { InsigniaDias } from '../../src/components/InsigniaDias';
import { Text } from '../../src/components/Texto';
import { useRecordar } from '../../src/components/useRecordar';
import {
  Aparece,
  Avatar,
  Aviso,
  BarraUso,
  BotonRedondo,
  Cargando,
  Chips,
  EncabezadoApp,
  FilaDato,
  Hoja,
  IconoMarca,
  Insignia,
  Pantalla,
  Pulsa,
  Separador,
  TituloSeccion,
  useDialogos,
} from '../../src/components/ui';
import { historialCliente, resumenCliente, type ClienteResumen, type MovimientoFila } from '../../src/db/consultas';
import { MENSAJES, TRAMOS } from '../../src/lib/cuenta';
import { diasEntre, fechaCorta, hace } from '../../src/lib/fechas';
import { formatearMonto, hoyISO } from '../../src/lib/format';
import { mostrarTelefono, normalizarTelefono } from '../../src/lib/recordatorio';
import { colores } from '../../src/theme';
import { imagenes } from '../../src/ui/imagenes';
import { espacios, fuentes, neutros, radios } from '../../src/ui/tokens';

type Filtro = 'todo' | 'fiado' | 'abono';

/** Ficha del cliente (HU-01): saldo, límite (HU-02), antigüedad (HU-05), recordatorio (HU-04) e historial. */
export default function FichaCliente() {
  const db = useSQLiteContext();
  const { puede } = useSesion();
  const { avisar } = useDialogos();
  const id = Number(useLocalSearchParams<{ id: string }>().id);
  const [cliente, setCliente] = useState<ClienteResumen | null | undefined>(undefined);
  const [historial, setHistorial] = useState<MovimientoFila[]>([]);
  const [filtro, setFiltro] = useState<Filtro>('todo');
  const hoy = hoyISO();

  const cargar = useCallback(async () => {
    const [c, h] = await Promise.all([resumenCliente(db, id, hoyISO()), historialCliente(db, id)]);
    setCliente(c);
    setHistorial(h);
  }, [db, id]);

  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  const recordar = useRecordar(() => void cargar());
  const visibles = useMemo(() => historial.filter((m) => filtro === 'todo' || m.tipo === filtro), [historial, filtro]);
  const volver = () => (router.canGoBack() ? router.back() : router.replace('/clientes'));

  if (cliente === undefined) {
    return (
      <Pantalla encabezado={<EncabezadoApp titulo="Cliente" onAtras={volver} />}>
        <Cargando />
      </Pantalla>
    );
  }
  if (cliente === null) {
    return (
      <Pantalla encabezado={<EncabezadoApp titulo="Cliente" onAtras={volver} />}>
        <Aviso titulo="No se encontró el cliente" mensaje="Puede que se haya borrado." imagen={imagenes.vacios.busqueda} accion="Ver clientes" onAccion={() => router.replace('/clientes')} />
      </Pantalla>
    );
  }

  const c = cliente;
  const debe = c.saldo > 0;
  const telefono = normalizarTelefono(c.telefono);

  function llamar() {
    if (!telefono) {
      void avisar({ titulo: 'Falta el teléfono', mensaje: `Agregá el celular de ${c.nombre} en «Editar cliente».`, icono: 'call-outline', textoAceptar: 'Entendido' });
      return;
    }
    void Linking.openURL(`tel:+${telefono}`);
  }

  const encabezado = (
    <EncabezadoApp
      titulo={c.nombre}
      subtitulo={c.telefono ? mostrarTelefono(c.telefono) : 'Sin teléfono'}
      onAtras={volver}
      acciones={puede('editar_cliente') ? <BotonRedondo icono="create-outline" etiqueta="Editar cliente" onPress={() => router.push({ pathname: '/cliente', params: { id: String(c.id) } })} /> : null}
    />
  );

  return (
    <Pantalla encabezado={encabezado}>
      {/* Saldo */}
      <Aparece>
        <Hoja relleno={espacios.xl} curva style={{ gap: espacios.m }}>
          <View style={estilos.cabeza}>
            <Avatar nombre={c.nombre} tamano={56} apagado={!c.activo} />
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={estilos.etiqueta}>{debe ? 'Debe en total' : 'Estado de la cuenta'}</Text>
              <View style={estilos.insignias}>
                {!c.activo ? <Insignia texto="Archivado" tono="neutro" icono="archive" /> : null}
                <InsigniaDias dias={c.antig.dias} saldo={c.saldo} />
                {c.sinConfirmar ? <Insignia texto={`${c.sinConfirmar} sin confirmar`} tono="aviso" icono="time" /> : null}
              </View>
            </View>
          </View>
          <Text style={[estilos.grande, { color: debe ? neutros.tinta : colores.exito }]} adjustsFontSizeToFit numberOfLines={1}>
            {debe ? formatearMonto(c.saldo) : 'Al día'}
          </Text>
          <BarraUso saldo={c.saldo} limite={c.limite} conTexto />
          {c.nivel === 'excedido' ? (
            <View style={estilos.alerta}>
              <Ionicons name="warning" size={18} color={colores.peligro} />
              <Text style={estilos.alertaTexto}>Superó el límite por {formatearMonto(c.saldo - (c.limite ?? 0))}. Cada fiado nuevo pide confirmación.</Text>
            </View>
          ) : null}
        </Hoja>
      </Aparece>

      {/* Acciones */}
      <Aparece indice={1} style={estilos.acciones}>
        <Accion icono="cart" texto="Fiar" onPress={() => router.push({ pathname: '/fiado', params: { cliente: String(c.id) } })} deshabilitado={!c.activo} />
        <Accion icono="cash" texto="Abonar" onPress={() => router.push({ pathname: '/abono', params: { cliente: String(c.id) } })} deshabilitado={!debe} />
        <Accion icono="logo-whatsapp" texto="Recordar" onPress={() => void recordar(c)} aviso={!c.telefono} />
        <Accion icono="call" texto="Llamar" onPress={llamar} aviso={!c.telefono} />
      </Aparece>

      {/* Antigüedad */}
      {debe ? (
        <Aparece indice={2}>
          <Hoja relleno={espacios.l} style={{ gap: espacios.m }}>
            <TituloSeccion titulo="Antigüedad de la deuda" subtitulo={MENSAJES.masAntiguo} />
            {TRAMOS.map((t) => {
              const valor = c.antig[t.clave];
              const color = t.clave === 'viejo' ? colores.peligro : t.clave === 'medio' ? colores.deuda : colores.primario;
              return (
                <View key={t.clave} style={{ gap: 4 }} accessible accessibilityLabel={`${t.texto}: ${formatearMonto(valor)}`}>
                  <View style={estilos.tramoFila}>
                    <Text style={estilos.tramoTexto}>{t.texto}</Text>
                    <Text style={[estilos.tramoValor, valor > 0 && { color }]}>{formatearMonto(valor)}</Text>
                  </View>
                  <View style={estilos.pista}>
                    <View style={[estilos.relleno, { width: `${c.antig.total ? (valor / c.antig.total) * 100 : 0}%`, backgroundColor: color }]} />
                  </View>
                </View>
              );
            })}
            {c.antig.masViejo ? (
              <Text style={estilos.nota}>
                El fiado pendiente más viejo es del {fechaCorta(c.antig.masViejo)} ({hace(c.antig.dias)}).
              </Text>
            ) : null}
          </Hoja>
        </Aparece>
      ) : null}

      {/* Historial */}
      <Aparece indice={3} style={{ gap: espacios.m }}>
        <TituloSeccion titulo="Historial" subtitulo={`${historial.length} movimientos`} />
        <Chips
          opciones={[
            { valor: 'todo', texto: 'Todo', contador: historial.length },
            { valor: 'fiado', texto: 'Fiados', icono: 'cart', contador: historial.filter((m) => m.tipo === 'fiado').length },
            { valor: 'abono', texto: 'Abonos', icono: 'cash', contador: historial.filter((m) => m.tipo === 'abono').length },
          ]}
          valor={filtro}
          onCambiar={setFiltro}
          etiqueta="Filtrar historial"
        />
        {visibles.length === 0 ? (
          <Aviso
            titulo={historial.length ? 'Nada con este filtro' : 'Todavía no hay movimientos'}
            mensaje={historial.length ? undefined : 'Anotá lo que lleva fiado y aparecerá acá con su fecha.'}
            imagen={imagenes.vacios.movimientos}
            accion={historial.length || !c.activo ? undefined : 'Anotar fiado'}
            iconoAccion="cart"
            onAccion={() => router.push({ pathname: '/fiado', params: { cliente: String(c.id) } })}
          />
        ) : (
          <Hoja relleno={espacios.m}>
            {visibles.map((m, i) => (
              <View key={m.id}>
                {i > 0 ? <Separador /> : null}
                <FilaMovimiento mov={m} hoy={hoy} onPress={() => router.push(`/movimiento/${m.id}`)} />
              </View>
            ))}
          </Hoja>
        )}
      </Aparece>

      {/* Datos */}
      <Aparece indice={4}>
        <Hoja relleno={espacios.l}>
          <TituloSeccion titulo="Datos" />
          <FilaDato etiqueta="Dirección" valor={c.direccion || '—'} />
          <FilaDato etiqueta="Límite de crédito" valor={c.limite ? formatearMonto(c.limite) : 'Sin límite'} />
          <FilaDato etiqueta="Último recordatorio" valor={c.recordado_en ? `${fechaCorta(c.recordado_en)} (${hace(diasEntre(c.recordado_en, hoy))})` : 'Nunca'} />
          <FilaDato etiqueta="Cliente desde" valor={c.creado_en ? fechaCorta(c.creado_en) : '—'} separador={!!c.nota} />
          {c.nota ? <FilaDato etiqueta="Nota" valor={c.nota} separador={false} /> : null}
        </Hoja>
      </Aparece>
    </Pantalla>
  );
}

function Accion({ icono, texto, onPress, deshabilitado, aviso }: { icono: keyof typeof Ionicons.glyphMap; texto: string; onPress: () => void; deshabilitado?: boolean; aviso?: boolean }) {
  return (
    <Pulsa onPress={onPress} disabled={deshabilitado} accessibilityLabel={texto} accessibilityState={{ disabled: !!deshabilitado }} style={[estilos.accion, deshabilitado && { opacity: 0.45 }]}>
      <View>
        <IconoMarca icono={icono} tamano={46} />
        {aviso ? (
          <View style={estilos.puntoAviso}>
            <Ionicons name="alert" size={11} color={colores.blanco} />
          </View>
        ) : null}
      </View>
      <Text style={estilos.accionTexto}>{texto}</Text>
    </Pulsa>
  );
}

const estilos = StyleSheet.create({
  cabeza: { flexDirection: 'row', alignItems: 'center', gap: espacios.m },
  etiqueta: { fontSize: 14, color: neutros.gris },
  insignias: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  grande: { fontSize: 40, fontFamily: fuentes.extra, letterSpacing: -1 },
  alerta: { flexDirection: 'row', gap: 8, alignItems: 'center', backgroundColor: '#FEF2F2', borderRadius: radios.campo, padding: 12 },
  alertaTexto: { color: colores.peligro, flex: 1, fontSize: 13, fontFamily: fuentes.negrita },
  acciones: { flexDirection: 'row', gap: espacios.s },
  accion: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
    backgroundColor: neutros.blanco,
    borderRadius: radios.boton,
    paddingVertical: espacios.m,
    shadowColor: '#0F172A',
    shadowOpacity: 0.07,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  accionTexto: { fontSize: 13, fontFamily: fuentes.extra, color: neutros.tinta },
  puntoAviso: {
    position: 'absolute',
    top: -4,
    right: -4,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: colores.aviso,
    borderWidth: 2,
    borderColor: colores.blanco,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tramoFila: { flexDirection: 'row', justifyContent: 'space-between' },
  tramoTexto: { fontSize: 14, fontFamily: fuentes.negrita, color: neutros.tinta },
  tramoValor: { fontSize: 14, fontFamily: fuentes.extra, color: neutros.gris },
  pista: { height: 10, borderRadius: 5, backgroundColor: neutros.fondoClaro, overflow: 'hidden' },
  relleno: { height: '100%', borderRadius: 5 },
  nota: { fontSize: 12.5, color: neutros.gris },
});
