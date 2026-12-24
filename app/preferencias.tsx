import { router } from 'expo-router';
import { View } from 'react-native';

import { Text } from '../src/components/Texto';
import { Aparece, Chips, EncabezadoApp, Hoja, Interruptor, Pantalla, Separador, TituloSeccion, useDialogos } from '../src/components/ui';
import { useAvisos } from '../src/components/useAvisos';
import { HORAS_AVISO, textoAvisoDiario, type HoraAviso } from '../src/lib/avisoDiario';
import { avisosDisponibles, cancelarAvisoDiario, programarAvisoDiario } from '../src/ui/notificaciones';
import { usePreferencias } from '../src/ui/preferencias';
import type { TamanoTexto, Tema } from '../src/ui/tema';
import { espacios } from '../src/ui/tokens';

/** Preferencias del teléfono: tema, tamaño de letra, avisos, montos ocultos, animaciones y la bienvenida. */
export default function Preferencias() {
  const p = usePreferencias();
  const { toast, avisar } = useDialogos();
  const { avisos, cargar } = useAvisos();

  async function cambiarAvisoDiario(activo: boolean, hora: HoraAviso = p.horaAviso) {
    if (!activo) {
      p.cambiar('avisoDiario', false);
      await cancelarAvisoDiario();
      return;
    }
    if (!avisosDisponibles) {
      return void avisar({ titulo: 'Solo en el teléfono', mensaje: 'En la vista web no hay avisos. Mientras tanto, revisa la campana del inicio.', tipo: 'info' });
    }
    const lista = avisos ?? (await cargar());
    const r = await programarAvisoDiario(hora, textoAvisoDiario(lista));
    if (r === 'ok') {
      p.cambiar('avisoDiario', true);
      p.cambiar('horaAviso', hora);
      toast({ texto: `Te avisamos todos los días a las ${hora}:00`, icono: 'alarm' });
    } else {
      p.cambiar('avisoDiario', false);
      void avisar({
        titulo: r === 'sin_permiso' ? 'Sin permiso para avisar' : 'No se pudo programar',
        mensaje:
          r === 'sin_permiso'
            ? 'Activa las notificaciones de CuentaClara en los ajustes del teléfono. Mientras tanto, la campana del inicio muestra lo mismo.'
            : 'Intenta de nuevo más tarde. La campana del inicio muestra lo mismo.',
        tipo: 'error',
      });
    }
  }

  const encabezado = <EncabezadoApp titulo="Preferencias" subtitulo="Valen para este teléfono" onAtras={() => (router.canGoBack() ? router.back() : router.replace('/ajustes'))} />;

  return (
    <Pantalla encabezado={encabezado}>
      <Aparece>
        <Hoja relleno={espacios.l} className="gap-s">
          <TituloSeccion titulo="Apariencia" subtitulo="Cómo se ve la app en este teléfono" />
          <View className="gap-s py-s">
            <Text className="font-extra text-[15px] text-tinta">Tema</Text>
            <Chips<Tema>
              etiqueta="Tema de la app"
              valor={p.tema}
              onCambiar={(v) => p.cambiar('tema', v)}
              opciones={[
                { valor: 'claro', texto: 'Claro', icono: 'sunny-outline' },
                { valor: 'oscuro', texto: 'Oscuro', icono: 'moon-outline' },
                { valor: 'sistema', texto: 'Sistema', icono: 'phone-portrait-outline' },
              ]}
            />
            <Text className="text-[13px] text-gris">«Sistema» usa el mismo tema que tu teléfono.</Text>
          </View>
          <Separador />
          <View className="gap-s py-s">
            <Text className="font-extra text-[15px] text-tinta">Tamaño de la letra</Text>
            <Chips<TamanoTexto>
              etiqueta="Tamaño de la letra"
              valor={p.tamanoTexto}
              onCambiar={(v) => p.cambiar('tamanoTexto', v)}
              opciones={[
                { valor: 'normal', texto: 'Normal' },
                { valor: 'grande', texto: 'Grande' },
                { valor: 'muy_grande', texto: 'Muy grande' },
              ]}
            />
            <View className="rounded-campo bg-fondo p-m">
              <Text className="text-[15px] text-tinta">Así se ve el texto: Ana debe Bs 120,50 desde el lunes.</Text>
            </View>
          </View>
        </Hoja>
      </Aparece>

      <Aparece indice={1}>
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
          <Interruptor
            icono="create"
            texto="Fiados sin confirmar"
            detalle="Para pedir la firma o el OK por WhatsApp"
            valor={p.avisarSinConfirmar}
            onCambiar={(v) => p.cambiar('avisarSinConfirmar', v)}
          />
          <Separador />
          <Interruptor
            icono="alarm"
            texto="Aviso diario en el teléfono"
            detalle={avisosDisponibles ? 'Un resumen de lo pendiente, sin nombres de clientes' : 'Disponible en la app del teléfono'}
            valor={p.avisoDiario}
            onCambiar={(v) => void cambiarAvisoDiario(v)}
          />
          {p.avisoDiario ? (
            <View className="gap-s pb-s">
              <Text className="font-extra text-[15px] text-tinta">Hora del aviso</Text>
              <Chips<HoraAviso>
                etiqueta="Hora del aviso diario"
                valor={p.horaAviso}
                onCambiar={(h) => void cambiarAvisoDiario(true, h)}
                opciones={HORAS_AVISO.map((h) => ({ valor: h, texto: `${h}:00` }))}
              />
            </View>
          ) : null}
        </Hoja>
      </Aparece>

      <Aparece indice={2}>
        <Hoja relleno={espacios.l} className="gap-s">
          <TituloSeccion titulo="Privacidad y pantalla" />
          <Interruptor icono="eye-off" texto="Ocultar montos al abrir" detalle="El total del inicio se ve al tocar el ojo" valor={p.ocultarMontos} onCambiar={(v) => p.cambiar('ocultarMontos', v)} />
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

      <Aparece indice={3}>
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
      <Text className="px-s text-center text-[12.5px] text-gris">El tamaño elegido se suma al que tengas en los ajustes del teléfono.</Text>
    </Pantalla>
  );
}
