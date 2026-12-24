# Plan de desarrollo — CuentaClara

Guía para construir la propuesta **fase por fase**. Complementa a [ROADMAP.md](ROADMAP.md) (qué y cuándo), [PROPUESTA.md](PROPUESTA.md) (qué debe hacer la app) y [BACKLOG.md](BACKLOG.md) (issues).

> Fiado con límite por cliente, confirmación de cada deuda y recordatorio por WhatsApp.

La base ya está programada: proyecto Expo, SQLite, lista, alta, detalle y formularios (ver [ESTADO.md](ESTADO.md)). Falta probarla en un teléfono.

> Cumplimiento ítem por ítem en [AUDITORIA.md](AUDITORIA.md).
>
> Estado al 23/12/2026: verificado en la vista web (412×915 y tablet 820×1180) y con `npm test`; lo que dice «en un teléfono» o «modo avión» sigue pendiente hasta el piloto.

## Forma de trabajo

1. **Una fase por rama:** `git checkout -b fase-N-nombre`.
2. **Un issue por tarea** (usa los títulos de abajo) y un milestone por fase.
3. **Commits chicos** con prefijo: `feat:`, `fix:`, `test:`, `docs:`, `chore:`.
4. **Pull request al cerrar la fase** con los criterios de salida marcados.
5. **Primero la lógica pura y sus pruebas** (en `src/lib/`), después la pantalla.
6. **Prueba en el teléfono** al terminar cada tarea de pantalla.

### Definición de «terminado»
- [x] `npx tsc --noEmit` y `npm test` sin errores.
- [ ] Funciona en modo avión todo lo que no dependa de un servidor.
- [x] Estados vacíos, de carga y de error resueltos, con textos en español.
- [x] Los datos persisten al reiniciar la app.
- [x] La regla de negocio tiene prueba o verificación manual anotada.
- [x] CHANGELOG actualizado.

## Calendario sugerido

| Fase | Nombre | Días | Acumulado | Tareas |
|---|---|---|---|---|
| 1 | Completar la base | 4 | 4 | 7 |
| 2 | Núcleo de la propuesta | 9 | 13 | 16 |
| 3 | Diferenciador | 5 | 18 | 10 |
| 4 | Piloto y lanzamiento | 12 | 30 | 8 |

Total: **30 días**. Si una fase se pasa del doble, recorta alcance dentro de la fase en lugar de saltar a la siguiente.

---

## Fase 1 — Completar la base

**Estimación:** 4 días. **Rama sugerida:** `fase-1-completar-la-base`.

**Objetivo:** Dejar lo ya programado verificado en un teléfono y permitir corregir errores de carga.

**Historias que se completan:** ninguna (preparación y entrega).

**Tareas**
- [ ] **F1-T1** Instalar dependencias (npm install) y abrir la app en Expo Go (1 h) — pendiente: probado en la vista web (npm run web), falta Expo Go
- [ ] **F1-T2** Probar alta, lista y detalle en modo avión y anotar fallas (2 h)
- [x] **F1-T3** Revisar que la base se cree y migre sola en una instalación limpia (3 h)
- [x] **F1-T4** Editar registros reutilizando el formulario, con validación (7 h)
- [x] **F1-T5** Borrar registros con confirmación y borrado de sus datos relacionados (5 h)
- [x] **F1-T6** Pruebas de las funciones de edición y borrado (4 h)
- [x] **F1-T7** Actualizar ESTADO.md y CHANGELOG (2 h)

**Criterio de salida**
- [ ] Creo, edito, borro y consulto en modo avión sin errores.
- [ ] Los datos siguen ahí al reiniciar la app.
- [ ] Definición de «terminado» cumplida.

---

## Fase 2 — Núcleo de la propuesta

**Estimación:** 9 días. **Rama sugerida:** `fase-2-nucleo-de-la-propuesta`.

**Objetivo:** Construir lo que el cliente usa cada semana.

**Historias que se completan:** HU-01 (Cuenta por cliente), HU-02 (Límite de crédito), HU-03 (Confirmación de la deuda por el cliente).

### HU-01 — Cuenta por cliente

**Como** dueño de la tienda **quiero** cuenta por cliente **para** saber cuánto debe cada uno.

- **Datos sugeridos:** `movimientos(cliente_id, tipo, monto, fecha, nota)`
- **Pantalla:** Ficha del cliente con historial y saldo
- **Caso borde:** Un abono mayor a la deuda se rechaza

**Tareas**
- [x] **F2-T1** Datos (movimientos(cliente_id, tipo, monto, fecha, nota)) con migración y consultas (2.5 h)
- [x] **F2-T2** Reglas en src/lib/ con pruebas, incluido el caso «Un abono mayor a la deuda se rechaza» (3 h)
- [x] **F2-T3** Pantalla (Ficha del cliente con historial y saldo) (4 h)
- [x] **F2-T4** Estados vacíos, carga y errores con mensajes en español (1 h)
- [ ] **F2-T5** Verificación manual de HU-01 en un teléfono y CHANGELOG (1 h)

**Pruebas de aceptación manuales**
- [x] Dado que uso la app, cuando registro un fiado o un abono, entonces el saldo se actualiza y queda en el historial con fecha.
- [x] Caso borde: Un abono mayor a la deuda se rechaza.
- [x] Cierro y vuelvo a abrir la app: lo registrado sigue ahí.

### HU-02 — Límite de crédito

**Como** dueño de la tienda **quiero** límite de crédito **para** no fiar más de lo prudente.

- **Datos sugeridos:** `clientes(limite)`
- **Pantalla:** Campo de límite y barra de uso
- **Caso borde:** Sin límite definido no se avisa

**Tareas**
- [x] **F2-T6** Datos (clientes(limite)) con migración y consultas (2.5 h)
- [x] **F2-T7** Reglas en src/lib/ con pruebas, incluido el caso «Sin límite definido no se avisa» (3 h)
- [x] **F2-T8** Pantalla (Campo de límite y barra de uso) (4 h)
- [x] **F2-T9** Estados vacíos, carga y errores con mensajes en español (1 h)
- [ ] **F2-T10** Verificación manual de HU-02 en un teléfono y CHANGELOG (1 h)

**Pruebas de aceptación manuales**
- [x] Dado que uso la app, cuando cargo un fiado que supera el límite, entonces la app avisa y pide confirmación.
- [x] Caso borde: Sin límite definido no se avisa.
- [x] Cierro y vuelvo a abrir la app: lo registrado sigue ahí.

### HU-03 — Confirmación de la deuda por el cliente

**Como** dueño de la tienda **quiero** confirmación de la deuda por el cliente **para** evitar discusiones sobre lo fiado.

- **Datos sugeridos:** `movimientos(token, confirmado_en)`
- **Pantalla:** Enlace por WhatsApp y marca Confirmado
- **Caso borde:** Sin confirmar el fiado sigue contando, marcado como pendiente
- **Servidor:** necesario; definir antes de empezar.

**Tareas**
- [x] **F2-T11** Datos (movimientos(token, confirmado_en)) con migración y consultas (6 h)
- [x] **F2-T12** Reglas en src/lib/ con pruebas, incluido el caso «Sin confirmar el fiado sigue contando, marcado como pendiente» (7.5 h)
- [x] **F2-T13** Pantalla (Enlace por WhatsApp y marca Confirmado) (7.5 h) — sin enlace web: el cliente firma en el teléfono o responde «OK código» por WhatsApp
- [ ] **F2-T14** Servidor (endpoint, permisos, enlace seguro y reintentos sin conexión) (4.5 h) — pendiente: no hay servidor (decisión: la 1.0 confirma sin servidor)
- [x] **F2-T15** Estados vacíos, carga y errores con mensajes en español (3 h)
- [ ] **F2-T16** Verificación manual de HU-03 en un teléfono y CHANGELOG (1.5 h)

**Pruebas de aceptación manuales**
- [ ] Dado que uso la app, cuando el cliente abre el enlace y confirma, entonces el fiado queda confirmado con fecha. (Hoy se cumple con firma o «OK código»; el enlace necesita servidor.)
- [x] Caso borde: Sin confirmar el fiado sigue contando, marcado como pendiente.
- [x] Cierro y vuelvo a abrir la app: lo registrado sigue ahí.

**Criterio de salida**
- [x] HU-01: el saldo se actualiza y queda en el historial con fecha.
- [x] HU-02: la app avisa y pide confirmación.
- [x] HU-03: el fiado queda confirmado con fecha (firma o «OK código»).
- [ ] Definición de «terminado» cumplida.

---

## Fase 3 — Diferenciador

**Estimación:** 5 días. **Rama sugerida:** `fase-3-diferenciador`.

**Objetivo:** Construir lo que justifica pagar por la app.

**Historias que se completan:** HU-04 (Recordatorio por WhatsApp), HU-05 (Reporte de antigüedad).

### HU-04 — Recordatorio por WhatsApp

**Como** dueño de la tienda **quiero** recordatorio por WhatsApp **para** cobrar sin escribir cada mensaje.

- **Datos sugeridos:** `plantillas(texto)`
- **Pantalla:** Botón Recordar y editor de plantilla
- **Caso borde:** Sin teléfono el botón explica qué falta

**Tareas**
- [x] **F3-T1** Datos (plantillas(texto)) con migración y consultas (2.5 h)
- [x] **F3-T2** Reglas en src/lib/ con pruebas, incluido el caso «Sin teléfono el botón explica qué falta» (3 h)
- [x] **F3-T3** Pantalla (Botón Recordar y editor de plantilla) (4 h)
- [x] **F3-T4** Estados vacíos, carga y errores con mensajes en español (1 h)
- [ ] **F3-T5** Verificación manual de HU-04 en un teléfono y CHANGELOG (1 h)

**Pruebas de aceptación manuales**
- [x] Dado que uso la app, cuando toco Recordar en un cliente con deuda, entonces se abre WhatsApp con nombre y monto.
- [x] Caso borde: Sin teléfono el botón explica qué falta.
- [x] Cierro y vuelvo a abrir la app: lo registrado sigue ahí.

### HU-05 — Reporte de antigüedad

**Como** dueño de la tienda **quiero** reporte de antigüedad **para** priorizar las deudas viejas.

- **Datos sugeridos:** `consulta sobre movimientos`
- **Pantalla:** Reporte con totales por tramo
- **Caso borde:** Los abonos cancelan primero el fiado más antiguo

**Tareas**
- [x] **F3-T6** Datos (consulta sobre movimientos) con migración y consultas (3.5 h)
- [x] **F3-T7** Reglas en src/lib/ con pruebas, incluido el caso «Los abonos cancelan primero el fiado más antiguo» (4.5 h)
- [x] **F3-T8** Pantalla (Reporte con totales por tramo) (6.5 h)
- [x] **F3-T9** Estados vacíos, carga y errores con mensajes en español (2 h)
- [ ] **F3-T10** Verificación manual de HU-05 en un teléfono y CHANGELOG (2 h)

**Pruebas de aceptación manuales**
- [x] Dado que uso la app, cuando abro el reporte, entonces las deudas se agrupan en 0-30, 31-60 y más de 60 días.
- [x] Caso borde: Los abonos cancelan primero el fiado más antiguo.
- [x] Cierro y vuelvo a abrir la app: lo registrado sigue ahí.

**Criterio de salida**
- [x] HU-04: se abre WhatsApp con nombre y monto.
- [x] HU-05: las deudas se agrupan en 0-30, 31-60 y más de 60 días.
- [ ] Definición de «terminado» cumplida.

---

## Fase 4 — Piloto y lanzamiento

**Estimación:** 12 días. **Rama sugerida:** `fase-4-piloto-y-lanzamiento`.

**Objetivo:** Validar con clientes reales y publicar la versión 1.0.0.

**Historias que se completan:** ninguna (preparación y entrega).

**Tareas**
- [x] **F4-T1** Preparar datos de ejemplo y guía de uso de una página (4 h) — demo con rosa/jhonny/carla y [GUIA-DE-USO.md](GUIA-DE-USO.md)
- [x] **F4-T2** Respaldo y restauración de la base antes de entregar la app a un cliente (8 h)
- [ ] **F4-T3** Generar el APK (configurar EAS o compilación local) (6 h) — pendiente a pedido: por ahora solo la vista web
- [ ] **F4-T4** Instalar en 1 a 3 clientes piloto y explicar el uso (8 h)
- [ ] **F4-T5** Seguimiento semanal durante dos semanas y registro de problemas (20 h)
- [ ] **F4-T6** Corregir los errores del piloto (18 h)
- [x] **F4-T7** Íconos, nombre, textos y capturas para el README (5 h)
- [ ] **F4-T8** Publicar el release v1.0.0 y anotar precio acordado (3 h)

**Criterio de salida**
- [ ] El APK instala y funciona en un teléfono limpio.
- [ ] Al menos un cliente usó la app dos semanas y dijo cuánto pagaría.
- [ ] Definición de «terminado» cumplida.

---

## Lanzamiento (v1.0.0)
- [ ] Revisar todas las historias de [PROPUESTA.md](PROPUESTA.md) y marcar sus criterios.
- [x] Capturas de pantalla para el README.
- [x] Revisar textos, íconos y nombre en `app.json` (tema automático, tablet, descripción y color de avisos).
- [ ] Probar el APK en un teléfono limpio, sin Expo Go.
- [ ] Publicar el release con el APK.
- [ ] Pasar las ideas pendientes a issues para la versión 1.1.

## Plantilla de issue
```
Título: [F2-T1] <tarea>
Fase: N — <nombre>
Historia: HU-XX
Criterios:
- [ ] ...
Notas técnicas: ...
```

## Cronograma día por día (fases 1 a 3)

Jornadas de 6 horas efectivas. Si un día se atrasa, mueve la tarea al siguiente, no la saltes.

### Fase 1 — Completar la base
- **Día 1:** `F1-T1` Instalar dependencias (npm install) y abrir la app en Expo Go (1 h); `F1-T2` Probar alta, lista y detalle en modo avión y anotar fallas (2 h); `F1-T3` Revisar que la base se cree y migre sola en una instalación limpia (3 h).
- **Día 2:** `F1-T4` Editar registros reutilizando el formulario, con validación (6 h).
- **Día 3:** `F1-T4` Editar registros reutilizando el formulario, con validación (1 h); `F1-T5` Borrar registros con confirmación y borrado de sus datos relacionados (5 h).
- **Día 4:** `F1-T6` Pruebas de las funciones de edición y borrado (4 h); `F1-T7` Actualizar ESTADO.md y CHANGELOG (2 h).

### Fase 2 — Núcleo de la propuesta
- **Día 5:** `F2-T1` Cuenta por cliente: datos (movimientos(cliente_id, tipo, monto, fecha, nota)) con migración y consultas (2.5 h); `F2-T2` Cuenta por cliente: reglas en src/lib/ con pruebas, incluido el caso «Un abono mayor a la deuda se rechaza» (3 h); `F2-T3` Cuenta por cliente: pantalla (Ficha del cliente con historial y saldo) (0.5 h).
- **Día 6:** `F2-T3` Cuenta por cliente: pantalla (Ficha del cliente con historial y saldo) (3.5 h); `F2-T4` Cuenta por cliente: estados vacíos, carga y errores con mensajes en español (1 h); `F2-T5` Cuenta por cliente: verificación manual de HU-01 en un teléfono y CHANGELOG (1 h); `F2-T6` Límite de crédito: datos (clientes(limite)) con migración y consultas (0.5 h).
- **Día 7:** `F2-T6` Límite de crédito: datos (clientes(limite)) con migración y consultas (2 h); `F2-T7` Límite de crédito: reglas en src/lib/ con pruebas, incluido el caso «Sin límite definido no se avisa» (3 h); `F2-T8` Límite de crédito: pantalla (Campo de límite y barra de uso) (1 h).
- **Día 8:** `F2-T8` Límite de crédito: pantalla (Campo de límite y barra de uso) (3 h); `F2-T9` Límite de crédito: estados vacíos, carga y errores con mensajes en español (1 h); `F2-T10` Límite de crédito: verificación manual de HU-02 en un teléfono y CHANGELOG (1 h); `F2-T11` Confirmación de la deuda por el cliente: datos (movimientos(token, confirmado_en)) con migración y consultas (1 h).
- **Día 9:** `F2-T11` Confirmación de la deuda por el cliente: datos (movimientos(token, confirmado_en)) con migración y consultas (5 h); `F2-T12` Confirmación de la deuda por el cliente: reglas en src/lib/ con pruebas, incluido el caso «Sin confirmar el fiado sigue contando, marcado como pendiente» (1 h).
- **Día 10:** `F2-T12` Confirmación de la deuda por el cliente: reglas en src/lib/ con pruebas, incluido el caso «Sin confirmar el fiado sigue contando, marcado como pendiente» (6 h).
- **Día 11:** `F2-T12` Confirmación de la deuda por el cliente: reglas en src/lib/ con pruebas, incluido el caso «Sin confirmar el fiado sigue contando, marcado como pendiente» (0.5 h); `F2-T13` Confirmación de la deuda por el cliente: pantalla (Enlace por WhatsApp y marca Confirmado) (5.5 h).
- **Día 12:** `F2-T13` Confirmación de la deuda por el cliente: pantalla (Enlace por WhatsApp y marca Confirmado) (2 h); `F2-T14` Confirmación de la deuda por el cliente: servidor (endpoint, permisos, enlace seguro y reintentos sin conexión) (4 h).
- **Día 13:** `F2-T14` Confirmación de la deuda por el cliente: servidor (endpoint, permisos, enlace seguro y reintentos sin conexión) (0.5 h); `F2-T15` Confirmación de la deuda por el cliente: estados vacíos, carga y errores con mensajes en español (3 h); `F2-T16` Confirmación de la deuda por el cliente: verificación manual de HU-03 en un teléfono y CHANGELOG (1.5 h); `F3-T1` Recordatorio por WhatsApp: datos (plantillas(texto)) con migración y consultas (1 h).

### Fase 3 — Diferenciador
- **Día 14:** `F3-T1` Recordatorio por WhatsApp: datos (plantillas(texto)) con migración y consultas (1.5 h); `F3-T2` Recordatorio por WhatsApp: reglas en src/lib/ con pruebas, incluido el caso «Sin teléfono el botón explica qué falta» (3 h); `F3-T3` Recordatorio por WhatsApp: pantalla (Botón Recordar y editor de plantilla) (1.5 h).
- **Día 15:** `F3-T3` Recordatorio por WhatsApp: pantalla (Botón Recordar y editor de plantilla) (2.5 h); `F3-T4` Recordatorio por WhatsApp: estados vacíos, carga y errores con mensajes en español (1 h); `F3-T5` Recordatorio por WhatsApp: verificación manual de HU-04 en un teléfono y CHANGELOG (1 h); `F3-T6` Reporte de antigüedad: datos (consulta sobre movimientos) con migración y consultas (1.5 h).
- **Día 16:** `F3-T6` Reporte de antigüedad: datos (consulta sobre movimientos) con migración y consultas (2 h); `F3-T7` Reporte de antigüedad: reglas en src/lib/ con pruebas, incluido el caso «Los abonos cancelan primero el fiado más antiguo» (4 h).
- **Día 17:** `F3-T7` Reporte de antigüedad: reglas en src/lib/ con pruebas, incluido el caso «Los abonos cancelan primero el fiado más antiguo» (0.5 h); `F3-T8` Reporte de antigüedad: pantalla (Reporte con totales por tramo) (5.5 h).
- **Día 18:** `F3-T8` Reporte de antigüedad: pantalla (Reporte con totales por tramo) (1 h); `F3-T9` Reporte de antigüedad: estados vacíos, carga y errores con mensajes en español (2 h); `F3-T10` Reporte de antigüedad: verificación manual de HU-05 en un teléfono y CHANGELOG (2 h).

### Fase 4 — Piloto y lanzamiento
- **Primeros 3 días:** datos de ejemplo, respaldo y APK.
- **Dos semanas de piloto:** instalar, acompañar una vez por semana y anotar problemas.
- **Últimos días:** corregir, preparar capturas y publicar.

## Rutina diaria
1. Relee la tarea del día en [BACKLOG.md](BACKLOG.md) y su historia en [PROPUESTA.md](PROPUESTA.md).
2. Escribe primero la prueba de la lógica, después el código.
3. Prueba en el teléfono antes del commit.
4. Cierra con un commit, el issue marcado y una línea en el CHANGELOG.

## Qué hacer si te trabas
- Más de 2 horas sin avanzar: reduce al caso mínimo y anota lo que quedó fuera como issue `mejora`.
- Duda de alcance: [PROPUESTA.md](PROPUESTA.md); si no está, no entra en la 1.0.
- Duda de reglas de la versión base: [SPEC.md](SPEC.md).
