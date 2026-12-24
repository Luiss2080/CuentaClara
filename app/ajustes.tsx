import { Ionicons } from '@expo/vector-icons';
import Constants from 'expo-constants';
import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Pressable, View } from 'react-native';

import { useSesion } from '../src/auth';
import { Text } from '../src/components/Texto';
import {
  Aparece,
  Avatar,
  BotonDegradado,
  Campo,
  EncabezadoApp,
  Hoja,
  HojaApp,
  ICONOS_AVATAR,
  Insignia,
  OpcionHoja,
  Pantalla,
  Pulsa,
  Separador,
  TituloSeccion,
  TONOS,
  leerAvatar,
  useDialogos,
} from '../src/components/ui';
import { guardarAjuste, leerAjuste } from '../src/db/ajustes';
import { CLAVE_MIN } from '../src/lib/roles';
import { validarNombre } from '../src/lib/validacion';
import { useDiseno } from '../src/ui/diseno';
import { espacios } from '../src/ui/tokens';
import { usePaleta } from '../src/ui/paleta';

/** Cuenta: perfil con avatar, seguridad, preferencias, datos de la tienda, ayuda y legales. */
export default function Ajustes() {
  const pal = usePaleta();
  const db = useSQLiteContext();
  const { usuario, nombreRol, salir, cambiarClave, actualizarPerfil, puede } = useSesion();
  const { avisar, confirmar, toast } = useDialogos();
  const { esTablet } = useDiseno();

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

  const [hojaPerfil, setHojaPerfil] = useState(false);
  const [nombre, setNombre] = useState('');
  const [avatar, setAvatar] = useState<string | null>(null);
  const [errorNombre, setErrorNombre] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      (async () => {
        setTienda((await leerAjuste(db, 'tienda_nombre')) ?? '');
        setDireccion((await leerAjuste(db, 'tienda_direccion')) ?? '');
      })();
    }, [db]),
  );

  function abrirPerfil() {
    setNombre(usuario?.nombre ?? '');
    setAvatar(usuario?.avatar ?? null);
    setErrorNombre(null);
    setHojaPerfil(true);
  }

  async function guardarPerfil() {
    const anterior = { nombre: usuario?.nombre ?? '', avatar: usuario?.avatar ?? null };
    const r = await actualizarPerfil(nombre, avatar);
    if (!r.ok) return setErrorNombre(r.error);
    setHojaPerfil(false);
    toast({ texto: 'Perfil actualizado', icono: 'person-circle', accion: { texto: 'Deshacer', onPress: () => void actualizarPerfil(anterior.nombre, anterior.avatar) } });
  }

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
      toast({ texto: 'Datos de la tienda guardados', icono: 'storefront' });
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

  const encabezado = <EncabezadoApp titulo="Cuenta" subtitulo="Tu perfil, la tienda y la app" />;
  const elegido = leerAvatar(avatar);

  return (
    <Pantalla encabezado={encabezado} barra="ajustes">
      <Aparece>
        <Hoja relleno={espacios.xl} curva className="gap-m">
          <View className="flex-row items-center gap-l">
            <Pulsa onPress={abrirPerfil} accessibilityLabel="Cambiar avatar" className="rounded-pildora">
              <Avatar nombre={usuario?.nombre ?? '?'} clave={usuario?.avatar} tamano={68} />
              <View className="absolute -bottom-[2px] -right-[2px] h-6 w-6 items-center justify-center rounded-pildora border-2 border-superficie bg-marca-secundario">
                <Ionicons name="camera" size={12} color="#FFFFFF" />
              </View>
            </Pulsa>
            <View className="flex-1 gap-xs">
              <Text className="font-extra text-[19px] text-tinta">{usuario?.nombre}</Text>
              <Text className="text-[13.5px] text-gris">@{usuario?.usuario}</Text>
              <Insignia texto={nombreRol} tono="marca" icono={usuario?.rol === 'ayudante' ? 'person' : 'storefront'} />
            </View>
          </View>
          <Separador />
          <OpcionHoja icono="create" texto="Editar perfil" detalle="Nombre visible y avatar" onPress={abrirPerfil} />
        </Hoja>
      </Aparece>

      <View className={esTablet ? 'flex-row items-start gap-l' : 'gap-l'}>
        <Aparece indice={1} className={esTablet ? 'flex-1' : undefined}>
          <Hoja relleno={espacios.m}>
            <View className="px-s pt-s">
              <TituloSeccion titulo="Seguridad y preferencias" />
            </View>
            <OpcionHoja icono="key" texto="Cambiar contraseña" detalle={`Mínimo ${CLAVE_MIN} caracteres`} onPress={() => setHojaClave(true)} />
            <Separador />
            <OpcionHoja icono="options" texto="Preferencias" detalle="Tema, tamaño de letra, avisos y montos ocultos" onPress={() => router.push('/preferencias')} />
            <Separador />
            <OpcionHoja icono="notifications" texto="Avisos" detalle="Deudas viejas y límites" onPress={() => router.push('/avisos')} />
          </Hoja>
        </Aparece>

        <Aparece indice={2} className={esTablet ? 'flex-1' : undefined}>
          <Hoja relleno={espacios.m}>
            <View className="px-s pt-s">
              <TituloSeccion titulo="Ayuda" />
            </View>
            <OpcionHoja icono="help-buoy" texto="Ayuda y preguntas frecuentes" detalle="Cómo usar la libreta" onPress={() => router.push('/ayuda')} />
            <Separador />
            <OpcionHoja icono="chatbox-ellipses" texto="Reclamos y sugerencias" detalle="Anota un problema y sigue su estado" onPress={() => router.push('/reclamos')} />
            <Separador />
            <OpcionHoja icono="document-text" texto="Términos, privacidad y versión" detalle={`CuentaClara ${Constants.expoConfig?.version ?? ''}`} onPress={() => router.push('/acerca')} />
          </Hoja>
        </Aparece>
      </View>

      {puede('configurar') ? (
        <Aparece indice={3}>
          <Hoja relleno={espacios.xl} className="gap-l">
            <TituloSeccion titulo="Tu tienda" subtitulo="Aparece en los recordatorios y comprobantes" />
            <View className={esTablet ? 'flex-row gap-l' : 'gap-l'}>
              <View className={esTablet ? 'flex-1' : undefined}>
                <Campo etiqueta="Nombre de la tienda" icono="storefront" placeholder="Ej.: Tienda Doña Rosa" value={tienda} onChangeText={setTienda} error={errorTienda} />
              </View>
              <View className={esTablet ? 'flex-1' : undefined}>
                <Campo etiqueta="Dirección" icono="location" placeholder="Ej.: Calle Warnes 145" value={direccion} onChangeText={setDireccion} error={errorDireccion} />
              </View>
            </View>
            <BotonDegradado texto="Guardar" icono="checkmark" onPress={guardarTienda} cargando={guardando} />
          </Hoja>
        </Aparece>
      ) : null}

      {puede('configurar') ? (
        <Aparece indice={4}>
          <Hoja relleno={espacios.m}>
            <View className="px-s pt-s">
              <TituloSeccion titulo="Administración" />
            </View>
            <OpcionHoja icono="stats-chart" texto="Estadísticas" detalle="Fiado y cobrado por mes, quién debe más" onPress={() => router.push('/estadisticas')} />
            <Separador />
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
        <Aparece indice={3}>
          <Hoja relleno={espacios.l} className="gap-[6px]">
            <TituloSeccion titulo="Cuenta de ayudante" />
            <Text className="text-[13.5px] leading-[19px] text-gris">
              Puedes anotar fiados y abonos, pedir confirmaciones y mandar recordatorios. Los reportes, el catálogo y los ajustes de la tienda los maneja el dueño.
            </Text>
          </Hoja>
        </Aparece>
      )}

      <Aparece indice={5}>
        <Hoja relleno={espacios.m}>
          <OpcionHoja icono="log-out" texto="Cerrar sesión" detalle="En este teléfono" peligro onPress={cerrarSesion} />
        </Hoja>
      </Aparece>

      <HojaApp visible={hojaClave} titulo="Cambiar contraseña" subtitulo={`Mínimo ${CLAVE_MIN} caracteres`} onCerrar={() => setHojaClave(false)}>
        <View className="gap-l pt-m">
          <Campo etiqueta="Contraseña actual" icono="lock-closed" placeholder="Tu contraseña" value={actual} onChangeText={setActual} error={erroresClave.actual} secreto />
          <Campo etiqueta="Contraseña nueva" icono="key" placeholder="Nueva contraseña" value={nueva} onChangeText={setNueva} error={erroresClave.nueva} secreto />
          <Campo etiqueta="Repite la contraseña nueva" icono="key" placeholder="Repetir" value={repetir} onChangeText={setRepetir} error={erroresClave.repetir} secreto />
          <BotonDegradado texto="Cambiar contraseña" icono="checkmark" onPress={guardarClave} cargando={guardandoClave} />
        </View>
      </HojaApp>

      <HojaApp visible={hojaPerfil} titulo="Editar perfil" subtitulo="Elige un color y un ícono para tu avatar" onCerrar={() => setHojaPerfil(false)}>
        <View className="gap-l pt-m">
          <View className="items-center">
            <Avatar nombre={nombre || usuario?.nombre || '?'} clave={avatar} tamano={84} />
          </View>
          <Campo etiqueta="Nombre visible" icono="person" placeholder="Tu nombre" value={nombre} onChangeText={setNombre} error={errorNombre} />
          <View className="gap-s">
            <Text className="font-extra text-[14px] text-tinta">Color</Text>
            <View className="flex-row flex-wrap gap-s">
              {TONOS.map(([fondo, tinta], i) => {
                const activo = elegido?.tono === i;
                return (
                  <Pressable
                    key={i}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: activo }}
                    accessibilityLabel={`Color ${i + 1}`}
                    onPress={() => setAvatar(`${i}:${elegido?.icono ?? ''}`)}
                    className={`h-11 w-11 items-center justify-center rounded-pildora border-[3px] ${activo ? 'border-marca-secundario' : 'border-transparent'}`}
                    style={{ backgroundColor: fondo }}
                  >
                    <View className="h-4 w-4 rounded-pildora" style={{ backgroundColor: tinta }} />
                  </Pressable>
                );
              })}
            </View>
          </View>
          <View className="gap-s">
            <Text className="font-extra text-[14px] text-tinta">Ícono</Text>
            <View className="flex-row flex-wrap gap-s">
              <Pressable
                accessibilityRole="radio"
                accessibilityState={{ selected: !elegido?.icono }}
                accessibilityLabel="Iniciales"
                onPress={() => setAvatar(`${elegido?.tono ?? 0}:`)}
                className={`h-11 min-w-[44px] items-center justify-center rounded-pildora border-[1.5px] px-m ${!elegido?.icono ? 'border-marca-secundario bg-marca-suave' : 'border-linea bg-superficie'}`}
              >
                <Text className="font-extra text-[13px] text-acento">Iniciales</Text>
              </Pressable>
              {ICONOS_AVATAR.map((ic) => {
                const activo = elegido?.icono === ic;
                return (
                  <Pressable
                    key={ic}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: activo }}
                    accessibilityLabel={`Ícono ${ic}`}
                    onPress={() => setAvatar(`${elegido?.tono ?? 0}:${ic}`)}
                    className={`h-11 w-11 items-center justify-center rounded-pildora border-[1.5px] ${activo ? 'border-marca-secundario bg-marca-suave' : 'border-linea bg-superficie'}`}
                  >
                    <Ionicons name={ic} size={20} color={pal.acento} />
                  </Pressable>
                );
              })}
            </View>
          </View>
          <BotonDegradado texto="Guardar perfil" icono="checkmark" onPress={() => void guardarPerfil()} />
        </View>
      </HojaApp>
    </Pantalla>
  );
}
