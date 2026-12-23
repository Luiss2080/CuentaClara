import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';

import { avisosLeidos, resumenClientes } from '../db/consultas';
import { generarAvisos, type AvisoLibreta } from '../lib/avisos';
import { hoyISO } from '../lib/format';
import { usePreferencias } from '../ui/preferencias';

export type AvisoConEstado = AvisoLibreta & { leido: boolean };

/** Avisos de la libreta con su estado de leído, según las preferencias del teléfono. */
export function useAvisos() {
  const db = useSQLiteContext();
  const { diasDeudaVieja, avisarLimite, avisarSinConfirmar } = usePreferencias();
  const [avisos, setAvisos] = useState<AvisoConEstado[] | null>(null);

  const cargar = useCallback(async () => {
    const [clientes, leidos] = await Promise.all([resumenClientes(db, hoyISO()), avisosLeidos(db)]);
    const lista = generarAvisos(clientes, { diasDeudaVieja, avisarLimite, avisarSinConfirmar }).map((a) => ({ ...a, leido: leidos.has(a.clave) }));
    setAvisos(lista);
    return lista;
  }, [db, diasDeudaVieja, avisarLimite, avisarSinConfirmar]);

  return { avisos, cargar, sinLeer: (avisos ?? []).filter((a) => !a.leido).length };
}
