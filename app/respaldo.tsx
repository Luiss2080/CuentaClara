import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { Image, StyleSheet } from 'react-native';

import { useSesion } from '../src/auth';
import { Text } from '../src/components/Texto';
import { Aparece, BotonDegradado, EncabezadoApp, FilaDato, Hoja, Pantalla, TituloSeccion, useDialogos } from '../src/components/ui';
import { compartirTexto, elegirArchivoTexto } from '../src/lib/archivos';
import { fechaCorta } from '../src/lib/fechas';
import { hoyISO } from '../src/lib/format';
import { crearRespaldo, leerRespaldo, restaurarRespaldo, resumenRespaldo } from '../src/lib/respaldo';
import { imagenes } from '../src/ui/imagenes';
import { espacios, neutros } from '../src/ui/tokens';

/** Respaldo (F4-T2): guardar toda la libreta en un archivo y restaurarla en otro teléfono. */
export default function Respaldo() {
  const db = useSQLiteContext();
  const { usuario } = useSesion();
  const { avisar, confirmar } = useDialogos();
  const [trabajando, setTrabajando] = useState<'exportar' | 'importar' | null>(null);

  async function exportar() {
    setTrabajando('exportar');
    try {
      const r = await crearRespaldo(db, usuario?.tienda ?? null);
      await compartirTexto(`cuentaclara-respaldo-${hoyISO()}.json`, JSON.stringify(r), 'application/json');
      const n = resumenRespaldo(r);
      void avisar({ titulo: 'Respaldo listo', mensaje: `${n.clientes} clientes, ${n.fiados} fiados y ${n.abonos} abonos. Guardalo en tu correo o en la nube.`, tipo: 'exito' });
    } catch (e) {
      void avisar({ titulo: 'No se pudo crear el respaldo', mensaje: e instanceof Error ? e.message : undefined, tipo: 'error' });
    } finally {
      setTrabajando(null);
    }
  }

  async function importar() {
    setTrabajando('importar');
    try {
      const archivo = await elegirArchivoTexto();
      if (!archivo) return;
      const r = leerRespaldo(archivo.texto);
      const n = resumenRespaldo(r);
      const ok = await confirmar({
        titulo: 'Restaurar el respaldo',
        mensaje: `Del ${fechaCorta(r.creado.slice(0, 10))}: ${n.clientes} clientes, ${n.fiados} fiados, ${n.abonos} abonos y ${n.productos} productos. Reemplaza todos los datos actuales de la tienda y no se puede deshacer.`,
        icono: 'cloud-upload-outline',
        textoAceptar: 'Restaurar',
        peligro: true,
      });
      if (!ok) return;
      await restaurarRespaldo(db, r);
      await avisar({ titulo: 'Datos restaurados', tipo: 'exito' });
      router.replace('/');
    } catch (e) {
      void avisar({ titulo: 'No se pudo restaurar', mensaje: e instanceof Error ? e.message : 'Intentá de nuevo.', tipo: 'error' });
    } finally {
      setTrabajando(null);
    }
  }

  return (
    <Pantalla encabezado={<EncabezadoApp titulo="Respaldo de datos" subtitulo="Guardá o restaurá un archivo" onAtras={() => (router.canGoBack() ? router.back() : router.replace('/ajustes'))} />}>
      <Aparece>
        <Hoja relleno={espacios.xl} style={{ gap: espacios.m, alignItems: 'stretch' }}>
          <Image source={imagenes.ilustraciones.respaldo} style={estilos.imagen} resizeMode="contain" accessibilityIgnoresInvertColors />
          <Text style={estilos.texto}>La libreta vive solo en este teléfono. Guardá un respaldo cada semana y antes de cambiar de teléfono.</Text>
          <BotonDegradado texto="Guardar respaldo" icono="cloud-download-outline" onPress={exportar} cargando={trabajando === 'exportar'} />
          <BotonDegradado texto="Restaurar desde archivo" icono="cloud-upload-outline" variante="contorno" onPress={importar} cargando={trabajando === 'importar'} />
        </Hoja>
      </Aparece>
      <Aparece indice={1}>
        <Hoja relleno={espacios.l}>
          <TituloSeccion titulo="Qué incluye" />
          <FilaDato etiqueta="Clientes, teléfonos y límites" valor="Sí" />
          <FilaDato etiqueta="Fiados con sus productos" valor="Sí" />
          <FilaDato etiqueta="Abonos y anulaciones" valor="Sí" />
          <FilaDato etiqueta="Confirmaciones y firmas" valor="Sí" />
          <FilaDato etiqueta="Catálogo y mensajes" valor="Sí" />
          <FilaDato etiqueta="Usuarios y contraseñas" valor="No (quedan en el teléfono)" separador={false} />
        </Hoja>
      </Aparece>
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  imagen: { width: '100%', height: 150 },
  texto: { color: neutros.gris, fontSize: 14, lineHeight: 20, textAlign: 'center' },
});
