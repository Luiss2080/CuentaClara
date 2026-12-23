# Estado del código

## Ya funciona (Expo SDK 58, React Native, SQLite local)

| Pantalla | Ruta | Qué hace |
|---|---|---|
| Login | `app/login.tsx` | Entrar, recordarme, acceso rápido de prueba (solo en desarrollo), «Síguenos en redes» |
| Crear tienda | `app/registro.tsx` | Crea la tienda y su dueño, con base propia |
| Inicio | `app/index.tsx` | Te deben en total, accesos rápidos, hoy en la tienda, gráfico de 7 días, para cobrar, últimos movimientos |
| Clientes | `app/clientes.tsx` | Buscador, filtros con contador, orden, barra de uso del límite |
| Alta y edición | `app/cliente.tsx` | Datos y límite (solo el dueño), archivar, borrar |
| Ficha | `app/cliente/[id].tsx` | Saldo, límite, fiar, abonar, recordar, llamar, antigüedad, historial |
| Anotar fiado | `app/fiado.tsx` | Catálogo con imágenes, carrito, monto libre, aviso de límite |
| Abono | `app/abono.tsx` | Montos rápidos, forma de pago, regla del saldo, vista previa |
| Movimiento | `app/movimiento/[id].tsx` | Productos, confirmación, comprobante PDF, anulación con motivo |
| Firma | `app/confirmar/[id].tsx` | El cliente firma en el teléfono |
| Para cobrar | `app/cobrar.tsx` | Deuda más vieja primero, recordatorio por WhatsApp |
| Mensajes | `app/plantillas.tsx` | Plantillas con variables y vista previa |
| Reporte | `app/reportes.tsx` | Antigüedad por tramos, mes, PDF y CSV |
| Catálogo | `app/productos.tsx` | Productos por categoría, catálogo sugerido |
| Ayudantes | `app/usuarios.tsx` | Cuentas del mostrador |
| Respaldo | `app/respaldo.tsx` | Guardar y restaurar un archivo |
| Ajustes | `app/ajustes.tsx` | Perfil, contraseña, datos de la tienda, cerrar sesión |

Reglas con pruebas en `src/lib/__tests__` y `src/db/__tests__`.

## Pendiente
- Piloto en teléfonos Android reales (la vista web es solo para probar).
- Confirmación con enlace web (necesita servidor; hoy se confirma con firma o con la respuesta «OK código»).
