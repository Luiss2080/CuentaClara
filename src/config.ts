import type { Config } from './lib/modelo';

// Formularios y consultas propios de esta app.
export const config: Config = {
  uno: "cliente",
  resumen: {"etiqueta":"Deuda actual","dinero":true,"sql":"SELECT (SELECT COALESCE(SUM(CASE tipo WHEN 'fiado' THEN monto ELSE -monto END),0) FROM movimientos WHERE cliente_id = ? AND anulado = 0) AS v"},
  campos: [{"etiqueta":"Nombre","tipo":"texto"},{"etiqueta":"Teléfono","tipo":"texto?"},{"etiqueta":"Límite de crédito (Bs)","tipo":"positivo?"}],
  insertar: [{"sql":"INSERT INTO clientes (nombre, telefono, limite) VALUES (?, ?, ?)","args":[0,1,2]}],
  listar: "SELECT c.id, c.nombre AS titulo, 'Debe Bs ' || (SELECT COALESCE(SUM(CASE tipo WHEN 'fiado' THEN monto ELSE -monto END),0) FROM movimientos WHERE cliente_id = c.id AND anulado = 0) AS detalle FROM clientes c ORDER BY c.nombre",
  secciones: [{"titulo":"Fiados","campos":[{"etiqueta":"Monto (Bs)","tipo":"positivo"},{"etiqueta":"Qué llevó","tipo":"texto?"}],"insertar":{"sql":"INSERT INTO movimientos (cliente_id, tipo, monto, nota, fecha) SELECT id, 'fiado', ?, ?, ? FROM clientes WHERE id = ? AND (limite IS NULL OR (SELECT COALESCE(SUM(CASE tipo WHEN 'fiado' THEN monto ELSE -monto END),0) FROM movimientos WHERE cliente_id = clientes.id AND anulado = 0) + ? <= limite)","args":[0,1,"hoy","id",0]},"listar":"SELECT id, 'Bs ' || monto AS titulo, fecha || COALESCE(' · ' || nota,'') AS detalle FROM movimientos WHERE cliente_id = ? AND tipo = 'fiado' AND anulado = 0 ORDER BY id DESC"},{"titulo":"Abonos","campos":[{"etiqueta":"Monto (Bs)","tipo":"positivo"}],"insertar":{"sql":"INSERT INTO movimientos (cliente_id, tipo, monto, fecha) SELECT id, 'abono', ?, ? FROM clientes WHERE id = ? AND ? <= (SELECT COALESCE(SUM(CASE tipo WHEN 'fiado' THEN monto ELSE -monto END),0) FROM movimientos WHERE cliente_id = clientes.id AND anulado = 0)","args":[0,"hoy","id",0]},"listar":"SELECT id, 'Bs ' || monto AS titulo, fecha || COALESCE(' · ' || nota,'') AS detalle FROM movimientos WHERE cliente_id = ? AND tipo = 'abono' AND anulado = 0 ORDER BY id DESC"}],
};
