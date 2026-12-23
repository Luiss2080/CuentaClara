# Modelo de datos — CuentaClara

Base SQLite local (expo-sqlite). La parte 1 describe **las tablas que ya existen en el código**; la parte 2, los **cambios propuestos** para la propuesta.

## Convenciones
- Claves `id INTEGER PRIMARY KEY AUTOINCREMENT`; referencias `<entidad>_id`.
- Fechas como texto ISO 8601. Importes como `REAL`, redondeados a 2 decimales al calcular.
- Las migraciones van en `src/db/schema.ts`: se agrega una al final y **nunca se edita una publicada**.
- Activar `PRAGMA foreign_keys = ON` y usar transacciones cuando se escriben varias tablas.
- Consultas siempre con parámetros, sin concatenar texto del usuario.

## 1. Tablas actuales

### `clientes`

| Campo | Tipo | Descripción |
|---|---|---|
| id | INTEGER | Clave primaria |
| nombre | TEXT | Texto |
| telefono | TEXT | Teléfono con código de país para WhatsApp |
| limite | REAL | Número |
| activo | INTEGER | Número |

### `movimientos`

| Campo | Tipo | Descripción |
|---|---|---|
| id | INTEGER | Clave primaria |
| cliente_id | INTEGER | Referencia a la tabla relacionada |
| tipo | TEXT | Texto |
| monto | REAL | Importe en Bs, mayor o igual a 0 |
| nota | TEXT | Texto |
| fecha | TEXT | Fecha en formato ISO 8601 |
| anulado | INTEGER | Número |

### `ajustes`

| Campo | Tipo | Descripción |
|---|---|---|
| id | INTEGER | Clave primaria |
| clave | TEXT | Texto |
| valor | TEXT | Texto |

## 2. Cambios propuestos

El SQL es una guía. Antes de aplicarlo, compáralo con las tablas actuales: si un concepto ya existe con otro nombre, reutilízalo en lugar de duplicarlo, y define las referencias y valores por defecto.

### HU-01 Cuenta por cliente

La tabla `movimientos` ya tiene los campos necesarios (cliente_id, tipo, monto, fecha, nota).

Regla a respetar: Un abono mayor a la deuda se rechaza.

### HU-02 Límite de crédito

La tabla `clientes` ya tiene los campos necesarios (limite).

Regla a respetar: Sin límite definido no se avisa.

### HU-03 Confirmación de la deuda por el cliente

Columnas nuevas en `movimientos`:

```sql
ALTER TABLE movimientos ADD COLUMN token TEXT;
ALTER TABLE movimientos ADD COLUMN confirmado_en TEXT;
```

- `token`: identificador aleatorio largo para enlaces.
- `confirmado_en`: fecha en formato iso 8601.

Regla a respetar: Sin confirmar el fiado sigue contando, marcado como pendiente.

### HU-04 Recordatorio por WhatsApp

Tabla nueva `plantillas`:

```sql
CREATE TABLE plantillas (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  texto TEXT
);
```

- `texto`: texto.

Regla a respetar: Sin teléfono el botón explica qué falta.

### HU-05 Reporte de antigüedad

No agrega tablas: se resuelve con una consulta sobre movimientos.

## 3. Integridad y validaciones
- RP-01: Un abono mayor a la deuda se rechaza. Validar en `src/lib/` y, si se puede, también con una restricción o transacción en la base.
- RP-02: Sin límite definido no se avisa. Validar en `src/lib/` y, si se puede, también con una restricción o transacción en la base.
- RP-03: Sin confirmar el fiado sigue contando, marcado como pendiente. Validar en `src/lib/` y, si se puede, también con una restricción o transacción en la base.
- RP-04: Sin teléfono el botón explica qué falta. Validar en `src/lib/` y, si se puede, también con una restricción o transacción en la base.
- RP-05: Los abonos cancelan primero el fiado más antiguo. Validar en `src/lib/` y, si se puede, también con una restricción o transacción en la base.

## 4. Índices recomendados
- Un índice por cada columna `_id` usada en listados.
- Un índice por las fechas que se filtran.

## 5. Respaldo y privacidad
- Exportar todas las tablas a un archivo con fecha y permitir restaurarlo en una instalación limpia.
- No guardar datos que ninguna pantalla use.
- Borrar un registro borra también sus fotos y archivos.
