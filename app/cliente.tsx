import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, View } from 'react-native';

import { useSesion } from '../src/auth';
import { Aparece, BotonDegradado, Campo, Cargando, EncabezadoApp, Hoja, Pantalla, TituloSeccion, useDialogos } from '../src/components/ui';
import { borrarCliente, cambiarActivoCliente, clienteConNombre, guardarCliente, resumenCliente, type ClienteResumen } from '../src/db/consultas';
import { formatearMonto, montoParaCampo } from '../src/lib/format';
import { validarTelefono } from '../src/lib/recordatorio';
import { validarLimite, validarNombre } from '../src/lib/validacion';
import { espacios } from '../src/ui/tokens';

type Errores = Partial<Record<'nombre' | 'telefono' | 'limite' | 'direccion' | 'nota', string>>;

/** Alta y edición de un cliente (HU-01) con su límite de crédito (HU-02). */
export default function ClienteFormulario() {
  const db = useSQLiteContext();
  const { puede } = useSesion();
  const { avisar, confirmar } = useDialogos();
  const params = useLocalSearchParams<{ id?: string }>();
  const id = params.id ? Number(params.id) : undefined;

  const [original, setOriginal] = useState<ClienteResumen | null>(null);
  const [cargando, setCargando] = useState(id != null);
  const [nombre, setNombre] = useState('');
  const [telefono, setTelefono] = useState('');
  const [direccion, setDireccion] = useState('');
  const [limite, setLimite] = useState('');
  const [nota, setNota] = useState('');
  const [errores, setErrores] = useState<Errores>({});
  const [guardando, setGuardando] = useState(false);

  const puedeLimite = puede('cambiar_limite');
  const editando = id != null;

  useEffect(() => {
    if (id == null) return;
    (async () => {
      const c = await resumenCliente(db, id);
      setOriginal(c);
      if (c) {
        setNombre(c.nombre);
        setTelefono(c.telefono ?? '');
        setDireccion(c.direccion ?? '');
        setLimite(c.limite != null ? montoParaCampo(c.limite) : '');
        setNota(c.nota ?? '');
      }
      setCargando(false);
    })();
  }, [db, id]);

  const volver = () => (router.canGoBack() ? router.back() : router.replace('/clientes'));

  async function guardar() {
    const e: Errores = {};
    const eNombre = validarNombre(nombre, { minimo: 2, maximo: 60 });
    if (eNombre) e.nombre = eNombre;
    const eTel = validarTelefono(telefono);
    if (eTel) e.telefono = eTel;
    const rLimite = validarLimite(limite);
    if ('error' in rLimite) e.limite = rLimite.error;
    if (direccion.length > 120) e.direccion = 'Usa como máximo 120 caracteres';
    if (nota.length > 300) e.nota = 'Usa como máximo 300 caracteres';
    setErrores(e);
    if (Object.keys(e).length || 'error' in rLimite) return;

    const repetido = await clienteConNombre(db, nombre, id);
    if (
      repetido &&
      !(await confirmar({
        titulo: 'Nombre repetido',
        mensaje: `Ya tienes un cliente llamado «${repetido.nombre}». ¿Guardar igual? Puedes agregar un apodo o la dirección para distinguirlos.`,
        icono: 'people-outline',
        textoAceptar: 'Guardar igual',
      }))
    ) {
      return;
    }

    setGuardando(true);
    try {
      const nuevoId = await guardarCliente(
        db,
        { nombre, telefono: telefono || null, direccion: direccion || null, nota: nota || null, limite: puedeLimite ? rLimite.valor : (original?.limite ?? rLimite.valor) },
        id,
      );
      await avisar({ titulo: 'Guardado correctamente.', mensaje: editando ? undefined : 'Ya puedes anotarle fiados.', tipo: 'exito' });
      if (editando) volver();
      else router.replace(`/cliente/${nuevoId}`);
    } catch (err) {
      console.error(err);
      void avisar({ titulo: 'No se pudo guardar. Intenta de nuevo.', tipo: 'error' });
    } finally {
      setGuardando(false);
    }
  }

  async function archivar() {
    if (!original) return;
    const archivar = !!original.activo;
    const ok = await confirmar({
      titulo: archivar ? `¿Archivar a ${original.nombre}?` : `¿Reactivar a ${original.nombre}?`,
      mensaje: archivar
        ? `Deja de aparecer en la lista y en los recordatorios, pero su historial se conserva.${original.saldo > 0 ? ` Ojo: todavía debe ${formatearMonto(original.saldo)}.` : ''}`
        : 'Vuelve a aparecer en la lista de clientes.',
      icono: archivar ? 'archive-outline' : 'arrow-undo-outline',
      textoAceptar: archivar ? 'Archivar' : 'Reactivar',
    });
    if (!ok) return;
    await cambiarActivoCliente(db, original.id, !archivar);
    volver();
  }

  async function borrar() {
    if (!original) return;
    const ok = await confirmar({
      titulo: `¿Borrar a ${original.nombre}?`,
      mensaje: `¿Seguro que quieres borrarlo? Esta acción no se puede deshacer. Se borra también todo su historial de fiados y abonos.${original.saldo > 0 ? ` Todavía debe ${formatearMonto(original.saldo)}.` : ''}`,
      icono: 'trash-outline',
      textoAceptar: 'Borrar',
      peligro: true,
    });
    if (!ok) return;
    try {
      await borrarCliente(db, original.id);
      router.replace('/clientes');
    } catch (err) {
      console.error(err);
      void avisar({ titulo: 'No se pudo borrar. Intenta de nuevo.', tipo: 'error' });
    }
  }

  const encabezado = <EncabezadoApp titulo={editando ? 'Editar cliente' : 'Nuevo cliente'} subtitulo={editando ? original?.nombre : 'Un vecino que compra fiado'} onAtras={volver} />;

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Pantalla
        encabezado={encabezado}
        pie={<BotonDegradado texto={editando ? 'Guardar cambios' : 'Guardar cliente'} icono="checkmark" onPress={guardar} cargando={guardando} deshabilitado={cargando} />}
      >
        {cargando ? (
          <Cargando filas={3} />
        ) : (
          <>
            <Aparece>
              <Hoja relleno={espacios.xl} style={{ gap: espacios.l }}>
                <TituloSeccion titulo="Datos del cliente" subtitulo="Solo el nombre es obligatorio" />
                <Campo etiqueta="Nombre" icono="person" placeholder="Ej.: María Rojas" value={nombre} onChangeText={setNombre} error={errores.nombre} autoCapitalize="words" maxLength={60} />
                <Campo
                  etiqueta="Celular (para WhatsApp)"
                  icono="call"
                  placeholder="Ej.: 71234567"
                  value={telefono}
                  onChangeText={setTelefono}
                  error={errores.telefono}
                  keyboardType="phone-pad"
                  ayuda="Sin celular no se pueden mandar recordatorios."
                />
                <Campo etiqueta="Dirección o referencia" icono="location" placeholder="Ej.: Calle 3, casa verde" value={direccion} onChangeText={setDireccion} error={errores.direccion} />
              </Hoja>
            </Aparece>
            <Aparece indice={1}>
              <Hoja relleno={espacios.xl} style={{ gap: espacios.l }}>
                <TituloSeccion titulo="Límite de crédito" subtitulo="Hasta cuánto le fías" />
                <Campo
                  etiqueta="Límite"
                  icono="speedometer"
                  placeholder="Sin límite"
                  value={limite}
                  onChangeText={setLimite}
                  error={errores.limite}
                  keyboardType="decimal-pad"
                  sufijo="Bs"
                  editable={puedeLimite}
                  ayuda={puedeLimite ? 'Déjalo vacío para no poner límite: en ese caso no se avisa.' : 'Solo el dueño de la tienda cambia el límite.'}
                />
                <Campo etiqueta="Nota" icono="document-text" placeholder="Ej.: Paga los sábados" value={nota} onChangeText={setNota} error={errores.nota} multiline maxLength={300} />
              </Hoja>
            </Aparece>
            {editando && original && puede('editar_cliente') ? (
              <Aparece indice={2}>
                <Hoja relleno={espacios.xl} style={{ gap: espacios.m }}>
                  <TituloSeccion titulo="Más opciones" />
                  <View style={{ gap: espacios.m }}>
                    <BotonDegradado
                      texto={original.activo ? 'Archivar cliente' : 'Reactivar cliente'}
                      icono={original.activo ? 'archive-outline' : 'arrow-undo-outline'}
                      variante="contorno"
                      onPress={archivar}
                    />
                    {puede('borrar_cliente') ? <BotonDegradado texto="Borrar cliente" icono="trash-outline" variante="peligro" onPress={borrar} /> : null}
                  </View>
                </Hoja>
              </Aparece>
            ) : null}
          </>
        )}
      </Pantalla>
    </KeyboardAvoidingView>
  );
}
