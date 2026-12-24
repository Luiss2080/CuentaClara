# Plan de pruebas — CuentaClara

## Estrategia
| Nivel | Qué cubre | Cómo |
|---|---|---|
| Unitarias | Reglas y cálculos de `src/lib/` | `npm test` |
| Tipos | Todo el proyecto | `npx tsc --noEmit` |
| Datos | Migraciones y consultas | Instalación limpia y actualización sobre datos existentes |
| Manuales | Flujos en teléfono | Casos de abajo |
| Piloto | Uso real | Dos semanas con clientes |

Las pruebas unitarias cubren reglas (`src/lib/__tests__`), consultas, migraciones, volumen e historial
(`src/db/__tests__`), y tema, paleta y tamaño de letra (`src/ui/__tests__`). Cada regla nueva suma la suya.

## Casos de la base
| ID | Pasos | Resultado esperado |
|---|---|---|
| CB-01 | Instalar y abrir por primera vez | Se crea la base y se ve la lista vacía |
| CB-02 | Guardar con un campo obligatorio vacío | Avisa qué falta y no guarda |
| CB-03 | Crear un registro y reiniciar la app | El registro sigue |
| CB-04 | Repetir CB-03 en modo avión | Funciona igual |
| CB-05 | Abrir el detalle y agregar un movimiento | El total se actualiza |

## Casos de la propuesta

### HU-01 Cuenta por cliente

**Pruebas unitarias sugeridas**
- Caso correcto: el saldo se actualiza y queda en el historial con fecha.
- Caso borde: Un abono mayor a la deuda se rechaza.
- Datos vacíos o inválidos devuelven un error claro.

| ID | Pasos | Resultado esperado |
|---|---|---|
| CP-01a | Con datos cargados, registro un fiado o un abono | El saldo se actualiza y queda en el historial con fecha |
| CP-01b | Forzar el caso borde | Un abono mayor a la deuda se rechaza |
| CP-01c | Cerrar y abrir la app después de CP-01a | El resultado se conserva |
| CP-01d | Repetir en modo avión | Funciona igual |

### HU-02 Límite de crédito

**Pruebas unitarias sugeridas**
- Caso correcto: la app avisa y pide confirmación.
- Caso borde: Sin límite definido no se avisa.
- Datos vacíos o inválidos devuelven un error claro.

| ID | Pasos | Resultado esperado |
|---|---|---|
| CP-02a | Con datos cargados, cargo un fiado que supera el límite | La app avisa y pide confirmación |
| CP-02b | Forzar el caso borde | Sin límite definido no se avisa |
| CP-02c | Cerrar y abrir la app después de CP-02a | El resultado se conserva |
| CP-02d | Repetir en modo avión | Funciona igual |

### HU-03 Confirmación de la deuda por el cliente

**Pruebas unitarias sugeridas**
- Caso correcto: el fiado queda confirmado con fecha.
- Caso borde: Sin confirmar el fiado sigue contando, marcado como pendiente.
- Datos vacíos o inválidos devuelven un error claro.

| ID | Pasos | Resultado esperado |
|---|---|---|
| CP-03a | Con datos cargados, el cliente abre el enlace y confirma | El fiado queda confirmado con fecha |
| CP-03b | Forzar el caso borde | Sin confirmar el fiado sigue contando, marcado como pendiente |
| CP-03c | Cerrar y abrir la app después de CP-03a | El resultado se conserva |
| CP-03d | Repetir sin conexión y reconectar | No se pierde ni se duplica nada |

### HU-04 Recordatorio por WhatsApp

**Pruebas unitarias sugeridas**
- Caso correcto: se abre WhatsApp con nombre y monto.
- Caso borde: Sin teléfono el botón explica qué falta.
- Datos vacíos o inválidos devuelven un error claro.

| ID | Pasos | Resultado esperado |
|---|---|---|
| CP-04a | Con datos cargados, toco Recordar en un cliente con deuda | Se abre WhatsApp con nombre y monto |
| CP-04b | Forzar el caso borde | Sin teléfono el botón explica qué falta |
| CP-04c | Cerrar y abrir la app después de CP-04a | El resultado se conserva |
| CP-04d | Repetir en modo avión | Funciona igual |

### HU-05 Reporte de antigüedad

**Pruebas unitarias sugeridas**
- Caso correcto: las deudas se agrupan en 0-30, 31-60 y más de 60 días.
- Caso borde: Los abonos cancelan primero el fiado más antiguo.
- Datos vacíos o inválidos devuelven un error claro.

| ID | Pasos | Resultado esperado |
|---|---|---|
| CP-05a | Con datos cargados, abro el reporte | Las deudas se agrupan en 0-30, 31-60 y más de 60 días |
| CP-05b | Forzar el caso borde | Los abonos cancelan primero el fiado más antiguo |
| CP-05c | Cerrar y abrir la app después de CP-05a | El resultado se conserva |
| CP-05d | Repetir en modo avión | Funciona igual |

## Permisos y errores
- [ ] Denegar cada permiso y comprobar que hay alternativa o explicación. (Programado: sin permiso de avisos se explica y queda la campana; falta probarlo en un teléfono.)
- [x] Llenar 1.000 registros y revisar que las listas sigan fluidas (`src/db/__tests__/volumen.test.ts`; Clientes se dibuja de a 60).
- [x] Actualizar desde la versión anterior sin perder datos (`src/db/__tests__/migraciones.test.ts`: migraciones en cola e idempotentes).

## Lista antes de publicar
- [ ] Todos los casos en verde en un teléfono Android real.
- [x] Respaldo y restauración probados (pruebas automáticas en `consultas.test.ts`).
- [x] Textos revisados (en tú, sin emojis).

## Registro de ejecución
| Fecha | Versión | Teléfono | Casos fallidos | Notas |
|---|---|---|---|---|
| 23/12/2026 | 0.1.0 | Vista web (Chrome 412×915 y 820×1180), tema claro y oscuro | 0 | Teléfono real pendiente |
