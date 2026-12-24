# Backlog de issues — CuentaClara

> Lista para pasar a GitHub Issues. Se crea de una vez con [crear-issues.sh](crear-issues.sh).

## 1. Milestones

| Milestone | Días | Tareas | Horas |
|---|---|---|---|
| Fase 1 — Completar la base | 4 | 7 | 24 |
| Fase 2 — Núcleo de la propuesta | 9 | 16 | 53 |
| Fase 3 — Diferenciador | 5 | 10 | 30 |
| Fase 4 — Piloto y lanzamiento | 12 | 8 | 72 |

Total: **41 tareas**, ~179 horas.

## 2. Etiquetas

| Etiqueta | Uso |
|---|---|
| ui | Pantallas y componentes |
| datos | Tablas, consultas y migraciones |
| lógica | Reglas y cálculos |
| pruebas | Pruebas automáticas y manuales |
| integración | Servidor, cámara, PDF, compartir |
| tarea | Otras tareas |
| bug | Errores |
| mejora | Ideas para 1.1 |

## 3. Issues

### Fase 1 — Completar la base

| ID | Título | Historia | Etiqueta | Prioridad | Horas |
|---|---|---|---|---|---|
| `F1-T1` | Instalar dependencias (npm install) y abrir la app en Expo Go | — | tarea | Alta | 1 |
| `F1-T2` | Probar alta, lista y detalle en modo avión y anotar fallas | — | pruebas | Alta | 2 |
| `F1-T3` | Revisar que la base se cree y migre sola en una instalación limpia | — | datos | Alta | 3 |
| `F1-T4` | Editar registros reutilizando el formulario, con validación | — | ui | Alta | 7 |
| `F1-T5` | Borrar registros con confirmación y borrado de sus datos relacionados | — | datos | Alta | 5 |
| `F1-T6` | Pruebas de las funciones de edición y borrado | — | pruebas | Media | 4 |
| `F1-T7` | Actualizar ESTADO.md y CHANGELOG | — | tarea | Baja | 2 |

### Fase 2 — Núcleo de la propuesta

| ID | Título | Historia | Etiqueta | Prioridad | Horas |
|---|---|---|---|---|---|
| `F2-T1` | Cuenta por cliente: datos (movimientos(cliente_id, tipo, monto, fecha, nota)) con migración y consultas | HU-01 | datos | Alta | 2.5 |
| `F2-T2` | Cuenta por cliente: reglas en src/lib/ con pruebas, incluido el caso «Un abono mayor a la deuda se rechaza» | HU-01 | lógica | Alta | 3 |
| `F2-T3` | Cuenta por cliente: pantalla (Ficha del cliente con historial y saldo) | HU-01 | ui | Alta | 4 |
| `F2-T4` | Cuenta por cliente: estados vacíos, carga y errores con mensajes en español | HU-01 | ui | Media | 1 |
| `F2-T5` | Cuenta por cliente: verificación manual de HU-01 en un teléfono y CHANGELOG | HU-01 | pruebas | Media | 1 |
| `F2-T6` | Límite de crédito: datos (clientes(limite)) con migración y consultas | HU-02 | datos | Alta | 2.5 |
| `F2-T7` | Límite de crédito: reglas en src/lib/ con pruebas, incluido el caso «Sin límite definido no se avisa» | HU-02 | lógica | Alta | 3 |
| `F2-T8` | Límite de crédito: pantalla (Campo de límite y barra de uso) | HU-02 | ui | Alta | 4 |
| `F2-T9` | Límite de crédito: estados vacíos, carga y errores con mensajes en español | HU-02 | ui | Media | 1 |
| `F2-T10` | Límite de crédito: verificación manual de HU-02 en un teléfono y CHANGELOG | HU-02 | pruebas | Media | 1 |
| `F2-T11` | Confirmación de la deuda por el cliente: datos (movimientos(token, confirmado_en)) con migración y consultas | HU-03 | datos | Alta | 6 |
| `F2-T12` | Confirmación de la deuda por el cliente: reglas en src/lib/ con pruebas, incluido el caso «Sin confirmar el fiado sigue contando, marcado como pendiente» | HU-03 | lógica | Alta | 7.5 |
| `F2-T13` | Confirmación de la deuda por el cliente: pantalla (Enlace por WhatsApp y marca Confirmado) | HU-03 | ui | Alta | 7.5 |
| `F2-T14` | Confirmación de la deuda por el cliente: servidor (endpoint, permisos, enlace seguro y reintentos sin conexión) | HU-03 | integración | Alta | 4.5 |
| `F2-T15` | Confirmación de la deuda por el cliente: estados vacíos, carga y errores con mensajes en español | HU-03 | ui | Media | 3 |
| `F2-T16` | Confirmación de la deuda por el cliente: verificación manual de HU-03 en un teléfono y CHANGELOG | HU-03 | pruebas | Media | 1.5 |

### Fase 3 — Diferenciador

| ID | Título | Historia | Etiqueta | Prioridad | Horas |
|---|---|---|---|---|---|
| `F3-T1` | Recordatorio por WhatsApp: datos (plantillas(texto)) con migración y consultas | HU-04 | datos | Alta | 2.5 |
| `F3-T2` | Recordatorio por WhatsApp: reglas en src/lib/ con pruebas, incluido el caso «Sin teléfono el botón explica qué falta» | HU-04 | lógica | Alta | 3 |
| `F3-T3` | Recordatorio por WhatsApp: pantalla (Botón Recordar y editor de plantilla) | HU-04 | ui | Alta | 4 |
| `F3-T4` | Recordatorio por WhatsApp: estados vacíos, carga y errores con mensajes en español | HU-04 | ui | Media | 1 |
| `F3-T5` | Recordatorio por WhatsApp: verificación manual de HU-04 en un teléfono y CHANGELOG | HU-04 | pruebas | Media | 1 |
| `F3-T6` | Reporte de antigüedad: datos (consulta sobre movimientos) con migración y consultas | HU-05 | datos | Alta | 3.5 |
| `F3-T7` | Reporte de antigüedad: reglas en src/lib/ con pruebas, incluido el caso «Los abonos cancelan primero el fiado más antiguo» | HU-05 | lógica | Alta | 4.5 |
| `F3-T8` | Reporte de antigüedad: pantalla (Reporte con totales por tramo) | HU-05 | ui | Alta | 6.5 |
| `F3-T9` | Reporte de antigüedad: estados vacíos, carga y errores con mensajes en español | HU-05 | ui | Media | 2 |
| `F3-T10` | Reporte de antigüedad: verificación manual de HU-05 en un teléfono y CHANGELOG | HU-05 | pruebas | Media | 2 |

### Fase 4 — Piloto y lanzamiento

| ID | Título | Historia | Etiqueta | Prioridad | Horas |
|---|---|---|---|---|---|
| `F4-T1` | Preparar datos de ejemplo y guía de uso de una página | — | tarea | Media | 4 |
| `F4-T2` | Respaldo y restauración de la base antes de entregar la app a un cliente | — | datos | Alta | 8 |
| `F4-T3` | Generar el APK (configurar EAS o compilación local) | — | tarea | Alta | 6 |
| `F4-T4` | Instalar en 1 a 3 clientes piloto y explicar el uso | — | tarea | Alta | 8 |
| `F4-T5` | Seguimiento semanal durante dos semanas y registro de problemas | — | pruebas | Alta | 20 |
| `F4-T6` | Corregir los errores del piloto | — | tarea | Alta | 18 |
| `F4-T7` | Íconos, nombre, textos y capturas para el README | — | ui | Media | 5 |
| `F4-T8` | Publicar el release v1.0.0 y anotar precio acordado | — | tarea | Alta | 3 |

## 4. Estado (23/12/2026)

- **Hechas:** F1-T3 a F1-T7, F2-T1 a F2-T4, F2-T6 a F2-T9, F2-T11 a F2-T13, F2-T15, F3-T1 a F3-T4, F3-T6 a F3-T9, F4-T1, F4-T2 y F4-T7.
- **Pendientes en un teléfono:** F1-T1, F1-T2, F2-T5, F2-T10, F2-T16, F3-T5, F3-T10 (todo verificado en la vista web).
- **Pendientes por decisión:** F2-T14 (servidor del enlace de confirmación), F4-T3 (APK), F4-T4 a F4-T6 y F4-T8 (piloto y release).
- **Tercera vuelta (auditoría):** tema oscuro, tamaño de letra, historial por páginas con totales en SQL, límite de
  intentos, revisión de `app.json` y arreglo del `onInit` del `SQLiteProvider`. Detalle en [AUDITORIA.md](AUDITORIA.md).
- **Agregadas (mejora):** avisos con aviso diario local, estadísticas, historial con filtros, favoritos, ayuda, reclamos,
  preferencias, perfil con avatar, bienvenida, vaciar la libreta, listas de a 60 y diseño para tablet.

## 5. Trazabilidad

| Historia | Función | Tareas |
|---|---|---|
| HU-01 | Cuenta por cliente | F2-T1, F2-T2, F2-T3, F2-T4, F2-T5 |
| HU-02 | Límite de crédito | F2-T6, F2-T7, F2-T8, F2-T9, F2-T10 |
| HU-03 | Confirmación de la deuda por el cliente | F2-T11, F2-T12, F2-T13, F2-T14, F2-T15, F2-T16 |
| HU-04 | Recordatorio por WhatsApp | F3-T1, F3-T2, F3-T3, F3-T4, F3-T5 |
| HU-05 | Reporte de antigüedad | F3-T6, F3-T7, F3-T8, F3-T9, F3-T10 |
