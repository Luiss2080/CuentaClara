import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';

import { PanelFirma } from '../../src/components/Firma';
import { Text } from '../../src/components/Texto';
import { Aparece, Aviso, BotonDegradado, Cargando, EncabezadoApp, FilaDato, Hoja, Pantalla, TituloSeccion, useDialogos } from '../../src/components/ui';
import { confirmarMovimiento, detalleMovimiento } from '../../src/db/consultas';
import { firmaValida, MENSAJE_SIN_FIRMA } from '../../src/lib/firma';
import { fechaCorta } from '../../src/lib/fechas';
import { formatearMonto } from '../../src/lib/format';
import { imagenes } from '../../src/ui/imagenes';
import { espacios, neutros } from '../../src/ui/tokens';

type Detalle = NonNullable<Awaited<ReturnType<typeof detalleMovimiento>>>;

/** HU-03: el cliente confirma el fiado firmando con el dedo en el teléfono de la tienda. */
export default function ConfirmarFiado() {
  const db = useSQLiteContext();
  const { avisar } = useDialogos();
  const id = Number(useLocalSearchParams<{ id: string }>().id);
  const [d, setD] = useState<Detalle | null | undefined>(undefined);
  const [firma, setFirma] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);

  useFocusEffect(
    useCallback(() => {
      void detalleMovimiento(db, id).then(setD);
    }, [db, id]),
  );

  const volver = () => (router.canGoBack() ? router.back() : router.replace(`/movimiento/${id}`));

  async function guardar() {
    if (!firmaValida(firma)) {
      setError(MENSAJE_SIN_FIRMA);
      return;
    }
    setGuardando(true);
    try {
      await confirmarMovimiento(db, id, 'firma', firma);
      await avisar({ titulo: 'Fiado confirmado', mensaje: 'La firma queda guardada con el fiado.', tipo: 'exito' });
      volver();
    } catch (e) {
      console.error(e);
      void avisar({ titulo: 'No se pudo guardar. Intentá de nuevo.', tipo: 'error' });
    } finally {
      setGuardando(false);
    }
  }

  const valido = d && d.cliente && d.mov.tipo === 'fiado' && !d.mov.anulado && !d.mov.confirmado_en;

  return (
    <Pantalla
      encabezado={<EncabezadoApp titulo="Confirmar fiado" subtitulo="Firma del cliente" onAtras={volver} />}
      pie={valido ? <BotonDegradado texto="Confirmar con firma" icono="checkmark-done" onPress={guardar} cargando={guardando} /> : undefined}
    >
      {d === undefined ? (
        <Cargando filas={2} />
      ) : !valido ? (
        <Aviso titulo="No hay nada para confirmar" mensaje="Este movimiento ya está confirmado, anulado o no es un fiado." imagen={imagenes.vacios.busqueda} accion="Volver" onAccion={volver} />
      ) : (
        <>
          <Aparece>
            <Hoja relleno={espacios.xl} style={{ gap: espacios.m }}>
              <Image source={imagenes.ilustraciones.firma} style={estilos.imagen} resizeMode="contain" accessibilityIgnoresInvertColors />
              <Text style={estilos.texto}>Mostrale el detalle al cliente. Si está de acuerdo, que firme abajo con el dedo.</Text>
              <FilaDato etiqueta="Cliente" valor={d.cliente!.nombre} />
              <FilaDato etiqueta="Fecha" valor={fechaCorta(d.mov.fecha)} />
              <FilaDato etiqueta="Lo que llevó" valor={d.mov.detalle || d.mov.nota || '—'} />
              <FilaDato etiqueta="Monto del fiado" valor={formatearMonto(d.mov.monto)} destacado />
              <FilaDato etiqueta="Saldo total" valor={formatearMonto(d.saldoCliente)} separador={false} />
            </Hoja>
          </Aparece>
          <Aparece indice={1}>
            <Hoja relleno={espacios.xl} style={{ gap: espacios.m }}>
              <TituloSeccion titulo="Firma del cliente" subtitulo={`Confirma que debe ${formatearMonto(d.mov.monto)} por este fiado`} />
              <View>
                <PanelFirma
                  etiqueta={d.cliente!.nombre}
                  onCambio={(f) => {
                    setFirma(f);
                    setError(null);
                  }}
                  error={error}
                />
              </View>
            </Hoja>
          </Aparece>
        </>
      )}
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  imagen: { width: '100%', height: 140 },
  texto: { color: neutros.gris, fontSize: 14, lineHeight: 20, textAlign: 'center' },
});
