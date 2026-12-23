# Pantallas — CuentaClara

## Mapa de navegación
```
app/index.tsx  (Lista principal)
├── app/nuevo.tsx  (Alta)
├── app/detalle/[id].tsx  (Detalle)
├── app/cuenta-cliente.tsx  (HU-01, propuesta)
├── app/limite-credito.tsx  (HU-02, propuesta)
├── app/confirmacion-deuda-cliente.tsx  (HU-03, propuesta)
├── app/recordatorio-whatsapp.tsx  (HU-04, propuesta)
└── app/reporte-antiguedad.tsx  (HU-05, propuesta)
```
Las rutas marcadas como propuesta son sugeridas; algunas pueden quedar como sección del detalle.

## Elementos comunes
- Encabezado con título y botón volver.
- Botón principal abajo, visible con el teclado cerrado.
- Estado **cargando**, estado **vacío** con la acción para empezar y estado **error** con «Reintentar».
- Confirmación antes de borrar o anular.

## Pantallas ya programadas

### Lista principal — `app/index.tsx`
- **Objetivo:** Ver registros y abrir uno.
- **Estado vacío:** «Todavía no hay registros».
- **Pendiente:** editar, borrar y buscar.

### Alta — `app/nuevo.tsx`
- **Objetivo:** Cargar un registro nuevo con validación.
- **Estado vacío:** «Todavía no hay registros».
- **Pendiente:** editar, borrar y buscar.

### Detalle — `app/detalle/[id].tsx`
- **Objetivo:** Ver el registro, sus movimientos y el total.
- **Estado vacío:** «Todavía no hay registros».
- **Pendiente:** editar, borrar y buscar.

## Pantallas de la propuesta

### HU-01 Cuenta por cliente — `app/cuenta-cliente.tsx`

**Qué muestra:** Ficha del cliente con historial y saldo.

**Objetivo:** saber cuánto debe cada uno.

```
┌──────────────────────────────┐
│ ← Cuenta por cliente         │
├──────────────────────────────┤
│ Resumen o búsqueda           │
│ Lista / formulario           │
│ Avisos de validación         │
├──────────────────────────────┤
│      [ Acción principal ]    │
└──────────────────────────────┘
```

**Flujo:** registro un fiado o un abono → el saldo se actualiza y queda en el historial con fecha.

| Estado | Qué se ve |
|---|---|
| Cargando | Indicador sin bloquear el botón volver |
| Vacío | Explicación corta y botón para empezar |
| Éxito | «Guardado correctamente.» |
| Error | «No se pudo guardar. Intenta de nuevo.» |
| Regla incumplida | «Un abono mayor a la deuda se rechaza.» |

### HU-02 Límite de crédito — `app/limite-credito.tsx`

**Qué muestra:** Campo de límite y barra de uso.

**Objetivo:** no fiar más de lo prudente.

```
┌──────────────────────────────┐
│ ← Límite de crédito          │
├──────────────────────────────┤
│ Resumen o búsqueda           │
│ Lista / formulario           │
│ Avisos de validación         │
├──────────────────────────────┤
│      [ Acción principal ]    │
└──────────────────────────────┘
```

**Flujo:** cargo un fiado que supera el límite → la app avisa y pide confirmación.

| Estado | Qué se ve |
|---|---|
| Cargando | Indicador sin bloquear el botón volver |
| Vacío | Explicación corta y botón para empezar |
| Éxito | «Guardado correctamente.» |
| Error | «No se pudo guardar. Intenta de nuevo.» |
| Regla incumplida | «Sin límite definido no se avisa.» |

### HU-03 Confirmación de la deuda por el cliente — `app/confirmacion-deuda-cliente.tsx`

**Qué muestra:** Enlace por WhatsApp y marca Confirmado.

**Objetivo:** evitar discusiones sobre lo fiado.

```
┌──────────────────────────────┐
│ ← Confirmación de la deuda p │
├──────────────────────────────┤
│ Resumen o búsqueda           │
│ Lista / formulario           │
│ Avisos de validación         │
├──────────────────────────────┤
│      [ Acción principal ]    │
└──────────────────────────────┘
```

**Flujo:** el cliente abre el enlace y confirma → el fiado queda confirmado con fecha.

| Estado | Qué se ve |
|---|---|
| Cargando | Indicador sin bloquear el botón volver |
| Vacío | Explicación corta y botón para empezar |
| Éxito | «Guardado correctamente.» |
| Error | «No se pudo guardar. Intenta de nuevo.» |
| Regla incumplida | «Sin confirmar el fiado sigue contando, marcado como pendiente.» |
| Sin conexión | «Sin conexión. Se enviará cuando vuelva internet.» |

### HU-04 Recordatorio por WhatsApp — `app/recordatorio-whatsapp.tsx`

**Qué muestra:** Botón Recordar y editor de plantilla.

**Objetivo:** cobrar sin escribir cada mensaje.

```
┌──────────────────────────────┐
│ ← Recordatorio por WhatsApp  │
├──────────────────────────────┤
│ Resumen o búsqueda           │
│ Lista / formulario           │
│ Avisos de validación         │
├──────────────────────────────┤
│      [ Acción principal ]    │
└──────────────────────────────┘
```

**Flujo:** toco Recordar en un cliente con deuda → se abre WhatsApp con nombre y monto.

| Estado | Qué se ve |
|---|---|
| Cargando | Indicador sin bloquear el botón volver |
| Vacío | Explicación corta y botón para empezar |
| Éxito | «Guardado correctamente.» |
| Error | «No se pudo guardar. Intenta de nuevo.» |
| Regla incumplida | «Sin teléfono el botón explica qué falta.» |

### HU-05 Reporte de antigüedad — `app/reporte-antiguedad.tsx`

**Qué muestra:** Reporte con totales por tramo.

**Objetivo:** priorizar las deudas viejas.

```
┌──────────────────────────────┐
│ ← Reporte de antigüedad      │
├──────────────────────────────┤
│ Resumen o búsqueda           │
│ Lista / formulario           │
│ Avisos de validación         │
├──────────────────────────────┤
│      [ Acción principal ]    │
└──────────────────────────────┘
```

**Flujo:** abro el reporte → las deudas se agrupan en 0-30, 31-60 y más de 60 días.

| Estado | Qué se ve |
|---|---|
| Cargando | Indicador sin bloquear el botón volver |
| Vacío | Explicación corta y botón para empezar |
| Éxito | «Guardado correctamente.» |
| Error | «No se pudo guardar. Intenta de nuevo.» |
| Regla incumplida | «Los abonos cancelan primero el fiado más antiguo.» |

