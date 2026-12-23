import Constants from 'expo-constants';
import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { useSesion } from '../src/auth';
import { Text } from '../src/components/Texto';
import { Aparece, BotonDegradado, Campo, EncabezadoApp, Hoja, HojaApp, Insignia, OpcionHoja, Pantalla, Separador, TituloSeccion, useDialogos } from '../src/components/ui';
import { guardarAjuste, leerAjuste } from '../src/db/ajustes';
import { CLAVE_MIN } from '../src/lib/roles';
import { validarNombre } from '../src/lib/validacion';
import { colores } from '../src/theme';
import { espacios, fuentes, neutros } from '../src/ui/tokens';

export default function Ajustes() {
  const db = useSQLiteContext();
  const { usuario, nombreRol, salir, cambiarClave, puede } = useSesion();
  const { avisar, confirmar } = useDialogos();

  const [tienda, setTienda] = useState('');
  const [errorTienda, setErrorTienda] = useState<string | null>(null);
  const [direccion, setDireccion] = useState('');
  const [errorDireccion, setErrorDireccion] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);

  const [hojaClave, setHojaClave] = useState(false);
  const [actual, setActual] = useState('');
  const [nueva, setNueva] = useState('');
  const [repetir, setRepetir] = useState('');
  const [erroresClave, setErroresClave] = useState<{ actual?: string; nueva?: string; repetir?: string }>({});
  const [guardandoClave, setGuardandoClave] = useState(false);

  useFocusEffect(
    useCallback(() => {
      (async () => {
        setTienda((await leerAjuste(db, 'tienda_nombre')) ?? '');
        setDireccion((await leerAjuste(db, 'tienda_direccion')) ?? '');
      })();
    }, [db]),
  );

  async function guardarTienda() {
    const eT = validarNombre(tienda, { minimo: 3, maximo: 60 });
    const eD = direccion.length > 120 ? 'Usa como máximo 120 caracteres' : null;
    setErrorTienda(eT);
    setErrorDireccion(eD);
    if (eT || eD) return;
    setGuardando(true);
    try {
      await guardarAjuste(db, 'tienda_nombre', tienda.trim());
      await guardarAjuste(db, 'tienda_direccion', direccion.trim());
      void avisar({ titulo: 'Guardado correctamente.', mensaje: 'El nombre nuevo aparece en los mensajes y comprobantes.', tipo: 'exito' });
    } catch {
      void avisar({ titulo: 'No se pudo guardar. Intenta de nuevo.', tipo: 'error' });
    } finally {
      setGuardando(false);
    }
  }

  async function guardarClave() {
    const e: typeof erroresClave = {};
    if (!actual) e.actual = 'Completa este campo';
    if (nueva.length < CLAVE_MIN) e.nueva = `Usa al menos ${CLAVE_MIN} caracteres`;
    if (repetir !== nueva) e.repetir = 'Las contraseñas no coinciden';
    setErroresClave(e);
    if (Object.keys(e).length) return;
    setGuardandoClave(true);
    const r = await cambiarClave(actual, nueva);
    setGuardandoClave(false);
    if (!r.ok) {
      setErroresClave({ [r.campo === 'nueva' ? 'nueva' : 'actual']: r.error });
      return;
    }
    setHojaClave(false);
    setActual('');
    setNueva('');
    setRepetir('');
    void avisar({ titulo: 'Contraseña cambiada', mensaje: 'La próxima vez entra con la contraseña nueva.', tipo: 'exito' });
  }

  async function cerrarSesion() {
    const ok = await confirmar({ titulo: '¿Cerrar sesión?', mensaje: 'Tus datos quedan guardados en este teléfono.', icono: 'log-out-outline', textoAceptar: 'Cerrar sesión' });
    if (ok) await salir();
  }

  const encabezado = <EncabezadoApp titulo="Ajustes" subtitulo="Tu cuenta, la tienda y los datos" />;

  return (
    <Pantalla encabezado={encabezado} barra="ajustes">
      <Aparece>
        <Hoja relleno={espacios.xl} style={{ gap: espacios.m }}>
          <View style={estilos.perfil}>
            <View style={estilos.avatar}>
              <Text style={estilos.avatarTexto}>{usuario?.nombre.charAt(0) ?? '?'}</Text>
            </View>
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={estilos.nombre}>{usuario?.nombre}</Text>
              <Text style={estilos.gris}>@{usuario?.usuario}</Text>
              <Insignia texto={nombreRol} tono="marca" icono={usuario?.rol === 'ayudante' ? 'person' : 'storefront'} />
            </View>
          </View>
          <Separador />
          <OpcionHoja icono="key" texto="Cambiar contraseña" detalle={`Mínimo ${CLAVE_MIN} caracteres`} onPress={() => setHojaClave(true)} />
          <OpcionHoja icono="log-out" texto="Cerrar sesión" peligro onPress={cerrarSesion} />
        </Hoja>
      </Aparece>

      {puede('configurar') ? (
        <Aparece indice={1}>
          <Hoja relleno={espacios.xl} style={{ gap: espacios.l }}>
            <TituloSeccion titulo="Tu tienda" subtitulo="Aparece en los recordatorios y comprobantes" />
            <Campo etiqueta="Nombre de la tienda" icono="storefront" placeholder="Ej.: Tienda Doña Rosa" value={tienda} onChangeText={setTienda} error={errorTienda} />
            <Campo etiqueta="Dirección" icono="location" placeholder="Ej.: Calle Warnes 145" value={direccion} onChangeText={setDireccion} error={errorDireccion} />
            <BotonDegradado texto="Guardar" icono="checkmark" onPress={guardarTienda} cargando={guardando} />
          </Hoja>
        </Aparece>
      ) : null}

      {puede('configurar') ? (
        <Aparece indice={2}>
          <Hoja relleno={espacios.m}>
            <OpcionHoja icono="bar-chart" texto="Reporte de antigüedad" detalle="Deudas de 0-30, 31-60 y más de 60 días" onPress={() => router.push('/reportes')} />
            <Separador />
            <OpcionHoja icono="pricetags" texto="Catálogo de productos" detalle="Para anotar fiados con un toque" onPress={() => router.push('/productos')} />
            <Separador />
            <OpcionHoja icono="logo-whatsapp" texto="Mensajes de WhatsApp" detalle="Recordatorio y pedido de confirmación" onPress={() => router.push('/plantillas')} />
            <Separador />
            <OpcionHoja icono="person-add" texto="Ayudantes" detalle="Cuentas que atienden el mostrador" onPress={() => router.push('/usuarios')} />
            <Separador />
            <OpcionHoja icono="cloud-download" texto="Respaldo de datos" detalle="Guardar o restaurar un archivo" onPress={() => router.push('/respaldo')} />
          </Hoja>
        </Aparece>
      ) : (
        <Aparece indice={1}>
          <Hoja relleno={espacios.l} style={{ gap: 6 }}>
            <TituloSeccion titulo="Cuenta de ayudante" />
            <Text style={estilos.gris}>Puedes anotar fiados y abonos, pedir confirmaciones y mandar recordatorios. Los reportes, el catálogo y los ajustes de la tienda los maneja el dueño.</Text>
          </Hoja>
        </Aparece>
      )}

      <Aparece indice={3}>
        <Hoja relleno={espacios.l} style={{ gap: 6 }}>
          <TituloSeccion titulo="Acerca de" />
          <Text style={estilos.gris}>CuentaClara {Constants.expoConfig?.version ?? ''} · La libreta de fiados de tu tienda. Funciona sin internet: los datos se guardan solo en este teléfono.</Text>
        </Hoja>
      </Aparece>

      <HojaApp visible={hojaClave} titulo="Cambiar contraseña" subtitulo={`Mínimo ${CLAVE_MIN} caracteres`} onCerrar={() => setHojaClave(false)}>
        <View style={{ gap: espacios.l, paddingTop: espacios.m }}>
          <Campo etiqueta="Contraseña actual" icono="lock-closed" placeholder="Tu contraseña" value={actual} onChangeText={setActual} error={erroresClave.actual} secreto />
          <Campo etiqueta="Contraseña nueva" icono="key" placeholder="Nueva contraseña" value={nueva} onChangeText={setNueva} error={erroresClave.nueva} secreto />
          <Campo etiqueta="Repite la contraseña nueva" icono="key" placeholder="Repetir" value={repetir} onChangeText={setRepetir} error={erroresClave.repetir} secreto />
          <BotonDegradado texto="Cambiar contraseña" icono="checkmark" onPress={guardarClave} cargando={guardandoClave} />
        </View>
      </HojaApp>
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  perfil: { flexDirection: 'row', alignItems: 'center', gap: espacios.l },
  avatar: { width: 64, height: 64, borderRadius: 22, backgroundColor: colores.primario, alignItems: 'center', justifyContent: 'center' },
  avatarTexto: { color: colores.blanco, fontSize: 26, fontFamily: fuentes.extra },
  nombre: { fontSize: 18, fontFamily: fuentes.extra, color: neutros.tinta },
  gris: { color: neutros.gris, fontSize: 13.5, lineHeight: 19 },
});
