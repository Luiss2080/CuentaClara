import { FontAwesome6 } from '@expo/vector-icons';
import { Linking, StyleSheet, View } from 'react-native';

import { colores } from '../theme';
import { espacios, fuentes, neutros, sombra } from '../ui/tokens';
import { Text } from './Texto';
import { Pulsa, useDialogos } from './ui';

type Red = { nombre: string; icono: keyof typeof FontAwesome6.glyphMap; color: string; url: string | null };

/** Redes oficiales de CuentaClara. Sin URL todavía: se muestra «Muy pronto». */
const REDES: Red[] = [
  { nombre: 'WhatsApp', icono: 'whatsapp', color: '#25D366', url: null },
  { nombre: 'Facebook', icono: 'facebook', color: '#1877F2', url: null },
  { nombre: 'Instagram', icono: 'instagram', color: '#E4405F', url: null },
  { nombre: 'TikTok', icono: 'tiktok', color: '#000000', url: null },
  { nombre: 'X', icono: 'x-twitter', color: '#000000', url: null },
];

/** Fila «Síguenos en redes» del pie del login (fórmula CrucePass). */
export function Redes() {
  const { avisar } = useDialogos();
  const abrir = (r: Red) => {
    if (r.url) void Linking.openURL(r.url);
    else void avisar({ titulo: 'Muy pronto', mensaje: `Estamos preparando la página de CuentaClara en ${r.nombre}.`, icono: 'megaphone-outline', textoAceptar: 'Entendido' });
  };
  return (
    <View style={estilos.caja}>
      <Text style={estilos.titulo}>Síguenos en redes</Text>
      <View style={estilos.fila}>
        {REDES.map((r) => (
          <Pulsa key={r.nombre} accessibilityLabel={`CuentaClara en ${r.nombre}`} onPress={() => abrir(r)} style={estilos.boton}>
            <FontAwesome6 name={r.icono} size={20} color={r.color} brand />
          </Pulsa>
        ))}
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  caja: { alignItems: 'center', gap: espacios.s, marginTop: espacios.l },
  titulo: { fontSize: 13, fontFamily: fuentes.extra, color: neutros.gris },
  fila: { flexDirection: 'row', gap: espacios.m },
  boton: { width: 46, height: 46, borderRadius: 23, backgroundColor: colores.blanco, alignItems: 'center', justifyContent: 'center', ...sombra },
});
