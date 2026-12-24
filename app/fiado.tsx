import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useMemo, useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, Pressable, View } from 'react-native';

import { useSesion } from '../src/auth';
import { Text } from '../src/components/Texto';
import {
  Aparece,
  Avatar,
  Aviso,
  BarraUso,
  BotonDegradado,
  Buscador,
  Campo,
  Cargando,
  Chips,
  EncabezadoApp,
  Hoja,
  Pantalla,
  Pulsa,
  Separador,
  TituloSeccion,
  useDialogos,
  type OpcionChip,
} from '../src/components/ui';
import { crearFiado, listarProductos, resumenClientes, type ClienteResumen, type Producto } from '../src/db/consultas';
import { evaluarLimite, totalItems, type ItemFiado } from '../src/lib/cuenta';
import { formatearMonto, hoyISO, leerMonto, redondear } from '../src/lib/format';
import { CATEGORIAS } from '../src/ui/categorias';
import { imagenCategoria, imagenes } from '../src/ui/imagenes';
import { espacios } from '../src/ui/tokens';
import { usePaleta } from '../src/ui/paleta';

type Linea = ItemFiado & { producto_id: number; categoria: string };

const normalizar = (t: string) =>
  t
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

/** Anotar un fiado (HU-01): cliente, productos del catálogo o monto libre, y aviso de límite (HU-02). */
export default function Fiado() {
  const pal = usePaleta();
  const db = useSQLiteContext();
  const { usuario, puede } = useSesion();
  const { avisar, confirmar } = useDialogos();
  const params = useLocalSearchParams<{ cliente?: string }>();

  const [clientes, setClientes] = useState<ClienteResumen[] | null>(null);
  const [productos, setProductos] = useState<Producto[]>([]);
  const [clienteId, setClienteId] = useState<number | null>(params.cliente ? Number(params.cliente) : null);
  const [buscarCliente, setBuscarCliente] = useState('');
  const [categoria, setCategoria] = useState<string>('todas');
  const [buscarProducto, setBuscarProducto] = useState('');
  const [carrito, setCarrito] = useState<Linea[]>([]);
  const [montoLibre, setMontoLibre] = useState('');
  const [nota, setNota] = useState('');
  const [errores, setErrores] = useState<{
    cliente?: string;
    monto?: string;
    nota?: string;
  }>({});
  const [guardando, setGuardando] = useState(false);

  useFocusEffect(
    useCallback(() => {
      (async () => {
        const [c, p] = await Promise.all([resumenClientes(db, hoyISO()), listarProductos(db)]);
        setClientes(c.filter((x) => x.activo));
        setProductos(p.filter((x) => x.activo));
      })();
    }, [db]),
  );

  const cliente = clientes?.find((c) => c.id === clienteId) ?? null;
  const libre = leerMonto(montoLibre);
  const total = redondear(totalItems(carrito) + (Number.isFinite(libre) && libre > 0 ? libre : 0));
  const limite = cliente ? evaluarLimite(cliente.saldo, total, cliente.limite) : null;

  const clientesFiltrados = useMemo(() => {
    const q = normalizar(buscarCliente.trim());
    return (clientes ?? []).filter((c) => !q || normalizar(c.nombre).includes(q)).slice(0, q ? 20 : 6);
  }, [clientes, buscarCliente]);

  const productosFiltrados = useMemo(() => {
    const q = normalizar(buscarProducto.trim());
    return productos.filter((p) => (categoria === 'todas' || p.categoria === categoria) && (!q || normalizar(p.nombre).includes(q)));
  }, [productos, categoria, buscarProducto]);

  const categoriasConProductos: OpcionChip<string>[] = [
    { valor: 'todas', texto: 'Todas' },
    ...CATEGORIAS.filter((c) => productos.some((p) => p.categoria === c.valor)).map((c) => ({ valor: c.valor as string, texto: c.texto })),
  ];

  function agregar(p: Producto) {
    setErrores((e) => ({ ...e, monto: undefined }));
    setCarrito((lista) => {
      const existe = lista.find((l) => l.producto_id === p.id);
      if (existe) return lista.map((l) => (l.producto_id === p.id ? { ...l, cantidad: l.cantidad + 1 } : l));
      return [
        ...lista,
        {
          producto_id: p.id,
          descripcion: p.nombre,
          precio: p.precio,
          cantidad: 1,
          categoria: p.categoria,
        },
      ];
    });
  }

  function cambiarCantidad(productoId: number, delta: number) {
    setCarrito((lista) => lista.map((l) => (l.producto_id === productoId ? { ...l, cantidad: l.cantidad + delta } : l)).filter((l) => l.cantidad > 0));
  }

  async function guardar() {
    const e: typeof errores = {};
    if (!cliente) e.cliente = 'Elige a quién le fías';
    if (montoLibre.trim() && (!Number.isFinite(libre) || libre <= 0)) e.monto = 'Escribe un monto mayor a cero, por ejemplo 12,50';
    else if (total <= 0) e.monto = 'Agrega productos o escribe el monto de lo que lleva';
    if (total > 100000) e.monto = 'El fiado no puede pasar de Bs 100.000';
    if (nota.length > 200) e.nota = 'Usa como máximo 200 caracteres';
    setErrores(e);
    if (Object.keys(e).length || !cliente || !usuario) return;

    // HU-02 / RP-02: con límite, el fiado que lo supera pide confirmación; sin límite no se avisa.
    if (limite?.avisar) {
      const seguir = await confirmar({
        titulo: 'Supera el límite de crédito',
        mensaje: `Con este fiado ${cliente.nombre} quedaría debiendo ${formatearMonto(limite.nuevoSaldo)}, ${formatearMonto(limite.exceso)} por encima de su límite de ${formatearMonto(cliente.limite ?? 0)}. ¿Fiar igual?`,
        icono: 'warning-outline',
        textoAceptar: 'Fiar igual',
        peligro: true,
      });
      if (!seguir) return;
    }

    setGuardando(true);
    try {
      const id = await crearFiado(db, {
        clienteId: cliente.id,
        items: carrito.map(({ producto_id, descripcion, cantidad, precio }) => ({
          producto_id,
          descripcion,
          cantidad,
          precio,
        })),
        montoLibre: Number.isFinite(libre) && libre > 0 ? libre : null,
        nota: nota || null,
        usuario: usuario.nombre,
      });
      const pedir = await confirmar({
        titulo: 'Guardado correctamente.',
        mensaje: `Fiado de ${formatearMonto(total)} para ${cliente.nombre}. Su saldo queda en ${formatearMonto(redondear(cliente.saldo + total))}. Mientras no lo confirme, queda marcado como pendiente.`,
        icono: 'checkmark-circle-outline',
        textoAceptar: 'Pedir confirmación',
        textoCancelar: 'Listo',
      });
      router.replace(pedir ? `/movimiento/${id}` : `/cliente/${cliente.id}`);
    } catch (err) {
      console.error(err);
      void avisar({
        titulo: 'No se pudo guardar. Intenta de nuevo.',
        tipo: 'error',
      });
    } finally {
      setGuardando(false);
    }
  }

  const volver = () => (router.canGoBack() ? router.back() : router.replace('/'));
  const encabezado = <EncabezadoApp titulo="Anotar fiado" subtitulo={cliente ? `Para ${cliente.nombre}` : 'Lo que lleva sin pagar'} onAtras={volver} />;
  const pie = (
    <View className="gap-s">
      {cliente && total > 0 ? (
        <Text className={`text-center text-[13px] font-negrita text-gris ${limite?.avisar ? 'text-peligro dark:text-peligro-claro' : ''}`}>
          {limite?.avisar ? `Supera su límite por ${formatearMonto(limite.exceso)}` : `Su saldo quedará en ${formatearMonto(limite?.nuevoSaldo ?? 0)}`}
        </Text>
      ) : null}
      <BotonDegradado texto={total > 0 ? `Anotar fiado · ${formatearMonto(total)}` : 'Anotar fiado'} icono="cart" onPress={guardar} cargando={guardando} />
    </View>
  );

  return (
    <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Pantalla encabezado={encabezado} pie={pie}>
        {!clientes ? (
          <Cargando filas={3} />
        ) : clientes.length === 0 ? (
          <Aviso
            titulo="Primero agrega un cliente"
            mensaje="Para anotar un fiado necesitas al menos un cliente en la libreta."
            imagen={imagenes.vacios.clientes}
            accion="Agregar cliente"
            iconoAccion="person-add"
            onAccion={() => router.replace('/cliente')}
          />
        ) : (
          <>
            {/* Cliente */}
            <Aparece>
              <Hoja relleno={espacios.l} className="gap-m">
                <TituloSeccion
                  titulo="¿A quién le fías?"
                  accion={cliente ? 'Cambiar' : puede('alta_cliente') ? 'Nuevo' : undefined}
                  onAccion={() => (cliente ? setClienteId(null) : router.push('/cliente'))}
                />
                {cliente ? (
                  <View className="gap-s">
                    <View className="flex-row items-center gap-m">
                      <Avatar nombre={cliente.nombre} tamano={48} />
                      <View className="flex-1">
                        <Text className="text-[16px] font-extra text-tinta">{cliente.nombre}</Text>
                        <Text className="text-gris text-[13px]">{cliente.saldo > 0 ? `Debe ${formatearMonto(cliente.saldo)}` : 'Al día'}</Text>
                      </View>
                    </View>
                    <BarraUso saldo={limite && total > 0 ? limite.nuevoSaldo : cliente.saldo} limite={cliente.limite} conTexto />
                  </View>
                ) : (
                  <>
                    <Buscador valor={buscarCliente} onCambiar={setBuscarCliente} placeholder="Buscar cliente" />
                    {clientesFiltrados.length === 0 ? <Text className="text-gris text-[13px]">No hay clientes con ese nombre.</Text> : null}
                    {clientesFiltrados.map((c, i) => (
                      <View key={c.id}>
                        {i > 0 ? <Separador /> : null}
                        <Pulsa
                          onPress={() => {
                            setClienteId(c.id);
                            setErrores((e) => ({ ...e, cliente: undefined }));
                          }}
                          accessibilityLabel={`Elegir a ${c.nombre}`}
                          className="flex-row items-center gap-m py-s min-h-[56px]"
                        >
                          <Avatar nombre={c.nombre} />
                          <View className="flex-1">
                            <Text className="text-[16px] font-extra text-tinta" numberOfLines={1}>
                              {c.nombre}
                            </Text>
                            <Text className="text-gris text-[13px]">{c.saldo > 0 ? `Debe ${formatearMonto(c.saldo)}` : 'Al día'}</Text>
                          </View>
                          <Ionicons name="chevron-forward" size={20} color={pal.gris} />
                        </Pulsa>
                      </View>
                    ))}
                    {errores.cliente ? <TextoError texto={errores.cliente} /> : null}
                  </>
                )}
              </Hoja>
            </Aparece>

            {/* Catálogo */}
            <Aparece indice={1}>
              <Hoja relleno={espacios.l} className="gap-m">
                <TituloSeccion titulo="¿Qué lleva?" subtitulo="Toca un producto para sumarlo" accion={puede('catalogo') ? 'Catálogo' : undefined} onAccion={() => router.push('/productos')} />
                {productos.length === 0 ? (
                  <Text className="text-gris text-[13px]">
                    Tu catálogo está vacío. Escribe el monto abajo
                    {puede('catalogo') ? ' o carga productos desde «Catálogo»' : ''}.
                  </Text>
                ) : (
                  <>
                    <Buscador valor={buscarProducto} onCambiar={setBuscarProducto} placeholder="Buscar producto" />
                    <Chips opciones={categoriasConProductos} valor={categoria} onCambiar={setCategoria} etiqueta="Filtrar por categoría" deslizable />
                    <View className="flex-row flex-wrap gap-s">
                      {productosFiltrados.map((p) => {
                        const enCarrito = carrito.find((l) => l.producto_id === p.id)?.cantidad;
                        return (
                          <Pulsa
                            key={p.id}
                            onPress={() => agregar(p)}
                            accessibilityLabel={`Agregar ${p.nombre}, ${formatearMonto(p.precio)}`}
                            className={`min-h-[132px] w-[31.5%] items-center gap-[2px] rounded-boton border-[1.5px] p-s md:w-[18.5%] ${enCarrito ? 'border-marca bg-marca-suave' : 'border-transparent bg-fondo'}`}
                          >
                            <Image source={imagenCategoria(p.categoria)} style={{ width: 52, height: 52 }} accessibilityIgnoresInvertColors />
                            <Text className="text-[12.5px] font-negrita text-tinta text-center min-h-[32px]" numberOfLines={2}>
                              {p.nombre}
                            </Text>
                            <Text className="text-[13px] font-extra text-acento">{formatearMonto(p.precio)}</Text>
                            {enCarrito ? (
                              <View className="absolute top-[6px] right-[6px] min-w-[22px] h-[22px] rounded-[11px] bg-marca-secundario items-center justify-center px-[5px]">
                                <Text className="text-white text-[12px] font-extra">{enCarrito}</Text>
                              </View>
                            ) : null}
                          </Pulsa>
                        );
                      })}
                    </View>
                    {productosFiltrados.length === 0 ? <Text className="text-gris text-[13px]">No hay productos con ese nombre.</Text> : null}
                  </>
                )}
              </Hoja>
            </Aparece>

            {/* Lo que lleva */}
            <Aparece indice={2}>
              <Hoja relleno={espacios.l} className="gap-m">
                <TituloSeccion titulo="Lo que lleva" subtitulo={carrito.length ? `${carrito.length} productos · ${formatearMonto(totalItems(carrito))}` : 'Todavía no agregaste productos'} />
                {carrito.map((l, i) => (
                  <View key={l.producto_id}>
                    {i > 0 ? <Separador /> : null}
                    <View className="flex-row items-center gap-m py-s">
                      <Image source={imagenCategoria(l.categoria)} style={{ width: 40, height: 40 }} accessibilityIgnoresInvertColors />
                      <View className="flex-1">
                        <Text className="text-[14.5px] font-extra text-tinta" numberOfLines={1}>
                          {l.descripcion}
                        </Text>
                        <Text className="text-gris text-[13px]">
                          {formatearMonto(l.precio)} c/u · {formatearMonto(l.precio * l.cantidad)}
                        </Text>
                      </View>
                      <View className="flex-row items-center gap-s">
                        <BotonCantidad
                          icono={l.cantidad === 1 ? 'trash-outline' : 'remove'}
                          etiqueta={l.cantidad === 1 ? `Quitar ${l.descripcion}` : `Uno menos de ${l.descripcion}`}
                          onPress={() => cambiarCantidad(l.producto_id, -1)}
                        />
                        <Text className="min-w-[22px] text-center text-[15px] font-extra text-tinta">{l.cantidad}</Text>
                        <BotonCantidad icono="add" etiqueta={`Uno más de ${l.descripcion}`} onPress={() => cambiarCantidad(l.producto_id, 1)} />
                      </View>
                    </View>
                  </View>
                ))}
                <Campo
                  etiqueta={carrito.length ? 'Otro monto (opcional)' : 'Monto del fiado'}
                  icono="cash"
                  placeholder="0,00"
                  value={montoLibre}
                  onChangeText={(t) => {
                    setMontoLibre(t);
                    setErrores((e) => ({ ...e, monto: undefined }));
                  }}
                  keyboardType="decimal-pad"
                  sufijo="Bs"
                  error={errores.monto}
                  ayuda="Para lo que no está en el catálogo."
                />
                <Campo etiqueta="Detalle o nota" icono="document-text" placeholder="Ej.: Carne para el almuerzo" value={nota} onChangeText={setNota} error={errores.nota} maxLength={200} />
                <View className="flex-row justify-between items-center bg-marca-suave rounded-pildora px-l py-m shadow-tarjeta">
                  <Text className="text-[14px] font-negrita text-acento">Total del fiado</Text>
                  <Text className="text-[20px] font-extra text-marca-oscuro">{formatearMonto(total)}</Text>
                </View>
              </Hoja>
            </Aparece>
          </>
        )}
      </Pantalla>
    </KeyboardAvoidingView>
  );
}

function BotonCantidad({ icono, etiqueta, onPress }: { icono: keyof typeof Ionicons.glyphMap; etiqueta: string; onPress: () => void }) {
  const pal = usePaleta();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={etiqueta} onPress={onPress} hitSlop={6} className="h-9 w-9 items-center justify-center rounded-pildora bg-marca-suave active:opacity-70">
      <Ionicons name={icono} size={18} color={pal.acento} />
    </Pressable>
  );
}

function TextoError({ texto }: { texto: string }) {
  const pal = usePaleta();
  return (
    <View className="flex-row items-center gap-[4px] ml-[4px]" accessibilityLiveRegion="polite">
      <Ionicons name="alert-circle" size={14} color={pal.peligro} />
      <Text className="text-peligro dark:text-peligro-claro text-[12.5px] font-negrita">{texto}</Text>
    </View>
  );
}
