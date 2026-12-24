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
| Respaldo | `app/respaldo.tsx` | Guardar y restaurar un archivo; vaciar la libreta con doble confirmación |
| Cuenta | `app/ajustes.tsx` | Perfil con avatar, contraseña, preferencias, ayuda, datos de la tienda, administración, cerrar sesión |
| Bienvenida | `app/bienvenida.tsx` | Tres pasos la primera vez, con «Saltar» |
| Avisos | `app/avisos.tsx` | Deudas viejas, clientes sobre o cerca del límite y fiados sin confirmar; leído/no leído y «Deshacer» |
| Estadísticas | `app/estadisticas.tsx` | Fiado y cobrado por mes, antigüedad en dona, clientes que más deben (solo el dueño) |
| Historial | `app/historial.tsx` | Todos los movimientos con filtros, búsqueda y calendario; de a 60 con «Ver más» y totales de todo el rango |
| Ayuda | `app/ayuda.tsx` | Preguntas frecuentes con buscador |
| Reclamos | `app/reclamos.tsx` | Anotar reclamos y sugerencias y seguir su estado |
| Preferencias | `app/preferencias.tsx` | Tema claro/oscuro/sistema, tamaño de letra, reducir animaciones, ocultar montos, días de deuda vieja y qué avisos ver |
| Acerca de | `app/acerca.tsx` | Versión, términos y privacidad |

Además: clientes favoritos (estrella en la ficha, fila en Inicio y menú al mantener presionado), contador animado del saldo,
toasts con «Deshacer», selector de fecha con calendario, gráficos SVG y diseño adaptable: en tablet (≥ 768 px) el contenido
se centra, las listas de clientes van en 2 o 3 columnas y los formularios en 2 columnas. Estilos con NativeWind
(Tailwind) usando los tokens de `tailwind.config.js`. Aviso diario local con expo-notifications (solo en el teléfono;
sin permiso se explica y queda la campana). Clientes se dibuja de a 60 con «Ver más» (prueba con 1.000 clientes).
Guía para la tienda en [GUIA-DE-USO.md](GUIA-DE-USO.md).

Tema oscuro con variables CSS (`global.css`) y `usePaleta()` para íconos y gráficos; tamaño de letra en `src/ui/escala.ts`.
Límite de intentos al iniciar sesión. Auditoría y cumplimiento de documentos en [AUDITORIA.md](AUDITORIA.md).

Reglas con pruebas en `src/lib/__tests__`, `src/db/__tests__` y `src/ui/__tests__`.

## Pendiente
- Revisar en un teléfono real las sombras de NativeWind y las animaciones (se probó en la vista web).
- Piloto en teléfonos Android reales (la vista web es solo para probar).
- Aviso diario: probar en un teléfono (la vista web no tiene notificaciones).
- APK y release v1.0.0.
- Confirmación con enlace web: necesita un servidor público que guarde el fiado pendiente y reciba la respuesta (ver la
  nota 1 de [AUDITORIA.md](AUDITORIA.md)); hoy se confirma con firma o con la respuesta «OK código».
- `src/db/consultas.ts`, `app/fiado.tsx`, `app/movimiento/[id].tsx` y `app/ajustes.tsx` pasan de las 300 líneas.
