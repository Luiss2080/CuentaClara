# Plan CrucePass — CuentaClara

> Objetivo: que CuentaClara quede completa, funcional y con el mismo acabado que **CrucePass**: cabecera con imagen y
> degradado, hoja blanca que se monta encima, radios 24 / 18 / 999, sombras suaves, títulos de sección con barra de
> color, campos en píldora con ícono, botones con degradado, diálogos propios (nada de `Alert.alert`), estados vacíos
> con ilustración y animaciones que respetan «reducir movimiento».
>
> Punto de partida: plantilla de 3 pantallas (lista, alta y detalle genéricos). Este plan reemplaza esa plantilla por
> la app completa del [SPEC](SPEC.md).

## 1. Identidad

| Pieza | Valor |
|---|---|
| Nombre | CuentaClara |
| Eslogan | La libreta de fiados de tu tienda |
| Color de marca | Celeste `#0EA5E9` |
| Derivados | `#0369A1` (azul cielo profundo), `#7DD3FC` (claro), `#E0F2FE` (hielo), `#082F49` (azul noche) |
| Estados | Fiado / debe `#EA580C`, abono / al día `#16A34A`, peligro `#DC2626` |
| Moneda | Bs (bolivianos), formato `Bs 1.234,50` |
| Tipografía | Nunito (400, 600, 700, 800) |

## 2. Roles y cuentas

| Rol | Puede |
|---|---|
| Dueño de la tienda | Todo: clientes (alta, edición, archivo y borrado), límite de crédito, fiados y abonos, anular movimientos, confirmaciones, recordatorios y plantilla, reporte de antigüedad, catálogo de productos, ayudantes, ajustes de la tienda y respaldo. |
| Ayudante | Ver clientes y su cuenta, anotar fiados y abonos, pedir confirmación, mandar recordatorios y ver el resumen del día. No borra ni anula, no cambia límites ni el catálogo, no ve reportes ni ajustes de la tienda. |

Cuentas de demostración (detalle en [CREDENCIALES.md](CREDENCIALES.md)): dueña con tienda cargada, ayudante de la
misma tienda y una dueña con la tienda vacía (estados vacíos).

## 3. Pantallas

| # | Ruta | Pantalla | Rol | Historia |
|---|---|---|---|---|
| 1 | `app/login.tsx` | Iniciar sesión con «Recordarme», «¿Olvidaste tu contraseña?» y fila «Acceso rápido de prueba» | — | — |
| 2 | `app/registro.tsx` | Crear tienda (dueño nuevo, base vacía) | — | — |
| 3 | `app/index.tsx` | Inicio: «Te deben», cobrado y fiado hoy, accesos rápidos, para cobrar, actividad de la semana, últimos movimientos | Ambos | HU-01 |
| 4 | `app/clientes.tsx` | Clientes: buscador, filtros (con deuda, atrasados, sobre el límite, al día, archivados), orden y barra de uso del límite | Ambos | HU-01, HU-02 |
| 5 | `app/cliente.tsx` | Alta y edición de cliente: nombre, teléfono, dirección, límite y nota; archivar y borrar | Dueño (alta también ayudante) | HU-01, HU-02 |
| 6 | `app/cliente/[id].tsx` | Ficha del cliente: saldo, barra de límite, antigüedad, acciones Fiar / Abonar / Recordar / Llamar, historial | Ambos | HU-01..HU-05 |
| 7 | `app/fiado.tsx` | Anotar fiado: cliente, catálogo por categorías con imágenes, cantidades, monto libre, aviso de límite | Ambos | HU-01, HU-02 |
| 8 | `app/abono.tsx` | Registrar abono: saldo, montos rápidos, vista previa de qué fiados cancela (más antiguo primero) | Ambos | HU-01, RP-01, RP-05 |
| 9 | `app/movimiento/[id].tsx` | Detalle de un fiado o abono: productos, estado de confirmación, pedir confirmación, comprobante PDF, anular | Ambos (anular: dueño) | HU-03 |
| 10 | `app/confirmar/[id].tsx` | Confirmación de la deuda por el cliente: firma en pantalla o respuesta por mensaje | Ambos | HU-03 |
| 11 | `app/cobrar.tsx` | Para cobrar: clientes con deuda por antigüedad, botón Recordar y último recordatorio | Ambos | HU-04 |
| 12 | `app/plantillas.tsx` | Editor de plantillas de recordatorio y de confirmación con variables y vista previa | Dueño | HU-04 |
| 13 | `app/reportes.tsx` | Reporte de antigüedad 0-30 / 31-60 / más de 60 días, resumen del día y del mes, PDF y CSV | Dueño | HU-05 |
| 14 | `app/productos.tsx` | Catálogo de productos por categoría (alta, edición, borrado) | Dueño | — |
| 15 | `app/ajustes.tsx` | Perfil, cambio de contraseña, datos de la tienda, accesos de administración, cerrar sesión | Ambos | — |
| 16 | `app/usuarios.tsx` | Ayudantes: crear, cambiar contraseña, desactivar | Dueño | — |
| 17 | `app/respaldo.tsx` | Respaldo y restauración en archivo JSON | Dueño | F4-T2 |
| 18 | `app/bienvenida.tsx` | Bienvenida en 3 pasos | — | — |
| 19 | `app/avisos.tsx` | Avisos: deudas viejas, límite, sin confirmar | Ambos | HU-02, HU-03, HU-05 |
| 20 | `app/estadisticas.tsx` | Gráficos: fiado vs cobrado por mes, antigüedad, top deudores | Dueño | HU-05 |
| 21 | `app/historial.tsx` | Historial con filtros y rango de fechas | Ambos | HU-01 |
| 22 | `app/ayuda.tsx` | Preguntas frecuentes con buscador | Ambos | — |
| 23 | `app/reclamos.tsx` | Reclamos y sugerencias con estado | Ambos | — |
| 24 | `app/preferencias.tsx` | Preferencias de la app y de los avisos | Ambos | — |
| 25 | `app/acerca.tsx` | Versión, términos y privacidad | Ambos | — |

Barra inferior (como CrucePass): Inicio · Clientes · **Fiar** (botón central elevado) · Cobrar · Cuenta.

## 4. Datos (migración nueva, la publicada no se toca)

- `clientes`: + `direccion`, `nota`, `creado_en`, `recordado_en`.
- `movimientos`: + `hora`, `token`, `confirmado_en`, `confirmado_por`, `firma`, `registrado_por`, `anulado_motivo`.
- `movimiento_items` (detalle de lo que llevó): `movimiento_id`, `producto_id`, `descripcion`, `cantidad`, `precio`.
- `productos`: `nombre`, `categoria`, `precio`, `activo`.
- `plantillas`: `clave`, `nombre`, `texto`.
- Índices por `cliente_id`, `fecha` y `movimiento_id`.
- Migración 3: `clientes.favorito`, `avisos_leidos`, `reclamos`; cuentas v2: `usuarios.avatar`. Las migraciones van en cola por base y toleran columnas ya creadas.

## 5. Reglas (en `src/lib/`, con pruebas)

- RP-01 abono mayor a la deuda → se rechaza (`validarAbono`).
- RP-02 sin límite no se avisa; con límite, el fiado que lo supera pide confirmación (`evaluarLimite`).
- RP-03 el fiado sin confirmar suma igual al saldo y se marca «Pendiente» (`estadoConfirmacion`).
- RP-04 sin teléfono el botón Recordar explica qué falta (`motivoSinRecordatorio`).
- RP-05 los abonos cancelan primero el fiado más antiguo (`aplicarAbonos`), base del reporte de antigüedad (`tramos`).

## 6. Componentes (fórmula CrucePass)

`Pantalla`, `EncabezadoApp` + `BotonRedondo`, `Hoja` (con curva), `Campo`, `BotonDegradado`, `AccesoRapido`,
`IconoMarca`, `OpcionHoja` / `HojaApp`, `DialogoApp` / `Dialogos`, `Aviso`, `Chips`, `Buscador`, `Insignia`,
`BarraUso`, `Avatar`, `Aparece`, `Pulsa`, `ImagenFondo`, `ImagenAncha`, `FondoDegradado`, `CuentasDemo`,
`BarraInferior`, `Cargando`, `PanelFirma`.

## 7. Imágenes

Prompts y lista en [IMAGENES-CODEX.md](IMAGENES-CODEX.md); catálogo central en `src/ui/imagenes.ts`.

## 8. Verificación

`npx tsc --noEmit`, `npm test`, `npx expo lint` y capturas web (412×915 y tablet 820×1180) de todas las pantallas de cada rol en
`docs/capturas/`.
