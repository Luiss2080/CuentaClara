import '../global.css';
import '../src/ui/interop';
import { useAbrirDesdeAviso } from '../src/ui/notificaciones';

import { Nunito_400Regular, Nunito_600SemiBold, Nunito_700Bold, Nunito_800ExtraBold, useFonts } from '@expo-google-fonts/nunito';
import { Stack } from 'expo-router';
import { SQLiteProvider, type SQLiteDatabase } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useRef } from 'react';
import { ActivityIndicator, View } from 'react-native';

import { SesionProvider, useSesion } from '../src/auth';
import { DialogosProvider } from '../src/components/ui';
import { archivoTienda, DB_CUENTAS } from '../src/db';
import { prepararCuentas, prepararTienda } from '../src/db/preparar';
import { colores } from '../src/theme';
import { PreferenciasProvider } from '../src/ui/preferencias';
import { neutros } from '../src/ui/tokens';

function Cargando() {
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: neutros.fondoClaro }}>
      <ActivityIndicator size="large" color={colores.secundario} />
    </View>
  );
}

/**
 * Navegación con rutas protegidas: sin sesión solo se ve el acceso; las pantallas de
 * administración (reportes, catálogo, plantillas, ayudantes y respaldo) son del dueño.
 */
function Raiz() {
  const { cargando, usuario, puede, tiendaNueva } = useSesion();
  useAbrirDesdeAviso(!!usuario);
  const tienda = usuario?.tienda ?? null;
  // El nombre de una tienda recién creada se lee por referencia: así onInit no cambia con él.
  const nombreNuevo = useRef(tiendaNueva);
  nombreNuevo.current = tiendaNueva;
  // onInit estable: si cambiara en cada render, SQLiteProvider cerraría y reabriría la base y
  // volvería a montar la navegación (al guardar el perfil o una preferencia volvías al Inicio).
  const alAbrirTienda = useCallback((db: SQLiteDatabase) => prepararTienda(db, tienda ?? '', nombreNuevo.current), [tienda]);
  if (cargando) return <Cargando />;

  const pila = (
    <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right', contentStyle: { backgroundColor: neutros.fondoClaro } }}>
      <Stack.Protected guard={!!usuario}>
        <Stack.Screen name="index" />
        <Stack.Screen name="clientes" />
        <Stack.Screen name="cliente" />
        <Stack.Screen name="cliente/[id]" />
        <Stack.Screen name="fiado" />
        <Stack.Screen name="abono" />
        <Stack.Screen name="movimiento/[id]" />
        <Stack.Screen name="confirmar/[id]" />
        <Stack.Screen name="cobrar" />
        <Stack.Screen name="ajustes" />
        <Stack.Screen name="avisos" />
        <Stack.Screen name="historial" />
        <Stack.Screen name="preferencias" />
        <Stack.Screen name="ayuda" />
        <Stack.Screen name="reclamos" />
        <Stack.Screen name="acerca" />
        <Stack.Protected guard={puede('configurar')}>
          <Stack.Screen name="reportes" />
          <Stack.Screen name="estadisticas" />
          <Stack.Screen name="productos" />
          <Stack.Screen name="plantillas" />
          <Stack.Screen name="usuarios" />
          <Stack.Screen name="respaldo" />
        </Stack.Protected>
      </Stack.Protected>
      <Stack.Protected guard={!usuario}>
        <Stack.Screen name="login" />
        <Stack.Screen name="registro" />
        <Stack.Screen name="bienvenida" options={{ animation: 'fade' }} />
      </Stack.Protected>
    </Stack>
  );

  if (!usuario) return pila;
  const archivo = archivoTienda(usuario.tienda);
  // Cada tienda tiene su base: al cambiar de cuenta se abre la que corresponde.
  return (
    <SQLiteProvider key={archivo} databaseName={archivo} onInit={alAbrirTienda}>
      {pila}
    </SQLiteProvider>
  );
}

export default function RootLayout() {
  const [fuentesListas, errorFuentes] = useFonts({ Nunito_400Regular, Nunito_600SemiBold, Nunito_700Bold, Nunito_800ExtraBold });
  // Si las fuentes fallan, se sigue con la del sistema en vez de bloquear la app.
  if (!fuentesListas && !errorFuentes) return null;

  return (
    <SQLiteProvider databaseName={DB_CUENTAS} onInit={prepararCuentas}>
      <PreferenciasProvider>
        <DialogosProvider>
          <SesionProvider>
            <StatusBar style="light" />
            <Raiz />
          </SesionProvider>
        </DialogosProvider>
      </PreferenciasProvider>
    </SQLiteProvider>
  );
}
