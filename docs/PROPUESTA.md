# Especificación de la propuesta — CuentaClara

> Documento vivo. [SPEC.md](SPEC.md) conserva las reglas de la versión base; si algo se contradice, vale lo que dice aquí.

## 1. Resumen
**Propuesta de valor:** Fiado con límite por cliente, confirmación de cada deuda y recordatorio por WhatsApp.

**Cliente objetivo:** Tiendas y distribuidoras pequeñas. **Usuario principal:** dueño de la tienda.

**Problema (por validar):** hoy no pueden saber cuánto debe cada uno; ni no fiar más de lo prudente; ni evitar discusiones sobre lo fiado, o lo hacen a mano.

## 2. Alcance
### Incluido
- Cuenta por cliente
- Límite de crédito
- Confirmación de la deuda por el cliente (requiere servidor)
- Recordatorio por WhatsApp
- Reporte de antigüedad

### Fuera de la 1.0
- Facturación fiscal.
- Cobros dentro de la app.
- Publicación en App Store.

## 3. Reglas de negocio
- **RP-01** Un abono mayor a la deuda se rechaza.
- **RP-02** Sin límite definido no se avisa.
- **RP-03** Sin confirmar el fiado sigue contando, marcado como pendiente.
- **RP-04** Sin teléfono el botón explica qué falta.
- **RP-05** Los abonos cancelan primero el fiado más antiguo.

## 4. Historias de usuario y criterios de aceptación

### HU-01 — Cuenta por cliente
**Como** dueño de la tienda **quiero** cuenta por cliente **para** saber cuánto debe cada uno.

**Fase:** 2 — Núcleo de la propuesta. **Estimación:** 2 días.

- [x] Dado que uso la app, cuando registro un fiado o un abono, entonces el saldo se actualiza y queda en el historial con fecha.
- [x] Caso borde: Un abono mayor a la deuda se rechaza.

### HU-02 — Límite de crédito
**Como** dueño de la tienda **quiero** límite de crédito **para** no fiar más de lo prudente.

**Fase:** 2 — Núcleo de la propuesta. **Estimación:** 2 días.

- [x] Dado que uso la app, cuando cargo un fiado que supera el límite, entonces la app avisa y pide confirmación.
- [x] Caso borde: Sin límite definido no se avisa.

### HU-03 — Confirmación de la deuda por el cliente
**Como** dueño de la tienda **quiero** confirmación de la deuda por el cliente **para** evitar discusiones sobre lo fiado.

**Fase:** 2 — Núcleo de la propuesta. **Estimación:** 5 días.

- [ ] Dado que uso la app, cuando el cliente abre el enlace y confirma, entonces el fiado queda confirmado con fecha. (Hoy: firma o «OK código»; el enlace necesita servidor.)
- [x] Caso borde: Sin confirmar el fiado sigue contando, marcado como pendiente.

### HU-04 — Recordatorio por WhatsApp
**Como** dueño de la tienda **quiero** recordatorio por WhatsApp **para** cobrar sin escribir cada mensaje.

**Fase:** 3 — Diferenciador. **Estimación:** 2 días.

- [x] Dado que uso la app, cuando toco Recordar en un cliente con deuda, entonces se abre WhatsApp con nombre y monto.
- [x] Caso borde: Sin teléfono el botón explica qué falta.

### HU-05 — Reporte de antigüedad
**Como** dueño de la tienda **quiero** reporte de antigüedad **para** priorizar las deudas viejas.

**Fase:** 3 — Diferenciador. **Estimación:** 3 días.

- [x] Dado que uso la app, cuando abro el reporte, entonces las deudas se agrupan en 0-30, 31-60 y más de 60 días.
- [x] Caso borde: Los abonos cancelan primero el fiado más antiguo.

## 5. Pantallas
| Historia | Pantalla |
|---|---|
| HU-01 | Ficha del cliente con historial y saldo |
| HU-02 | Campo de límite y barra de uso |
| HU-03 | Enlace por WhatsApp y marca Confirmado |
| HU-04 | Botón Recordar y editor de plantilla |
| HU-05 | Reporte con totales por tramo |

## 6. Datos sugeridos
Se agregan como migraciones nuevas sobre `src/db/schema.ts`; revisa las tablas existentes antes de crear otra con el mismo nombre.

| Historia | Tablas y campos |
|---|---|
| HU-01 | `movimientos(cliente_id, tipo, monto, fecha, nota)` |
| HU-02 | `clientes(limite)` |
| HU-03 | `movimientos(token, confirmado_en)` |
| HU-04 | `plantillas(texto)` |
| HU-05 | `consulta sobre movimientos` |

## 7. Requisitos no funcionales
- Uso sin conexión en todo lo que no dependa de un servidor.
- Textos en español y montos en bolivianos.
- Acciones destructivas con confirmación.
- Listas fluidas con al menos 1.000 registros.

## 8. Servidor
- Confirmación de la deuda por el cliente: el fiado queda confirmado con fecha.

Todavía no está elegido; anota aquí la decisión antes de la fase que lo use.

## 9. Privacidad
Guardar solo los datos necesarios, pedir consentimiento antes de usar datos de terceros y permitir borrarlos.

## 10. Riesgos
| Riesgo | Mitigación |
|---|---|
| La función no resuelve un problema real | Entrevistar a 5 clientes antes de la fase 2 |
| El cliente no quiere cargar datos a mano | Medir el tiempo de carga en el piloto y simplificar formularios |
| Se pierden los datos si se daña el teléfono | Respaldo y restauración antes del piloto |
| El servidor agrega costo y mantenimiento | Validar la app sin conexión primero y elegir un plan gratuito para el piloto |
| Un enlace compartido expone datos | Tokens largos, con vencimiento y sin datos de terceros |

## 11. Criterios para lanzar
- [ ] Todas las historias aceptadas.
- [x] Respaldo y restauración probados.
- [ ] Piloto de dos semanas sin errores que impidan trabajar.
