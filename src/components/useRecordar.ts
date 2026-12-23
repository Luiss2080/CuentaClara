import { useSQLiteContext } from 'expo-sqlite';
import { useCallback } from 'react';
import { Linking } from 'react-native';

import { marcarRecordado, nombreTienda, textoPlantilla, type ClienteResumen } from '../db/consultas';
import { formatearMonto } from '../lib/format';
import { enlaceWhatsApp, llenarPlantilla, motivoSinRecordatorio, normalizarTelefono, type ClavePlantilla } from '../lib/recordatorio';
import { useDialogos } from './ui';

/**
 * HU-04: botón Recordar. Si falta el teléfono explica qué falta (RP-04); si no, deja elegir
 * la plantilla, abre WhatsApp con el mensaje listo y anota la fecha del recordatorio.
 */
export function useRecordar(alTerminar?: () => void) {
  const db = useSQLiteContext();
  const { avisar, opciones } = useDialogos();

  return useCallback(
    async (c: ClienteResumen) => {
      const motivo = motivoSinRecordatorio(c, c.saldo);
      if (motivo) {
        void avisar({ titulo: c.telefono ? 'No se puede recordar' : 'Falta el teléfono', mensaje: motivo, icono: 'call-outline', textoAceptar: 'Entendido' });
        return;
      }
      const tienda = await nombreTienda(db);
      const enviar = async (clave: ClavePlantilla) => {
        const texto = llenarPlantilla(await textoPlantilla(db, clave), {
          cliente: c.nombre.split(' ')[0],
          saldo: formatearMonto(c.saldo),
          tienda,
          dias: String(c.antig.dias),
        });
        try {
          await Linking.openURL(enlaceWhatsApp(normalizarTelefono(c.telefono)!, texto));
          await marcarRecordado(db, c.id);
          alTerminar?.();
        } catch {
          void avisar({ titulo: 'No se pudo abrir WhatsApp', mensaje: 'Revisa que esté instalado en el teléfono.', tipo: 'error' });
        }
      };
      opciones(
        `Recordar a ${c.nombre.split(' ')[0]}`,
        [
          { icono: 'happy-outline', texto: 'Recordatorio amable', detalle: `Saldo de ${formatearMonto(c.saldo)}`, onPress: () => void enviar('recordatorio') },
          { icono: 'alarm-outline', texto: 'Recordatorio de deuda vieja', detalle: `Pendiente desde hace ${c.antig.dias} días`, onPress: () => void enviar('recordatorio_firme') },
        ],
        'Se abre WhatsApp con el mensaje listo para enviar',
      );
    },
    [db, avisar, opciones, alTerminar],
  );
}
