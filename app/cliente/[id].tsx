import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useMemo, useState } from 'react';
import { Linking, View } from 'react-native';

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
import { cambiarFavorito, historialCliente, resumenCliente, type ClienteResumen, type MovimientoFila } from '../../src/db/consultas';
import { MENSAJES, TRAMOS } from '../../src/lib/cuenta';
import { diasEntre, fechaCorta, hace } from '../../src/lib/fechas';
import { formatearMonto, hoyISO } from '../../src/lib/format';
import { mostrarTelefono, normalizarTelefono } from '../../src/lib/recordatorio';
import { colores } from '../../src/theme';
import { imagenes } from '../../src/ui/imagenes';
import { espacios } from '../../src/ui/tokens';

type Filtro = 'todo' | 'fiado' | 'abono';

/** Ficha del cliente (HU-01): saldo, límite (HU-02), antigüedad (HU-05), recordatorio (HU-04) e historial. */
export default function FichaCliente() {
  const db = useSQLiteContext();
  const { puede } = useSesion();
  const { avisar, toast } = useDialogos();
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
      void avisar({ titulo: 'Falta el teléfono', mensaje: `Agrega el celular de ${c.nombre} en «Editar cliente».`, icono: 'call-outline', textoAceptar: 'Entendido' });
      return;
    }
    void Linking.openURL(`tel:+${telefono}`);
  }

  async function alternarFavorito() {
    const nuevo = !c.favorito;
    await cambiarFavorito(db, c.id, nuevo);
    await cargar();
    toast({
      texto: nuevo ? `${c.nombre.split(' ')[0]} está en tus favoritos` : 'Quitado de favoritos',
      icono: nuevo ? 'star' : 'star-outline',
      accion: { texto: 'Deshacer', onPress: () => void cambiarFavorito(db, c.id, !nuevo).then(cargar) },
    });
  }

  const encabezado = (
    <EncabezadoApp
      titulo={c.nombre}
      subtitulo={c.telefono ? mostrarTelefono(c.telefono) : 'Sin teléfono'}
      onAtras={volver}
      acciones={
        <>
          <BotonRedondo icono={c.favorito ? 'star' : 'star-outline'} etiqueta={c.favorito ? 'Quitar de favoritos' : 'Marcar como favorito'} onPress={() => void alternarFavorito()} />
          {puede('editar_cliente') ? <BotonRedondo icono="create-outline" etiqueta="Editar cliente" onPress={() => router.push({ pathname: '/cliente', params: { id: String(c.id) } })} /> : null}
        </>
      }
    />
  );

  return (
    <Pantalla encabezado={encabezado}>
      {/* Saldo */}
      <Aparece>
        <Hoja relleno={espacios.xl} curva className="gap-m">
          <View className="flex-row items-center gap-m">
            <Avatar nombre={c.nombre} tamano={56} apagado={!c.activo} />
            <View className="flex-1 gap-[4px]">
              <Text className="text-[14px] text-gris">{debe ? 'Debe en total' : 'Estado de la cuenta'}</Text>
              <View className="flex-row flex-wrap gap-[6px]">
                {!c.activo ? <Insignia texto="Archivado" tono="neutro" icono="archive" /> : null}
                <InsigniaDias dias={c.antig.dias} saldo={c.saldo} />
                {c.sinConfirmar ? <Insignia texto={`${c.sinConfirmar} sin confirmar`} tono="aviso" icono="time" /> : null}
              </View>
            </View>
          </View>
          <Text className={`text-[40px] font-extra tracking-[-1px] ${debe ? 'text-tinta' : 'text-exito dark:text-exito-claro'}`} adjustsFontSizeToFit numberOfLines={1}>
            {debe ? formatearMonto(c.saldo) : 'Al día'}
          </Text>
          <BarraUso saldo={c.saldo} limite={c.limite} conTexto />
          {c.nivel === 'excedido' ? (
            <View className="flex-row gap-[8px] items-center bg-peligro-suave rounded-campo p-[12px]">
              <Ionicons name="warning" size={18} color={colores.peligro} />
              <Text className="text-peligro dark:text-peligro-claro flex-1 text-[13px] font-negrita">Superó el límite por {formatearMonto(c.saldo - (c.limite ?? 0))}. Cada fiado nuevo pide confirmación.</Text>
            </View>
          ) : null}
        </Hoja>
      </Aparece>

      {/* Acciones */}
      <Aparece indice={1} className="flex-row gap-s">
        <Accion icono="cart" texto="Fiar" onPress={() => router.push({ pathname: '/fiado', params: { cliente: String(c.id) } })} deshabilitado={!c.activo} />
        <Accion icono="cash" texto="Abonar" onPress={() => router.push({ pathname: '/abono', params: { cliente: String(c.id) } })} deshabilitado={!debe} />
        <Accion icono="logo-whatsapp" texto="Recordar" onPress={() => void recordar(c)} aviso={!c.telefono} />
        <Accion icono="call" texto="Llamar" onPress={llamar} aviso={!c.telefono} />
      </Aparece>

      {/* Antigüedad */}
      {debe ? (
        <Aparece indice={2}>
          <Hoja relleno={espacios.l} className="gap-m">
            <TituloSeccion titulo="Antigüedad de la deuda" subtitulo={MENSAJES.masAntiguo} />
            {TRAMOS.map((t) => {
              const valor = c.antig[t.clave];
              const color = t.clave === 'viejo' ? colores.peligro : t.clave === 'medio' ? colores.deuda : colores.primario;
              return (
                <View key={t.clave} className="gap-[4px]" accessible accessibilityLabel={`${t.texto}: ${formatearMonto(valor)}`}>
                  <View className="flex-row justify-between">
                    <Text className="text-[14px] font-negrita text-tinta">{t.texto}</Text>
                    <Text className="text-[14px] font-extra text-gris" style={valor > 0 && { color }}>
                      {formatearMonto(valor)}
                    </Text>
                  </View>
                  <View className="h-[10px] rounded-[5px] bg-fondo overflow-hidden">
                    <View className="h-full rounded-[5px]" style={{ width: `${c.antig.total ? (valor / c.antig.total) * 100 : 0}%`, backgroundColor: color }} />
                  </View>
                </View>
              );
            })}
            {c.antig.masViejo ? (
              <Text className="text-[12.5px] text-gris">
                El fiado pendiente más viejo es del {fechaCorta(c.antig.masViejo)} ({hace(c.antig.dias)}).
              </Text>
            ) : null}
          </Hoja>
        </Aparece>
      ) : null}

      {/* Historial */}
      <Aparece indice={3} className="gap-m">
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
            mensaje={historial.length ? undefined : 'Anota lo que lleva fiado y aparecerá acá con su fecha.'}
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
    <Pulsa
      onPress={onPress}
      disabled={deshabilitado}
      accessibilityLabel={texto}
      accessibilityState={{ disabled: !!deshabilitado }}
      className={`flex-1 items-center gap-[6px] bg-superficie rounded-boton py-m shadow-tarjeta ${deshabilitado ? 'opacity-[0.45]' : ''}`}
    >
      <View>
        <IconoMarca icono={icono} tamano={46} />
        {aviso ? (
          <View className="absolute -top-[4px] -right-[4px] w-[18px] h-[18px] rounded-[9px] bg-aviso border-[2px] border-superficie items-center justify-center">
            <Ionicons name="alert" size={11} color={colores.blanco} />
          </View>
        ) : null}
      </View>
      <Text className="text-[13px] font-extra text-tinta">{texto}</Text>
    </Pulsa>
  );
}
