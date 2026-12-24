import { router } from 'expo-router';
import { useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, View } from 'react-native';

import { useSesion } from '../src/auth';
import { Text } from '../src/components/Texto';
import { Aparece, BotonDegradado, Campo, EncabezadoApp, Hoja, Pantalla, TituloSeccion } from '../src/components/ui';
import { useDiseno } from '../src/ui/diseno';
import { imagenes } from '../src/ui/imagenes';
import { espacios } from '../src/ui/tokens';

/** Registro de un dueño nuevo: crea su tienda con la libreta vacía y entra. */
export default function Registro() {
  const { registrar } = useSesion();
  const { esTablet } = useDiseno();
  // En tablet los campos van de a dos por fila.
  const fila = esTablet ? 'flex-row items-start gap-l' : 'gap-l';
  const celda = esTablet ? 'flex-1' : '';
  const [nombre, setNombre] = useState('');
  const [tienda, setTienda] = useState('');
  const [usuario, setUsuario] = useState('');
  const [clave, setClave] = useState('');
  const [repetir, setRepetir] = useState('');
  const [errores, setErrores] = useState<Record<string, string | undefined>>({});
  const [enviando, setEnviando] = useState(false);

  async function enviar() {
    if (clave && repetir !== clave) return setErrores({ repetir: 'Las contraseñas no coinciden' });
    setEnviando(true);
    const r = await registrar({ nombre, tienda, usuario, clave });
    setEnviando(false);
    if (!r.ok) setErrores({ [r.campo ?? 'general']: r.error });
  }

  return (
    <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Pantalla encabezado={<EncabezadoApp titulo="Crear tienda" subtitulo="Tu libreta de fiados, en el teléfono" onAtras={() => router.back()} />}>
        <Aparece>
          <Hoja relleno={espacios.xl} className="gap-l">
            <Image source={imagenes.ilustraciones.bienvenida} style={{ width: '100%', height: 150 }} resizeMode="contain" accessibilityIgnoresInvertColors />
            <TituloSeccion titulo="Tus datos" subtitulo="Después puedes crear cuentas para tus ayudantes" />
            <View className={fila}>
              <View className={celda}>
                <Campo etiqueta="Tu nombre" icono="person" placeholder="Ej.: Rosa Mamani" value={nombre} onChangeText={setNombre} error={errores.nombre} autoCapitalize="words" />
              </View>
              <View className={celda}>
                <Campo
                  etiqueta="Nombre de la tienda"
                  icono="storefront"
                  placeholder="Ej.: Tienda Doña Rosa"
                  value={tienda}
                  onChangeText={setTienda}
                  error={errores.tienda}
                  autoCapitalize="words"
                  ayuda="Aparece en los recordatorios y comprobantes."
                />
              </View>
            </View>
            <Campo
              etiqueta="Usuario"
              icono="at"
              placeholder="Ej.: rosa"
              value={usuario}
              onChangeText={setUsuario}
              error={errores.usuario}
              autoCapitalize="none"
              ayuda="Sin espacios ni tildes. Lo usas para entrar."
            />
            <View className={fila}>
              <View className={celda}>
                <Campo etiqueta="Contraseña" icono="lock-closed" placeholder="Mínimo 6 caracteres" secreto value={clave} onChangeText={setClave} error={errores.clave} />
              </View>
              <View className={celda}>
                <Campo
                  etiqueta="Repetir contraseña"
                  icono="shield-checkmark"
                  placeholder="Escríbela de nuevo"
                  secreto
                  value={repetir}
                  onChangeText={setRepetir}
                  error={errores.repetir}
                  onSubmitEditing={enviar}
                />
              </View>
            </View>
            {errores.general ? <Text className="text-peligro dark:text-peligro-claro font-negrita">{errores.general}</Text> : null}
            <BotonDegradado texto="Crear tienda y entrar" icono="storefront-outline" onPress={enviar} cargando={enviando} />
            <View className="items-center">
              <Text className="text-gris text-[12.5px] text-center">La cuenta y la libreta quedan solo en este teléfono. Haz respaldos desde Cuenta.</Text>
            </View>
          </Hoja>
        </Aparece>
      </Pantalla>
    </KeyboardAvoidingView>
  );
}
