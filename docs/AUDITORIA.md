# Auditoría de CuentaClara (tercera vuelta, 23/12/2026)

Revisión de punta a punta antes de pasar a otras apps: código, capturas en la vista web (celular 412×915 y tablet
820×1180, tema claro y oscuro), comparación con CrucePass y cumplimiento de cada documento de `docs/`.
La app es sin conexión y sin servidor: no hay rutas HTTP que proteger; los permisos por rol se aplican en la
navegación (`Stack.Protected` en `app/_layout.tsx`) y en `src/lib/roles.ts`, y los montos se recalculan en
`src/db/consultas.ts` (por ejemplo `crearAbono` vuelve a validar RP-01 contra la base dentro de la transacción).

## 1. Hallazgos

| # | Área | Hallazgo | Gravedad | Arreglo |
|---|---|---|---|---|
| 1 | Navegación | `SQLiteProvider` de la tienda recibía `onInit` como función nueva en cada render: al guardar el perfil (cambia `usuario`) la base se cerraba, se reabría y la navegación volvía sola al Inicio. | Alta | `onInit` con `useCallback([tienda, tiendaNueva])` en `app/_layout.tsx`. Verificado cambiando tema y tamaño de letra en Preferencias: la ruta sigue en `/preferencias`. |
| 2 | Datos | El historial traía como máximo 300 movimientos y los totales «Fiado» y «Cobrado» salían solo de esos: con más movimientos los totales eran falsos y el CSV quedaba incompleto. | Alta | `src/db/historial.ts`: `totalesHistorial` suma en SQL sobre todo el filtro; `buscarMovimientos` ordena en SQL y pagina de a 60 con «Ver más»; el CSV trae todo lo filtrado. Pruebas en `src/db/__tests__/historial.test.ts` (400 movimientos). |
| 3 | Pantallas | Faltaba tema oscuro (la clase `dark` estaba configurada pero no había paleta ni variantes). | Media | Variables CSS en `global.css`, colores por variable en `tailwind.config.js`, `dark:` en los textos de estado, `usePaleta()` para íconos/SVG, y opción Claro / Oscuro / Sistema en Preferencias. |
| 4 | Accesibilidad | No se podía agrandar la letra dentro de la app (solo con el ajuste del teléfono). | Media | `src/ui/escala.ts` + `Text`/`TextInput`: Normal, Grande (×1,15) y Muy grande (×1,3) en Preferencias, guardado. |
| 5 | Accesibilidad | El texto de marca `#0369A1` y los grises fijos no se leían sobre fondo oscuro. | Media | Token `text-acento` (azul profundo en claro, celeste en oscuro); prueba de contraste AA en `src/ui/__tests__/paleta.test.ts`. |
| 6 | Configuración | `app.json` forzaba `userInterfaceStyle: "light"` (la opción «Sistema» no habría seguido al teléfono), iOS sin tablet aunque el diseño la soporta, sin descripción ni color de avisos. | Media | `userInterfaceStyle: "automatic"`, `supportsTablet: true`, `description` y color `#0369A1` en `expo-notifications`. |
| 7 | Historial | Sin estado de error: si la consulta fallaba la pantalla quedaba cargando para siempre. | Media | Aviso «No se pudo leer el historial» con «Reintentar». |
| 8 | Consistencia | Accesos rápidos del Inicio duplicados (celular y tablet con listas distintas: en tablet faltaba «Reporte»). | Baja | Una sola lista en `src/components/inicio/Piezas.tsx` para los dos diseños. |
| 9 | Consistencia | Botón «Ver más» copiado en cada lista. | Baja | Componente `VerMas` en `src/components/ui/VerMas.tsx` (Clientes e Historial). |
| 10 | Consistencia | Archivos de más de 300 líneas (`app/index.tsx` 425, `src/db/consultas.ts` 481, `app/fiado.tsx` 372, `app/movimiento/[id].tsx` 335, `app/ajustes.tsx` 306). | Baja | Divididos en módulos y componentes: `src/db/historial.ts`, `tienda.ts`, `reportes.ts`, `src/components/inicio/*`, `src/components/fiado/Piezas.tsx`, `src/components/movimiento/Piezas.tsx` y `SelectorAvatar`. Ningún `.ts`/`.tsx` de `app/` y `src/` pasa de 300 líneas. |
| 11 | Pantallas | Pastillas y fondos fijos (`bg-white`, `bg-red-100`, `#FFEDD5`…) quedaban claros en oscuro. | Baja | Tokens `bg-superficie`, `bg-peligro-suave`, `bg-deuda-suave`, `bg-exito-suave` que cambian con el tema. |
| 12 | Accesibilidad | Revisión de todo lo tocable: todos los `Pressable` tienen `accessibilityRole`; los que no tienen `accessibilityLabel` tienen texto visible (Saltar, Cancelar, ¿Olvidaste tu contraseña?). Alturas mínimas 40-64 px con `hitSlop`. | — | Sin cambios. |
| 13 | Rendimiento | Las listas largas (Clientes, Historial) se dibujan por tandas de 60 dentro del `ScrollView` de la pantalla; con 1.000 clientes el resumen tarda < 3 s (`volumen.test.ts`). | — | Se mantiene (una `FlatList` dentro del marco con cabecera solapada rompía el diseño en web). |
| 14 | Seguridad | Contraseñas con sal y 1.000 rondas de SHA-256 (`src/lib/hash.ts`), consultas con parámetros (prueba con comilla en `historial.test.ts`), acceso rápido de prueba y cuentas demo solo con `__DEV__`. | — | Sin cambios. |
| 15 | Textos | En tú, sin emojis, íconos vectoriales, «Síguenos en redes» con íconos reales y aviso honesto «Muy pronto» (no hay páginas todavía). | — | Sin cambios. |
| 16 | Seguridad | El inicio de sesión no tenía límite de intentos: en el mostrador se podían probar contraseñas sin freno. | Media | `src/lib/intentos.ts`: tras 5 fallos seguidos hay que esperar 30 s (`intentos.test.ts`). Vale mientras la app está abierta. |
| 17 | Pantallas | En oscuro, «Clara» del logo del login pasaba a celeste sobre la foto clara y casi no se leía. | Baja | Ese texto queda con el azul fijo de marca. |
| 18 | Pantallas | En oscuro, los totales «Total del fiado» y «Queda debiendo» eran azul noche sobre el fondo de marca oscuro. | Baja | `dark:text-tinta`. |

Comparación con CrucePass (capturas `C:\laragon\www\CrucePass\docs\capturas\app\`): misma fórmula de hoja con
curva, encabezado con foto, barra inferior flotante, chips, toasts con «Deshacer» y avisos con campana. Lo que
tenía CrucePass y faltaba aquí era la sección de preferencias de apariencia: ahora está (tema y tamaño de letra).

## 2. Cumplimiento de documentos

Estados: **hecho** (ya estaba), **hecho ahora** (en esta vuelta), **imposible aquí** (necesita un teléfono
físico, un servidor externo o una decisión del usuario).

### ROADMAP.md, PLANNING.md, PLAN.md y BACKLOG.md (tareas)

| Ítem | Estado | Dónde / prueba |
|---|---|---|
| F1-T1 Instalar y abrir en Expo Go | Imposible aquí (teléfono) | Probado con `npm run web`; falta abrir en Expo Go |
| F1-T2 Probar en modo avión | Imposible aquí (teléfono) | La app no usa red: todo es SQLite local |
| F1-T3 Base que se crea y migra sola | Hecho | `src/db/index.ts`, `src/db/__tests__/migraciones.test.ts` |
| F1-T4 Editar con el mismo formulario y validación | Hecho | `app/cliente.tsx`, `src/lib/validacion.ts`, `validacion.test.ts` |
| F1-T5 Borrar con confirmación y datos relacionados | Hecho | `borrarCliente` en `consultas.ts`, `consultas.test.ts` |
| F1-T6 Pruebas de edición y borrado | Hecho | `src/db/__tests__/consultas.test.ts` |
| F1-T7 ESTADO y CHANGELOG | Hecho ahora | `docs/ESTADO.md`, `CHANGELOG.md` |
| F2-T1 Datos de movimientos | Hecho | `src/db/schema.ts` |
| F2-T2 RP-01 con pruebas | Hecho | `validarAbono` en `src/lib/cuenta.ts`, `cuenta.test.ts` |
| F2-T3 Ficha del cliente | Hecho | `app/cliente/[id].tsx` |
| F2-T4 Estados vacíos, carga y error | Hecho | `Aviso`, `Cargando` en cada lista |
| F2-T5 Verificación de HU-01 en teléfono | Imposible aquí (teléfono) | Verificado en la vista web |
| F2-T6 `clientes(limite)` | Hecho | `schema.ts` |
| F2-T7 RP-02 con pruebas | Hecho | `evaluarLimite`, `cuenta.test.ts` |
| F2-T8 Campo de límite y barra de uso | Hecho | `app/cliente.tsx`, `BarraUso.tsx` |
| F2-T9 Estados de HU-02 | Hecho | `app/fiado.tsx` (aviso de límite) |
| F2-T10 Verificación de HU-02 en teléfono | Imposible aquí (teléfono) | Verificado en la vista web |
| F2-T11 `movimientos(token, confirmado_en)` | Hecho | `schema.ts` |
| F2-T12 RP-03 con pruebas | Hecho | `estadoConfirmacion`, `cuenta.test.ts` |
| F2-T13 Pantalla de confirmación | Hecho | `app/movimiento/[id].tsx`, `app/confirmar/[id].tsx` (firma u «OK código») |
| F2-T14 Servidor del enlace de confirmación | Imposible aquí (servidor externo y decisión) | Ver nota 1 |
| F2-T15 Estados de HU-03 | Hecho | `app/movimiento/[id].tsx` |
| F2-T16 Verificación de HU-03 en teléfono | Imposible aquí (teléfono) | Verificado en la vista web |
| F3-T1 `plantillas(texto)` | Hecho | `schema.ts`, `app/plantillas.tsx` |
| F3-T2 RP-04 con pruebas | Hecho | `motivoSinRecordatorio`, `recordatorio.test.ts` |
| F3-T3 Botón Recordar y editor | Hecho | `app/cliente/[id].tsx`, `app/cobrar.tsx`, `app/plantillas.tsx` |
| F3-T4 Estados de HU-04 | Hecho | `app/cobrar.tsx` |
| F3-T5 Verificación de HU-04 en teléfono | Imposible aquí (teléfono) | Verificado en la vista web |
| F3-T6 Consulta de antigüedad | Hecho | `resumenClientes`, `totalesPorTramo` |
| F3-T7 RP-05 con pruebas | Hecho | `aplicarAbonos`, `cuenta.test.ts` |
| F3-T8 Reporte por tramos | Hecho | `app/reportes.tsx` |
| F3-T9 Estados de HU-05 | Hecho | `app/reportes.tsx` |
| F3-T10 Verificación de HU-05 en teléfono | Imposible aquí (teléfono) | Verificado en la vista web |
| F4-T1 Datos de ejemplo y guía | Hecho | `src/db/demo.ts`, `docs/GUIA-DE-USO.md` |
| F4-T2 Respaldo y restauración | Hecho | `app/respaldo.tsx`, `src/lib/respaldo.ts`, pruebas en `consultas.test.ts` |
| F4-T3 Generar el APK | Imposible aquí (lo hace el usuario con Gradle/EAS) | `eas.json`, `npm run build:apk` |
| F4-T4 a F4-T6 Piloto con clientes | Imposible aquí (clientes reales) | — |
| F4-T7 Íconos, nombre, textos y capturas | Hecho | `assets/images/marca`, `docs/capturas` |
| F4-T8 Release v1.0.0 y precio | Imposible aquí (decisión del usuario) | — |
| Fase 0: entrevistas y precio | Imposible aquí (clientes reales) | — |
| Lanzamiento: revisar textos, íconos y nombre en `app.json` | Hecho ahora | `app.json` (hallazgo 6) |
| Lanzamiento: pasar ideas a issues 1.1 | Hecho | `docs/BACKLOG.md`, `docs/crear-issues.sh` |
| Definición de terminado: tsc y pruebas | Hecho | `npm run typecheck`, `npm test`, `npm run lint` en 0 |

### SPEC.md y PROPUESTA.md (reglas, historias y requisitos)

| Ítem | Estado | Dónde / prueba |
|---|---|---|
| RB-01 Campos obligatorios | Hecho | `src/lib/validacion.ts`, `validacion.test.ts` |
| RB-02 Montos ≥ 0 en bolivianos | Hecho | `validarMonto`, `formatearMonto` (`format.test.ts`) |
| RB-03 Fechas ISO, vista local | Hecho | `src/lib/fechas.ts`, `calendario.test.ts` |
| RB-04 Confirmar al borrar o anular | Hecho | `useDialogos().confirmar` en cliente, movimiento, respaldo |
| RB-05 Totales desde movimientos | Hecho (y ahora también en el historial) | `saldo()`, `totalesHistorial` |
| RP-01 a RP-05 | Hecho | `src/lib/cuenta.ts`, `recordatorio.ts`, pruebas en `src/lib/__tests__` |
| HU-01 (4 criterios) | Hecho | Ficha, abono y fiado; persistencia en SQLite |
| HU-02 (4 criterios) | Hecho | Aviso y confirmación al superar el límite |
| HU-03 flujo con enlace | Imposible aquí (servidor, nota 1) | Se cumple con firma u «OK código» |
| HU-03 caso borde, persistencia y validación | Hecho | `estadoConfirmacion`, insignia «Sin confirmar» |
| HU-04 (4 criterios) | Hecho | `app/cobrar.tsx`, `enlaceWhatsApp` (`recordatorio.test.ts`) |
| HU-05 (4 criterios) | Hecho | `app/reportes.tsx`, `aplicarAbonos` |
| Casos borde: base vacía, nombres repetidos, textos largos | Hecho | Tienda vacía de `carla`, `clienteConNombre`, `numberOfLines` |
| Caso borde: permiso de avisos denegado | Hecho (falta probar en teléfono) | `app/preferencias.tsx` explica y deja la campana |
| Caso borde: cierre a mitad de un guardado | Hecho | Fiados y abonos en `withTransactionAsync` |
| Caso borde: cambio de fecha o zona | Hecho | `hoyISO()` local, fechas como texto ISO |
| RNF uso sin conexión | Hecho | Sin red; solo WhatsApp/llamar abren otra app |
| RNF textos en español | Hecho | Todo en tú |
| RNF listas fluidas con 1.000 registros | Hecho (ahora también el historial por páginas) | `volumen.test.ts`, `historial.test.ts` |
| RNF botones de 44 pt y buen contraste | Hecho ahora (contraste en ambos temas) | `paleta.test.ts` |
| Seguridad: límite de intentos | Hecho ahora | `src/lib/intentos.ts`, `app/login.tsx` |
| RNF datos borrables | Hecho | Borrar cliente y «Vaciar la libreta» |
| Criterios 1.0: tsc y npm test | Hecho | — |
| Criterios 1.0: APK en teléfono limpio y piloto | Imposible aquí (teléfono, clientes) | — |
| Riesgo «enlace expone datos» | No aplica todavía | No hay enlace web (nota 1) |

### PANTALLAS.md, PLAN-CRUCEPASS.md y ESTADO.md

| Ítem | Estado | Dónde |
|---|---|---|
| Las 25 pantallas de PLAN-CRUCEPASS §3 | Hecho | `app/` (una por ruta) |
| Encabezado con volver, botón principal abajo | Hecho | `EncabezadoApp`, `Pantalla` con `pie` |
| Estados cargando, vacío y error con «Reintentar» | Hecho (ahora también en Historial) | `Cargando`, `Aviso` |
| Roles dueño / ayudante | Hecho | `src/lib/roles.ts`, `Stack.Protected`, `validacion.test.ts` (roles) |
| Tablet ≥ 768 px | Hecho | `src/ui/diseno.ts`, capturas 41-43 |
| ESTADO: tema oscuro y tamaño de letra | Hecho ahora | Preferencias → Apariencia |
| ESTADO: sombras y animaciones en un teléfono real | Imposible aquí (teléfono) | Probado en la vista web |
| ESTADO: aviso diario en teléfono | Imposible aquí (teléfono) | `src/ui/notificaciones.ts` |

### PRUEBAS.md

| Ítem | Estado | Dónde |
|---|---|---|
| CB-01 a CB-05 | Hecho | Pruebas de `src/db/__tests__` y vista web |
| CP-01a..c a CP-05a..c | Hecho | Pruebas de reglas y de consultas; vista web |
| CP-0Xd en modo avión, CP-03d reconectar | Imposible aquí (teléfono; sin servidor no hay reintentos) | — |
| Denegar cada permiso | Imposible aquí (teléfono) | Programado |
| 1.000 registros | Hecho | `volumen.test.ts`, `historial.test.ts` |
| Actualizar sin perder datos | Hecho | `migraciones.test.ts` |
| Casos en un Android real | Imposible aquí (teléfono) | — |

**Nota 1 — confirmación por enlace web.** Para que el cliente abra un enlace y confirme desde su propio teléfono hace
falta un servidor público que guarde el fiado pendiente y reciba la confirmación (endpoint con token largo y
vencimiento, y la app que consulte al volver la conexión). CuentaClara es 100 % local y sin cuentas en la nube, así
que hoy se confirma de dos formas sin servidor: el cliente firma en el teléfono de la tienda o responde «OK código»
por WhatsApp y se marca con su fecha. Agregar el enlace requiere elegir y pagar (o configurar gratis) un hosting:
es una decisión del usuario.

## 3. Pendientes honestos
- Probar en un teléfono Android real: Expo Go, modo avión, permisos, aviso diario, sombras y el tema «Sistema».
- APK, piloto con 1 a 3 tiendas y release v1.0.0 (los hace el usuario).
- Enlace web de confirmación (nota 1).
