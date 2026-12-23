// Cada elemento es una migración. Para cambiar el esquema, agrega uno nuevo al final;
// nunca edites uno ya publicado.
export const MIGRACIONES: string[] = [
  `CREATE TABLE clientes (id INTEGER PRIMARY KEY AUTOINCREMENT, nombre TEXT NOT NULL, telefono TEXT, limite REAL, activo INTEGER NOT NULL DEFAULT 1);
CREATE TABLE movimientos (id INTEGER PRIMARY KEY AUTOINCREMENT, cliente_id INTEGER NOT NULL REFERENCES clientes(id) ON DELETE CASCADE, tipo TEXT NOT NULL, monto REAL NOT NULL, nota TEXT, fecha TEXT NOT NULL, anulado INTEGER NOT NULL DEFAULT 0);
CREATE TABLE ajustes (clave TEXT PRIMARY KEY, valor TEXT NOT NULL);`,
  // v2: ficha del cliente (HU-01), confirmación de la deuda (HU-03), detalle de lo que llevó,
  // catálogo de productos, plantillas de recordatorio (HU-04) e índices de consulta.
  `ALTER TABLE clientes ADD COLUMN direccion TEXT;
ALTER TABLE clientes ADD COLUMN nota TEXT;
ALTER TABLE clientes ADD COLUMN creado_en TEXT;
ALTER TABLE clientes ADD COLUMN recordado_en TEXT;
ALTER TABLE movimientos ADD COLUMN hora TEXT;
ALTER TABLE movimientos ADD COLUMN token TEXT;
ALTER TABLE movimientos ADD COLUMN confirmado_en TEXT;
ALTER TABLE movimientos ADD COLUMN confirmado_por TEXT;
ALTER TABLE movimientos ADD COLUMN firma TEXT;
ALTER TABLE movimientos ADD COLUMN registrado_por TEXT;
ALTER TABLE movimientos ADD COLUMN anulado_motivo TEXT;
CREATE TABLE productos (id INTEGER PRIMARY KEY AUTOINCREMENT, nombre TEXT NOT NULL, categoria TEXT NOT NULL DEFAULT 'otros', precio REAL NOT NULL, activo INTEGER NOT NULL DEFAULT 1);
CREATE TABLE movimiento_items (id INTEGER PRIMARY KEY AUTOINCREMENT, movimiento_id INTEGER NOT NULL REFERENCES movimientos(id) ON DELETE CASCADE, producto_id INTEGER REFERENCES productos(id) ON DELETE SET NULL, descripcion TEXT NOT NULL, cantidad REAL NOT NULL, precio REAL NOT NULL);
CREATE TABLE plantillas (id INTEGER PRIMARY KEY AUTOINCREMENT, clave TEXT NOT NULL UNIQUE, nombre TEXT NOT NULL, texto TEXT NOT NULL);
CREATE INDEX idx_movimientos_cliente ON movimientos (cliente_id, fecha);
CREATE INDEX idx_movimientos_fecha ON movimientos (fecha);
CREATE INDEX idx_items_movimiento ON movimiento_items (movimiento_id);
CREATE INDEX idx_productos_categoria ON productos (categoria);`,
];

/** Tablas de datos de una tienda, en orden de inserción (respaldo y restauración). */
export const TABLAS = ['clientes', 'productos', 'movimientos', 'movimiento_items', 'plantillas', 'ajustes'] as const;

/** Base de cuentas: usuarios con rol y la sesión recordada. */
export const MIGRACIONES_CUENTAS: string[] = [
  `CREATE TABLE usuarios (id INTEGER PRIMARY KEY AUTOINCREMENT, usuario TEXT NOT NULL UNIQUE COLLATE NOCASE, nombre TEXT NOT NULL, rol TEXT NOT NULL, tienda TEXT NOT NULL, sal TEXT NOT NULL, clave_hash TEXT NOT NULL, activo INTEGER NOT NULL DEFAULT 1, creado_en TEXT NOT NULL);
CREATE TABLE sesion (clave TEXT PRIMARY KEY, valor TEXT NOT NULL);`,
];
