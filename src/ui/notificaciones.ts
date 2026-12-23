import { router } from 'expo-router';
import { useEffect } from 'react';
import { Platform } from 'react-native';

import type { HoraAviso } from '../lib/avisoDiario';

/** Identificador fijo: al volver a programar se reemplaza el aviso anterior. */
const ID_AVISO = 'aviso-diario';
const CANAL = 'avisos';

export type ResultadoAviso = 'ok' | 'sin_permiso' | 'no_disponible';

/** En la vista web no hay avisos locales: la función existe solo en el teléfono. */
export const avisosDisponibles = Platform.OS !== 'web';

async function modulo() {
  return import('expo-notifications');
}

/** Programa (o reprograma) el aviso diario con lo pendiente de la libreta. */
export async function programarAvisoDiario(hora: HoraAviso, texto: { titulo: string; cuerpo: string }, pedirPermiso = true): Promise<ResultadoAviso> {
  if (!avisosDisponibles) return 'no_disponible';
  try {
    const N = await modulo();
    let permiso = await N.getPermissionsAsync();
    if (!permiso.granted && pedirPermiso && permiso.canAskAgain) permiso = await N.requestPermissionsAsync();
    if (!permiso.granted) return 'sin_permiso';
    if (Platform.OS === 'android') await N.setNotificationChannelAsync(CANAL, { name: 'Avisos de la libreta', importance: N.AndroidImportance.DEFAULT });
    await N.cancelScheduledNotificationAsync(ID_AVISO).catch(() => undefined);
    await N.scheduleNotificationAsync({
      identifier: ID_AVISO,
      content: { title: texto.titulo, body: texto.cuerpo, data: { ruta: '/avisos' } },
      trigger: { type: N.SchedulableTriggerInputTypes.DAILY, hour: hora, minute: 0, channelId: CANAL },
    });
    return 'ok';
  } catch {
    return 'no_disponible';
  }
}

export async function cancelarAvisoDiario(): Promise<void> {
  if (!avisosDisponibles) return;
  try {
    const N = await modulo();
    await N.cancelScheduledNotificationAsync(ID_AVISO);
  } catch {
    // Sin avisos programados no hay nada que cancelar.
  }
}

/** Al tocar el aviso se abre la pantalla de avisos. Se monta una vez en el layout. */
export function useAbrirDesdeAviso(activo: boolean) {
  useEffect(() => {
    if (!avisosDisponibles || !activo) return;
    let quitar: (() => void) | undefined;
    let vivo = true;
    void modulo().then((N) => {
      if (!vivo) return;
      N.setNotificationHandler({
        handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
      });
      const sub = N.addNotificationResponseReceivedListener((r) => {
        const ruta = r.notification.request.content.data?.ruta;
        if (ruta === '/avisos') router.push('/avisos');
      });
      quitar = () => sub.remove();
    });
    return () => {
      vivo = false;
      quitar?.();
    };
  }, [activo]);
}
