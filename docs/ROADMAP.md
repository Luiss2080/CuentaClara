# Roadmap de CuentaClara

> Fiado con límite por cliente, confirmación de cada deuda y recordatorio por WhatsApp.

La base ya está programada: proyecto Expo, SQLite, lista, alta, detalle y formularios (ver [ESTADO.md](ESTADO.md)). Falta probarla en un teléfono.

## Resumen
- **Objetivo:** Fiado con límite por cliente, confirmación de cada deuda y recordatorio por WhatsApp.
- **Usuario:** Tiendas y distribuidoras pequeñas.
- **Duración estimada:** 30 días (41 tareas, ~179 horas).
- **Servidor:** necesario para Confirmación de la deuda por el cliente.

## Línea de tiempo

| Fase | Nombre | Objetivo | Días | Semana acumulada |
|---|---|---|---|---|
| 1 | Completar la base | Dejar lo ya programado verificado en un teléfono y permitir corregir errores de carga. | 4 | 1 |
| 2 | Núcleo de la propuesta | Construir lo que el cliente usa cada semana. | 9 | 3 |
| 3 | Diferenciador | Construir lo que justifica pagar por la app. | 5 | 4 |
| 4 | Piloto y lanzamiento | Validar con clientes reales y publicar la versión 1.0.0. | 12 | 6 |

## Hitos

### Hito 1 — Completar la base
**Demo:** Corrijo un registro mal cargado y lo veo actualizado al reabrir la app.

### Hito 2 — Núcleo de la propuesta
**Demo:** Cuando registro un fiado o un abono, el saldo se actualiza y queda en el historial con fecha; cuando cargo un fiado que supera el límite, la app avisa y pide confirmación; cuando el cliente abre el enlace y confirma, el fiado queda confirmado con fecha.

### Hito 3 — Diferenciador
**Demo:** Cuando toco Recordar en un cliente con deuda, se abre WhatsApp con nombre y monto; cuando abro el reporte, las deudas se agrupan en 0-30, 31-60 y más de 60 días.

### Hito 4 — Piloto y lanzamiento
**Demo:** Un cliente real la usa en su trabajo sin ayuda.

## Detalle por fase

### Fase 1 — Completar la base
- **Objetivo:** Dejar lo ya programado verificado en un teléfono y permitir corregir errores de carga.
- **Historias:** ninguna.
- **Depende de:** la base programada.
- **Duración:** 4 días, 24 horas.
- **Entregables:**
  - Instalar dependencias (npm install) y abrir la app en Expo Go
  - Probar alta, lista y detalle en modo avión y anotar fallas
  - Revisar que la base se cree y migre sola en una instalación limpia
  - Editar registros reutilizando el formulario, con validación
  - Borrar registros con confirmación y borrado de sus datos relacionados
  - Pruebas de las funciones de edición y borrado
  - Actualizar ESTADO.md y CHANGELOG
- **Criterio de salida:**
  - Creo, edito, borro y consulto en modo avión sin errores.
  - Los datos siguen ahí al reiniciar la app.

### Fase 2 — Núcleo de la propuesta
- **Objetivo:** Construir lo que el cliente usa cada semana.
- **Historias:** HU-01 Cuenta por cliente; HU-02 Límite de crédito; HU-03 Confirmación de la deuda por el cliente.
- **Depende de:** fase 1.
- **Duración:** 9 días, 53 horas.
- **Entregables:**
  - Cuenta por cliente: Ficha del cliente con historial y saldo
  - Límite de crédito: Campo de límite y barra de uso
  - Confirmación de la deuda por el cliente: Enlace por WhatsApp y marca Confirmado
- **Criterio de salida:**
  - HU-01: el saldo se actualiza y queda en el historial con fecha.
  - HU-02: la app avisa y pide confirmación.
  - HU-03: el fiado queda confirmado con fecha.

### Fase 3 — Diferenciador
- **Objetivo:** Construir lo que justifica pagar por la app.
- **Historias:** HU-04 Recordatorio por WhatsApp; HU-05 Reporte de antigüedad.
- **Depende de:** fase 2.
- **Duración:** 5 días, 30 horas.
- **Entregables:**
  - Recordatorio por WhatsApp: Botón Recordar y editor de plantilla
  - Reporte de antigüedad: Reporte con totales por tramo
- **Criterio de salida:**
  - HU-04: se abre WhatsApp con nombre y monto.
  - HU-05: las deudas se agrupan en 0-30, 31-60 y más de 60 días.

### Fase 4 — Piloto y lanzamiento
- **Objetivo:** Validar con clientes reales y publicar la versión 1.0.0.
- **Historias:** ninguna.
- **Depende de:** fase 3.
- **Duración:** 12 días, 72 horas.
- **Entregables:**
  - Preparar datos de ejemplo y guía de uso de una página
  - Respaldo y restauración de la base antes de entregar la app a un cliente
  - Generar el APK (configurar EAS o compilación local)
  - Instalar en 1 a 3 clientes piloto y explicar el uso
  - Seguimiento semanal durante dos semanas y registro de problemas
  - Corregir los errores del piloto
  - Íconos, nombre, textos y capturas para el README
  - Publicar el release v1.0.0 y anotar precio acordado
- **Criterio de salida:**
  - El APK instala y funciona en un teléfono limpio.
  - Al menos un cliente usó la app dos semanas y dijo cuánto pagaría.

## Riesgos y mitigaciones
| Riesgo | Mitigación |
|---|---|
| La función no resuelve un problema real | Entrevistar a 5 clientes antes de la fase 2 |
| El cliente no quiere cargar datos a mano | Medir el tiempo de carga en el piloto y simplificar formularios |
| Se pierden los datos si se daña el teléfono | Respaldo y restauración antes del piloto |
| El servidor agrega costo y mantenimiento | Validar la app sin conexión primero y elegir un plan gratuito para el piloto |
| Un enlace compartido expone datos | Tokens largos, con vencimiento y sin datos de terceros |

## Después de la 1.0
- Versión iOS y publicación en tiendas.
- Sincronización y respaldo en la nube.
- Varios usuarios con permisos.
- Lo que pidan los clientes del piloto y no haya entrado.
