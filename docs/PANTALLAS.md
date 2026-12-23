# Pantallas — CuentaClara

## Mapa de navegación (rutas reales)
```
app/bienvenida.tsx → app/login.tsx → app/registro.tsx
Barra inferior: Inicio (app/index.tsx) · Clientes (app/clientes.tsx) · Fiar (app/fiado.tsx) · Cobrar (app/cobrar.tsx) · Cuenta (app/ajustes.tsx)
app/index.tsx
├── app/avisos.tsx          (campana)
├── app/historial.tsx       (filtros y calendario)
├── app/estadisticas.tsx    (dueño)
└── app/cliente/[id].tsx    (ficha: HU-01..HU-05)
    ├── app/cliente.tsx     (alta y edición, límite HU-02)
    ├── app/abono.tsx
    └── app/movimiento/[id].tsx → app/confirmar/[id].tsx (HU-03)
app/ajustes.tsx (Cuenta)
├── app/preferencias.tsx · app/ayuda.tsx · app/reclamos.tsx · app/acerca.tsx
└── dueño: app/reportes.tsx (HU-05) · app/productos.tsx · app/plantillas.tsx (HU-04) · app/usuarios.tsx · app/respaldo.tsx
```
Las rutas de la propuesta (`nuevo`, `detalle/[id]`, `cuenta-cliente`, etc.) quedaron dentro de estas pantallas; las
secciones de abajo se conservan como diseño original. En tablet (≥ 768 px) todo se centra con ancho máximo, las listas
van en 2 o 3 columnas y los formularios en 2 columnas.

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

