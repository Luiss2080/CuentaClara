import { router } from 'expo-router';
import { View } from 'react-native';

import { Text } from '../src/components/Texto';
import { Aparece, Chips, EncabezadoApp, Hoja, Interruptor, Pantalla, Separador, TituloSeccion, useDialogos } from '../src/components/ui';
import { usePreferencias } from '../src/ui/preferencias';
import { espacios } from '../src/ui/tokens';

/** Preferencias del teléfono: avisos, montos ocultos, animaciones y la bienvenida. */
export default function Preferencias() {
  const p = usePreferencias();
  const { toast } = useDialogos();

  const encabezado = <EncabezadoApp titulo="Preferencias" subtitulo="Valen para este teléfono" onAtras={() => (router.canGoBack() ? router.back() : router.replace('/ajustes'))} />;

  return (
    <Pantalla encabezado={encabezado}>
      <Aparece>
        <Hoja relleno={espacios.l} className="gap-s">
          <TituloSeccion titulo="Avisos" subtitulo="Qué aparece en la campana del inicio" />
          <View className="gap-s py-s">
            <Text className="font-extra text-[15px] text-tinta">Avisar de una deuda vieja desde</Text>
            <Chips<30 | 60 | 90>
              etiqueta="Días para avisar de una deuda vieja"
              valor={p.diasDeudaVieja}
              onCambiar={(v) => p.cambiar('diasDeudaVieja', v)}
              opciones={[
                { valor: 30, texto: '30 días' },
                { valor: 60, texto: '60 días' },
                { valor: 90, texto: '90 días' },
              ]}
            />
          </View>
          <Separador />
          <Interruptor icono="speedometer" texto="Clientes cerca del límite" detalle="Desde el 80 % del límite de crédito" valor={p.avisarLimite} onCambiar={(v) => p.cambiar('avisarLimite', v)} />
          <Separador />
          <Interruptor icono="create" texto="Fiados sin confirmar" detalle="Para pedir la firma o el OK por WhatsApp" valor={p.avisarSinConfirmar} onCambiar={(v) => p.cambiar('avisarSinConfirmar', v)} />
        </Hoja>
      </Aparece>

      <Aparece indice={1}>
        <Hoja relleno={espacios.l} className="gap-s">
          <TituloSeccion titulo="Privacidad y pantalla" />
          <Interruptor
            icono="eye-off"
            texto="Ocultar montos al abrir"
            detalle="El total del inicio se ve al tocar el ojo"
            valor={p.ocultarMontos}
            onCambiar={(v) => p.cambiar('ocultarMontos', v)}
          />
          <Separador />
          <Interruptor
            icono="sparkles"
            texto="Reducir animaciones"
            detalle="Sin movimientos al entrar, contar ni deslizar"
            valor={p.reducirMovimiento}
            onCambiar={(v) => p.cambiar('reducirMovimiento', v)}
          />
        </Hoja>
      </Aparece>

      <Aparece indice={2}>
        <Hoja relleno={espacios.l} className="gap-s">
          <TituloSeccion titulo="Bienvenida" />
          <Interruptor
            icono="images"
            texto="Mostrar la bienvenida otra vez"
            detalle="Los 3 pasos aparecen al cerrar sesión"
            valor={!p.bienvenida}
            onCambiar={(v) => {
              p.cambiar('bienvenida', !v);
              if (v) toast({ texto: 'La verás al cerrar sesión', icono: 'images' });
            }}
          />
        </Hoja>
      </Aparece>
      <Text className="px-s text-center text-[12.5px] text-gris">El tamaño de la letra sigue la configuración del teléfono.</Text>
    </Pantalla>
  );
}
