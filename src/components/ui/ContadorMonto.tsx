import { useEffect, useRef, useState } from 'react';
import type { TextProps } from 'react-native';

import { formatearMonto } from '../../lib/format';
import { Text } from '../Texto';
import { useProgreso } from './useProgreso';

type Props = Omit<TextProps, 'children'> & {
  valor: number;
  /** Cómo se escribe el número; por defecto el monto en bolivianos. */
  formato?: (n: number) => string;
  /** Muestra puntos en lugar del monto (ocultar montos). */
  oculto?: boolean;
};

/** Número que sube desde el valor anterior hasta el nuevo (contador animado de CrucePass). */
export function ContadorMonto({ valor, formato = formatearMonto, oculto, ...resto }: Props) {
  const desde = useRef(0);
  const [objetivo, setObjetivo] = useState({ de: 0, a: valor });
  useEffect(() => {
    setObjetivo((o) => ({ de: o.a === valor ? desde.current : o.a, a: valor }));
  }, [valor]);
  const p = useProgreso(800, objetivo.a);
  const actual = objetivo.de + (objetivo.a - objetivo.de) * p;
  desde.current = actual;
  return (
    <Text {...resto} accessibilityLabel={oculto ? 'Monto oculto' : formato(valor)}>
      {oculto ? 'Bs •••••' : formato(p >= 1 ? valor : actual)}
    </Text>
  );
}
