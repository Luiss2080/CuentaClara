# Especificación — CuentaClara

> Documento vivo. Si una decisión cambia, se actualiza acá primero y después en el código.

## 1. Resumen

**Propuesta de valor:** Fiado con límite por cliente, confirmación de cada deuda y recordatorio por WhatsApp.

**Cliente objetivo:** Tiendas y distribuidoras pequeñas. **Usuario principal:** dueño de la tienda.

**Problema (por validar con entrevistas):** hoy se resuelve con cuaderno, planillas o mensajes sueltos, y cuesta:
- Saber cuánto debe cada uno.
- No fiar más de lo prudente.
- Evitar discusiones sobre lo fiado.
- Cobrar sin escribir cada mensaje.
- Priorizar las deudas viejas.

**Métricas de éxito**
- Cargar un registro nuevo en menos de 1 minuto.
- Encontrar un registro existente en menos de 10 segundos.
- Al menos un cliente del piloto acepta pagar después de dos semanas de uso.

## 2. Alcance

### Ya programado
- Lista principal: ver registros y abrir uno.
- Alta: cargar un registro nuevo con validación.
- Detalle: ver el registro, sus movimientos y el total.

### Incluido en la 1.0
- Editar y borrar registros.
- Cuenta por cliente.
- Límite de crédito.
- Confirmación de la deuda por el cliente (requiere servidor).
- Recordatorio por WhatsApp.
- Reporte de antigüedad.
- Respaldo y restauración de la base.

### Fuera de la 1.0
- Facturación fiscal.
- Cobros o pagos en línea dentro de la app.
- Publicación en App Store.
- Varios negocios en una misma instalación.

## 3. Reglas de negocio

### Generales
- **RB-01** Ningún registro se guarda sin sus campos obligatorios.
- **RB-02** Los montos son números mayores o iguales a cero, en bolivianos.
- **RB-03** Las fechas se guardan en formato ISO y se muestran en formato local.
- **RB-04** Toda acción que borra o anula pide confirmación.
- **RB-05** Los totales y saldos se calculan desde los movimientos; no se escriben a mano.

### De la propuesta
- **RP-01** Un abono mayor a la deuda se rechaza.
- **RP-02** Sin límite definido no se avisa.
- **RP-03** Sin confirmar el fiado sigue contando, marcado como pendiente.
- **RP-04** Sin teléfono el botón explica qué falta.
- **RP-05** Los abonos cancelan primero el fiado más antiguo.

## 4. Historias de usuario y criterios de aceptación

Formato: **Dado** un contexto, **Cuando** el usuario hace algo, **Entonces** pasa algo verificable.

### HU-01 — Cuenta por cliente

**Como** dueño de la tienda **quiero** cuenta por cliente **para** saber cuánto debe cada uno.

**Fase:** ver [PLANNING.md](PLANNING.md). **Funciona sin conexión.**

- [x] **Flujo principal:** Dado que la app tiene datos cargados, cuando registro un fiado o un abono, entonces el saldo se actualiza y queda en el historial con fecha.
- [x] **Caso borde:** Dado el mismo contexto, cuando se intenta lo contrario de la regla RP-01, entonces la app lo impide o lo avisa: «Un abono mayor a la deuda se rechaza».
- [x] **Persistencia:** Dado que terminé la acción, cuando cierro y abro la app, entonces el resultado sigue ahí.
- [x] **Validación:** Dado un dato obligatorio vacío, cuando intento guardar, entonces veo qué falta y no se guarda nada.

### HU-02 — Límite de crédito

**Como** dueño de la tienda **quiero** límite de crédito **para** no fiar más de lo prudente.

**Fase:** ver [PLANNING.md](PLANNING.md). **Funciona sin conexión.**

- [x] **Flujo principal:** Dado que la app tiene datos cargados, cuando cargo un fiado que supera el límite, entonces la app avisa y pide confirmación.
- [x] **Caso borde:** Dado el mismo contexto, cuando se intenta lo contrario de la regla RP-02, entonces la app lo impide o lo avisa: «Sin límite definido no se avisa».
- [x] **Persistencia:** Dado que terminé la acción, cuando cierro y abro la app, entonces el resultado sigue ahí.
- [x] **Validación:** Dado un dato obligatorio vacío, cuando intento guardar, entonces veo qué falta y no se guarda nada.

### HU-03 — Confirmación de la deuda por el cliente

**Como** dueño de la tienda **quiero** confirmación de la deuda por el cliente **para** evitar discusiones sobre lo fiado.

**Fase:** ver [PLANNING.md](PLANNING.md). **Requiere servidor.**

- [ ] **Flujo principal:** Dado que la app tiene datos cargados, cuando el cliente abre el enlace y confirma, entonces el fiado queda confirmado con fecha. (Hoy: firma en el teléfono o «OK código» por WhatsApp; el enlace necesita servidor.)
- [x] **Caso borde:** Dado el mismo contexto, cuando se intenta lo contrario de la regla RP-03, entonces la app lo impide o lo avisa: «Sin confirmar el fiado sigue contando, marcado como pendiente».
- [x] **Persistencia:** Dado que terminé la acción, cuando cierro y abro la app, entonces el resultado sigue ahí.
- [x] **Validación:** Dado un dato obligatorio vacío, cuando intento guardar, entonces veo qué falta y no se guarda nada.

### HU-04 — Recordatorio por WhatsApp

**Como** dueño de la tienda **quiero** recordatorio por WhatsApp **para** cobrar sin escribir cada mensaje.

**Fase:** ver [PLANNING.md](PLANNING.md). **Funciona sin conexión.**

- [x] **Flujo principal:** Dado que la app tiene datos cargados, cuando toco Recordar en un cliente con deuda, entonces se abre WhatsApp con nombre y monto.
- [x] **Caso borde:** Dado el mismo contexto, cuando se intenta lo contrario de la regla RP-04, entonces la app lo impide o lo avisa: «Sin teléfono el botón explica qué falta».
- [x] **Persistencia:** Dado que terminé la acción, cuando cierro y abro la app, entonces el resultado sigue ahí.
- [x] **Validación:** Dado un dato obligatorio vacío, cuando intento guardar, entonces veo qué falta y no se guarda nada.

### HU-05 — Reporte de antigüedad

**Como** dueño de la tienda **quiero** reporte de antigüedad **para** priorizar las deudas viejas.

**Fase:** ver [PLANNING.md](PLANNING.md). **Funciona sin conexión.**

- [x] **Flujo principal:** Dado que la app tiene datos cargados, cuando abro el reporte, entonces las deudas se agrupan en 0-30, 31-60 y más de 60 días.
- [x] **Caso borde:** Dado el mismo contexto, cuando se intenta lo contrario de la regla RP-05, entonces la app lo impide o lo avisa: «Los abonos cancelan primero el fiado más antiguo».
- [x] **Persistencia:** Dado que terminé la acción, cuando cierro y abro la app, entonces el resultado sigue ahí.
- [x] **Validación:** Dado un dato obligatorio vacío, cuando intento guardar, entonces veo qué falta y no se guarda nada.

## 5. Pantallas y navegación

Las rutas reales están en [ESTADO.md](ESTADO.md) y [PLAN-CRUCEPASS.md](PLAN-CRUCEPASS.md); esta lista es la de la propuesta original.

- `app/index.tsx` — Lista principal.
- `app/nuevo.tsx` — Alta.
- `app/detalle/[id].tsx` — Detalle.
- HU-01: Ficha del cliente con historial y saldo.
- HU-02: Campo de límite y barra de uso.
- HU-03: Enlace por WhatsApp y marca Confirmado.
- HU-04: Botón Recordar y editor de plantilla.
- HU-05: Reporte con totales por tramo.

Detalle en [PANTALLAS.md](PANTALLAS.md).

## 6. Modelo de datos
Tablas actuales: `clientes`, `movimientos`, `ajustes`. Cambios previstos y SQL en [DATOS.md](DATOS.md).

## 7. Casos borde a contemplar
- Base vacía en el primer uso.
- Nombres repetidos, textos muy largos y caracteres especiales.
- Permiso de cámara, ubicación o avisos denegado.
- La app se cierra en medio de un guardado.
- Cambio de fecha o zona horaria del teléfono.
- Un abono mayor a la deuda se rechaza.
- Sin límite definido no se avisa.
- Sin confirmar el fiado sigue contando, marcado como pendiente.
- Sin teléfono el botón explica qué falta.
- Los abonos cancelan primero el fiado más antiguo.

## 8. Requisitos no funcionales
- Uso sin conexión en todo lo que no dependa de un servidor.
- Textos en español.
- Listas fluidas con 1.000 registros (prueba de volumen; Clientes e Historial se dibujan de a 60).
- Botones táctiles de al menos 44 puntos y buen contraste (AA en tema claro y oscuro, `src/ui/__tests__/paleta.test.ts`).
- Tema claro, oscuro o del sistema y tamaño de letra ajustable (Preferencias).
- Datos personales mínimos y borrables (borrar cliente y «Vaciar la libreta» en Respaldo).

### Capacidades que usa
| Módulo | Para qué |
|---|---|
| expo-sqlite | Datos locales |
| expo-notifications | Aviso diario local con lo pendiente (Preferencias) |
| Linking | Abrir WhatsApp con mensaje |
| react-native-svg | Captura de firma |

## 9. Riesgos y mitigaciones
| Riesgo | Mitigación |
|---|---|
| El problema no es lo bastante importante | Entrevistar antes de construir |
| Cargar datos a mano cansa | Medir el tiempo de carga en el piloto |
| Se pierde o daña el teléfono | Respaldo y restauración |
| Permiso denegado | Alternativa manual en cada función |
| Costo y caídas del servidor | La app sigue registrando sin conexión y reintenta |

## 10. Criterios para lanzar la 1.0.0
- [ ] Todas las historias aceptadas.
- [x] `npx tsc --noEmit` y `npm test` sin errores.
- [ ] APK probado en un teléfono limpio y en modo avión.
- [x] Respaldo y restauración probados.
- [ ] Piloto de dos semanas sin errores que impidan trabajar.

## 11. Glosario
- **clientes**: tabla con nombre, telefono, limite, activo.
- **movimientos**: tabla con cliente id, tipo, monto, nota, fecha, anulado.
- **ajustes**: tabla con clave, valor.

## 12. Mensajes estándar
| Situación | Mensaje |
|---|---|
| Guardado | Guardado correctamente. |
| Error al guardar | No se pudo guardar. Intenta de nuevo. |
| Campo vacío | Completa este campo. |
| Lista vacía | Todavía no hay registros. |
| Confirmar borrado | ¿Seguro que quieres borrarlo? Esta acción no se puede deshacer. |
| RP-01 | Un abono mayor a la deuda se rechaza. |
| RP-02 | Sin límite definido no se avisa. |
| RP-03 | Sin confirmar el fiado sigue contando, marcado como pendiente. |
| RP-04 | Sin teléfono el botón explica qué falta. |
| RP-05 | Los abonos cancelan primero el fiado más antiguo. |

## 13. Trazabilidad
| Historia | Regla | Pantalla | Datos |
|---|---|---|---|
| HU-01 | RP-01 | Ficha del cliente con historial y saldo | movimientos(cliente_id, tipo, monto, fecha, nota) |
| HU-02 | RP-02 | Campo de límite y barra de uso | clientes(limite) |
| HU-03 | RP-03 | Enlace por WhatsApp y marca Confirmado | movimientos(token, confirmado_en) |
| HU-04 | RP-04 | Botón Recordar y editor de plantilla | plantillas(texto) |
| HU-05 | RP-05 | Reporte con totales por tramo | consulta sobre movimientos |

## 14. Documentos relacionados
Cumplimiento de cada ítem: [AUDITORIA.md](AUDITORIA.md).

[PROPUESTA.md](PROPUESTA.md) · [PLANNING.md](PLANNING.md) · [ROADMAP.md](ROADMAP.md) · [BACKLOG.md](BACKLOG.md) · [DATOS.md](DATOS.md) · [PANTALLAS.md](PANTALLAS.md) · [PRUEBAS.md](PRUEBAS.md) · [ARQUITECTURA.md](ARQUITECTURA.md)
