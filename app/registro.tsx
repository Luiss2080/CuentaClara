import { router } from 'expo-router';
import { useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, StyleSheet, View } from 'react-native';

import { useSesion } from '../src/auth';
import { Text } from '../src/components/Texto';
import { Aparece, BotonDegradado, Campo, EncabezadoApp, Hoja, Pantalla, TituloSeccion } from '../src/components/ui';
import { colores } from '../src/theme';
import { imagenes } from '../src/ui/imagenes';
import { espacios, fuentes, neutros } from '../src/ui/tokens';

/** Registro de un dueño nuevo: crea su tienda con la libreta vacía y entra. */
export default function Registro() {
  const { registrar } = useSesion();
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
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Pantalla encabezado={<EncabezadoApp titulo="Crear tienda" subtitulo="Tu libreta de fiados, en el teléfono" onAtras={() => router.back()} />}>
        <Aparece>
          <Hoja relleno={espacios.xl} style={{ gap: espacios.l }}>
            <Image source={imagenes.ilustraciones.bienvenida} style={estilos.imagen} resizeMode="contain" accessibilityIgnoresInvertColors />
            <TituloSeccion titulo="Tus datos" subtitulo="Después puedes crear cuentas para tus ayudantes" />
            <Campo etiqueta="Tu nombre" icono="person" placeholder="Ej.: Rosa Mamani" value={nombre} onChangeText={setNombre} error={errores.nombre} autoCapitalize="words" />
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
            <Campo etiqueta="Contraseña" icono="lock-closed" placeholder="Mínimo 6 caracteres" secreto value={clave} onChangeText={setClave} error={errores.clave} />
            <Campo
              etiqueta="Repetir contraseña"
              icono="shield-checkmark"
              placeholder="Escribila de nuevo"
              secreto
              value={repetir}
              onChangeText={setRepetir}
              error={errores.repetir}
              onSubmitEditing={enviar}
            />
            {errores.general ? <Text style={estilos.error}>{errores.general}</Text> : null}
            <BotonDegradado texto="Crear tienda y entrar" icono="storefront-outline" onPress={enviar} cargando={enviando} />
            <View style={estilos.nota}>
              <Text style={estilos.notaTexto}>La cuenta y la libreta quedan solo en este teléfono. Haz respaldos desde Ajustes.</Text>
            </View>
          </Hoja>
        </Aparece>
      </Pantalla>
    </KeyboardAvoidingView>
  );
}

const estilos = StyleSheet.create({
  imagen: { width: '100%', height: 150 },
  error: { color: colores.peligro, fontFamily: fuentes.negrita },
  nota: { alignItems: 'center' },
  notaTexto: { color: neutros.gris, fontSize: 12.5, textAlign: 'center' },
});
