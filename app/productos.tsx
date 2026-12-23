import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useMemo, useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';

import { Text } from '../src/components/Texto';
import { Aparece, Aviso, BotonDegradado, BotonRedondo, Buscador, Campo, Cargando, Chips, EncabezadoApp, Hoja, HojaApp, OpcionHoja, Pantalla, Separador, useDialogos } from '../src/components/ui';
import { borrarProducto, cargarCatalogoSugerido, guardarProducto, listarProductos, type Producto } from '../src/db/consultas';
import { formatearMonto, montoParaCampo } from '../src/lib/format';
import { validarMonto, validarNombre } from '../src/lib/validacion';
import { colores } from '../src/theme';
import { CATEGORIAS, nombreCategoria } from '../src/ui/categorias';
import { imagenCategoria, imagenes } from '../src/ui/imagenes';
import { espacios, fuentes, neutros, radios } from '../src/ui/tokens';

type Formulario = {
  id?: number;
  nombre: string;
  categoria: string;
  precio: string;
};

const normalizar = (t: string) =>
  t
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

/** Catálogo simple de productos para anotar fiados rápido (alta, edición y borrado). */
export default function Productos() {
  const db = useSQLiteContext();
  const { avisar, confirmar } = useDialogos();
  const [lista, setLista] = useState<Producto[] | null>(null);
  const [buscar, setBuscar] = useState('');
  const [categoria, setCategoria] = useState('todas');
  const [form, setForm] = useState<Formulario | null>(null);
  const [errores, setErrores] = useState<{ nombre?: string; precio?: string }>({});
  const [guardando, setGuardando] = useState(false);

  const cargar = useCallback(async () => setLista(await listarProductos(db)), [db]);
  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  const visibles = useMemo(() => {
    const q = normalizar(buscar.trim());
    return (lista ?? []).filter((p) => (categoria === 'todas' || p.categoria === categoria) && (!q || normalizar(p.nombre).includes(q)));
  }, [lista, buscar, categoria]);

  const abrir = (p?: Producto) => {
    setErrores({});
    setForm(
      p
        ? {
            id: p.id,
            nombre: p.nombre,
            categoria: p.categoria,
            precio: montoParaCampo(p.precio),
          }
        : {
            nombre: '',
            categoria: categoria === 'todas' ? 'abarrotes' : categoria,
            precio: '',
          },
    );
  };

  async function guardar() {
    if (!form) return;
    const e: typeof errores = {};
    const eN = validarNombre(form.nombre, { minimo: 2, maximo: 50 });
    if (eN) e.nombre = eN;
    const rP = validarMonto(form.precio, { maximo: 10000 });
    if ('error' in rP) e.precio = rP.error;
    if (!eN && lista?.some((p) => p.id !== form.id && normalizar(p.nombre) === normalizar(form.nombre.trim()))) e.nombre = 'Ya hay un producto con ese nombre';
    setErrores(e);
    if (Object.keys(e).length || 'error' in rP) return;
    setGuardando(true);
    try {
      await guardarProducto(db, { nombre: form.nombre, categoria: form.categoria, precio: rP.valor }, form.id);
      setForm(null);
      await cargar();
    } catch {
      void avisar({
        titulo: 'No se pudo guardar. Intenta de nuevo.',
        tipo: 'error',
      });
    } finally {
      setGuardando(false);
    }
  }

  async function borrar() {
    if (!form?.id) return;
    const actual = form;
    setForm(null); // la hoja se cierra para que el diálogo quede adelante
    const ok = await confirmar({
      titulo: `¿Borrar «${actual.nombre}»?`,
      mensaje: '¿Seguro que quieres borrarlo? Esta acción no se puede deshacer. Los fiados ya anotados conservan su detalle y precio.',
      icono: 'trash-outline',
      textoAceptar: 'Borrar',
      peligro: true,
    });
    if (!ok) {
      setForm(actual);
      return;
    }
    await borrarProducto(db, actual.id!);
    await cargar();
  }

  async function sugerido() {
    const n = await cargarCatalogoSugerido(db);
    await cargar();
    void avisar({
      titulo: 'Catálogo cargado',
      mensaje: `Se agregaron ${n} productos de tienda de barrio. Ajustá los precios a los tuyos.`,
      tipo: 'exito',
    });
  }

  const volver = () => (router.canGoBack() ? router.back() : router.replace('/ajustes'));
  const encabezado = (
    <EncabezadoApp
      titulo="Catálogo"
      subtitulo={lista ? `${lista.length} productos para anotar rápido` : 'Productos de la tienda'}
      onAtras={volver}
      acciones={<BotonRedondo icono="add" etiqueta="Nuevo producto" onPress={() => abrir()} />}
    />
  );

  return (
    <Pantalla encabezado={encabezado}>
      {!lista ? (
        <Cargando />
      ) : lista.length === 0 ? (
        <>
          <Aviso
            titulo="Tu catálogo está vacío"
            mensaje="Carga los productos que más fías para anotarlos con un toque. Puedes empezar con un catálogo sugerido."
            imagen={imagenes.vacios.productos}
            accion="Cargar catálogo sugerido"
            iconoAccion="sparkles"
            onAccion={() => void sugerido()}
          />
          <BotonDegradado texto="Agregar un producto" icono="add" variante="contorno" onPress={() => abrir()} />
        </>
      ) : (
        <>
          <Aparece>
            <Hoja relleno={espacios.l} style={{ gap: espacios.m }}>
              <Buscador valor={buscar} onCambiar={setBuscar} placeholder="Buscar producto" />
              <Chips
                opciones={[
                  { valor: 'todas', texto: 'Todas', contador: lista.length },
                  ...CATEGORIAS.map((c) => ({
                    valor: c.valor as string,
                    texto: c.texto,
                    contador: lista.filter((p) => p.categoria === c.valor).length,
                  })),
                ]}
                valor={categoria}
                onCambiar={setCategoria}
                etiqueta="Filtrar por categoría"
                deslizable
              />
            </Hoja>
          </Aparece>
          {visibles.length === 0 ? (
            <Aviso titulo="Sin resultados" mensaje="No hay productos con ese nombre o en esa categoría." imagen={imagenes.vacios.busqueda} />
          ) : (
            <Aparece indice={1}>
              <Hoja relleno={espacios.m}>
                {visibles.map((p, i) => (
                  <View key={p.id}>
                    {i > 0 ? <Separador /> : null}
                    <OpcionHoja
                      icono="pricetag"
                      imagen={imagenCategoria(p.categoria)}
                      texto={p.nombre}
                      detalle={`${nombreCategoria(p.categoria)}${p.usos ? ` · fiado ${p.usos} ${p.usos === 1 ? 'vez' : 'veces'}` : ''}`}
                      derecha={<Text style={estilos.precio}>{formatearMonto(p.precio)}</Text>}
                      onPress={() => abrir(p)}
                    />
                  </View>
                ))}
              </Hoja>
            </Aparece>
          )}
        </>
      )}

      <HojaApp visible={!!form} titulo={form?.id ? 'Editar producto' : 'Nuevo producto'} subtitulo="Aparece al anotar un fiado" onCerrar={() => setForm(null)}>
        {form ? (
          <View style={{ gap: espacios.l, paddingTop: espacios.m }}>
            <View style={estilos.vista}>
              <Image source={imagenCategoria(form.categoria)} style={estilos.vistaImagen} accessibilityIgnoresInvertColors />
            </View>
            <Campo etiqueta="Nombre" icono="pricetag" placeholder="Ej.: Arroz 1 kg" value={form.nombre} onChangeText={(t) => setForm({ ...form, nombre: t })} error={errores.nombre} maxLength={50} />
            <Campo
              etiqueta="Precio"
              icono="cash"
              placeholder="0,00"
              value={form.precio}
              onChangeText={(t) => setForm({ ...form, precio: t })}
              error={errores.precio}
              keyboardType="decimal-pad"
              sufijo="Bs"
            />
            <Text style={estilos.etiqueta}>Categoría</Text>
            <Chips
              opciones={CATEGORIAS.map((c) => ({
                valor: c.valor as string,
                texto: c.texto,
              }))}
              valor={form.categoria}
              onCambiar={(v) => setForm({ ...form, categoria: v })}
              etiqueta="Categoría"
              deslizable
            />
            <BotonDegradado texto="Guardar producto" icono="checkmark" onPress={guardar} cargando={guardando} />
            {form.id ? <BotonDegradado texto="Borrar producto" icono="trash-outline" variante="peligro" onPress={() => void borrar()} /> : null}
          </View>
        ) : null}
      </HojaApp>
    </Pantalla>
  );
}

const estilos = StyleSheet.create({
  precio: {
    fontSize: 15,
    fontFamily: fuentes.extra,
    color: colores.secundario,
  },
  etiqueta: {
    fontSize: 13,
    fontFamily: fuentes.negrita,
    color: neutros.tinta,
    marginLeft: 4,
  },
  vista: {
    alignSelf: 'center',
    width: 96,
    height: 96,
    borderRadius: radios.tarjeta,
    backgroundColor: colores.suave,
    alignItems: 'center',
    justifyContent: 'center',
  },
  vistaImagen: { width: 84, height: 84 },
});
