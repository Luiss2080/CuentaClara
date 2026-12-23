import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, View } from 'react-native';

import { Text } from '../src/components/Texto';
import { Aparece, BotonDegradado, Campo, Cargando, Chips, EncabezadoApp, Hoja, Pantalla, Pulsa, TituloSeccion, useDialogos } from '../src/components/ui';
import { guardarPlantilla, listarPlantillas, nombreTienda, type Plantilla } from '../src/db/consultas';
import { llenarPlantilla, PLANTILLAS_INICIALES, validarPlantilla, VARIABLES, type ClavePlantilla } from '../src/lib/recordatorio';
import { colores } from '../src/theme';
import { espacios, fuentes, neutros, radios } from '../src/ui/tokens';

/** Editor de plantillas de recordatorio y confirmación (HU-04), con variables y vista previa. */
export default function Plantillas() {
  const db = useSQLiteContext();
  const { avisar, confirmar } = useDialogos();
  const [lista, setLista] = useState<Plantilla[] | null>(null);
  const [clave, setClave] = useState<ClavePlantilla>('recordatorio');
  const [texto, setTexto] = useState('');
  const [tienda, setTienda] = useState('Mi tienda');
  const [error, setError] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);

  useFocusEffect(
    useCallback(() => {
      (async () => {
        const [l, t] = await Promise.all([listarPlantillas(db), nombreTienda(db)]);
        setLista(l);
        setTienda(t);
        setTexto(l.find((p) => p.clave === 'recordatorio')?.texto ?? '');
      })();
    }, [db]),
  );

  const actual = lista?.find((p) => p.clave === clave);
  const cambiado = !!actual && actual.texto !== texto.trim();

  async function elegir(nueva: ClavePlantilla) {
    if (cambiado && !(await confirmar({ titulo: '¿Descartar los cambios?', mensaje: 'Todavía no guardaste esta plantilla.', icono: 'create-outline', textoAceptar: 'Descartar' }))) return;
    setClave(nueva);
    setTexto(lista?.find((p) => p.clave === nueva)?.texto ?? '');
    setError(null);
  }

  async function guardar() {
    const e = validarPlantilla(texto);
    setError(e);
    if (e) return;
    setGuardando(true);
    try {
      await guardarPlantilla(db, clave, texto);
      setLista(await listarPlantillas(db));
      void avisar({ titulo: 'Guardado correctamente.', mensaje: 'Los próximos mensajes usan este texto.', tipo: 'exito' });
    } catch {
      void avisar({ titulo: 'No se pudo guardar. Intentá de nuevo.', tipo: 'error' });
    } finally {
      setGuardando(false);
    }
  }

  async function restaurar() {
    const base = PLANTILLAS_INICIALES.find((p) => p.clave === clave)!;
    if (await confirmar({ titulo: '¿Volver al texto original?', mensaje: base.texto, icono: 'refresh', textoAceptar: 'Usar el original' })) {
      setTexto(base.texto);
      setError(null);
    }
  }

  function insertar(variable: string) {
    setTexto((t) => `${t}${t && !t.endsWith(' ') ? ' ' : ''}{${variable}}`);
    setError(null);
  }

  const vista = llenarPlantilla(texto, {
    cliente: 'María',
    saldo: 'Bs 125,50',
    tienda,
    dias: '45',
    fecha: '20/12/2026',
    detalle: '2 × Arroz 1 kg, Aceite 900 ml',
    monto: 'Bs 36,00',
    codigo: 'K7P3QA',
  });
  const volver = () => (router.canGoBack() ? router.back() : router.replace('/ajustes'));

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Pantalla
        encabezado={<EncabezadoApp titulo="Mensajes" subtitulo="Plantillas de recordatorio y confirmación" onAtras={volver} />}
        pie={<BotonDegradado texto="Guardar plantilla" icono="checkmark" onPress={guardar} cargando={guardando} deshabilitado={!lista} />}
      >
        {!lista ? (
          <Cargando filas={2} />
        ) : (
          <>
            <Aparece>
              <Hoja relleno={espacios.l} style={{ gap: espacios.m }}>
                <TituloSeccion titulo="¿Qué mensaje querés editar?" />
                <Chips opciones={lista.map((p) => ({ valor: p.clave, texto: p.nombre }))} valor={clave} onCambiar={(v) => void elegir(v)} etiqueta="Plantilla" />
              </Hoja>
            </Aparece>
            <Aparece indice={1}>
              <Hoja relleno={espacios.l} style={{ gap: espacios.m }}>
                <TituloSeccion titulo="Texto" subtitulo="Tocá una variable para sumarla al final" accion="Original" onAccion={() => void restaurar()} />
                <Campo
                  etiqueta={actual?.nombre ?? 'Mensaje'}
                  icono="chatbubble-ellipses"
                  value={texto}
                  onChangeText={(t) => {
                    setTexto(t);
                    setError(null);
                  }}
                  multiline
                  maxLength={600}
                  error={error}
                  ayuda={`${texto.trim().length} de 600 caracteres`}
                />
                <View style={estilos.variables}>
                  {VARIABLES.map((v) => (
                    <Pulsa key={v.clave} onPress={() => insertar(v.clave)} accessibilityLabel={`Agregar ${v.texto}`} style={estilos.variable}>
                      <Text style={estilos.variableClave}>{`{${v.clave}}`}</Text>
                      <Text style={estilos.variableTexto}>{v.texto}</Text>
                    </Pulsa>
                  ))}
                </View>
              </Hoja>
            </Aparece>
            <Aparece indice={2}>
              <Hoja relleno={espacios.l} style={{ gap: espacios.m }}>
                <TituloSeccion titulo="Vista previa" subtitulo="Con datos de ejemplo" />
                <View style={estilos.burbuja}>
                  <Text style={estilos.burbujaTexto}>{vista}</Text>
                  <Text style={estilos.hora}>10:30 ✓✓</Text>
                </View>
              </Hoja>
            </Aparece>
          </>
        )}
      </Pantalla>
    </KeyboardAvoidingView>
  );
}

const estilos = StyleSheet.create({
  variables: { flexDirection: 'row', flexWrap: 'wrap', gap: espacios.s },
  variable: { backgroundColor: colores.suave, borderRadius: radios.campo, paddingHorizontal: 10, paddingVertical: 6 },
  variableClave: { fontSize: 13, fontFamily: fuentes.extra, color: colores.secundario },
  variableTexto: { fontSize: 11.5, color: neutros.gris },
  burbuja: { alignSelf: 'flex-start', maxWidth: '92%', backgroundColor: '#DCF8C6', borderRadius: 16, borderTopLeftRadius: 4, padding: espacios.m, gap: 4 },
  burbujaTexto: { fontSize: 14.5, color: neutros.tinta, lineHeight: 20 },
  hora: { alignSelf: 'flex-end', fontSize: 11, color: neutros.gris },
});
