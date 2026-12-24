# Changelog

Todos los cambios notables de este proyecto se documentan aquí. El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y el versionado sigue [SemVer](https://semver.org/lang/es/).

## [Sin publicar]

### Agregado
- Tema claro, oscuro o el del sistema (variables de color en `global.css`, variantes `dark:` y paleta en `tailwind.config.js`) y tamaño de letra ajustable, en Preferencias → Apariencia.
- Historial por páginas de 60 con «Ver más», totales en SQL sobre todo el filtro, orden en la consulta, CSV completo y estado de error.
- Límite de intentos al iniciar sesión (30 segundos tras 5 fallos).
- Auditoría con tabla de cumplimiento de cada documento ([docs/AUDITORIA.md](docs/AUDITORIA.md)).

### Corregido
- Al guardar el perfil la app volvía sola al Inicio: `SQLiteProvider` recibía un `onInit` nuevo en cada render.
- Los totales del historial salían solo de los primeros 300 movimientos.
- `app.json`: tema automático, tablet en iOS, descripción y color de los avisos.

- Avisos, estadísticas con gráficos, historial con filtros y calendario, clientes favoritos, ayuda con buscador, reclamos, preferencias, perfil con avatar, bienvenida en 3 pasos y «Acerca de».
- Aviso diario local con lo pendiente, «Vaciar la libreta», lista de clientes por tandas y guía de uso de una página.
- Estilos con NativeWind (Tailwind) y tokens propios; diseño adaptable a celular y tablet.
- Animaciones: contador del saldo, toasts con «Deshacer», hojas con resorte, filas deslizables y brillo de carga, respetando «Reducir animaciones».
- App completa de fiados: clientes con límite, anotar fiado con catálogo, abonos que pagan primero lo más viejo, confirmación con firma o mensaje, recordatorios por WhatsApp con plantillas, reporte de antigüedad con PDF y CSV, comprobantes, anulación con motivo, ayudantes, respaldo y ajustes.
- Cuentas locales con roles (dueño y ayudante), una base por tienda y datos de demostración.
- Interfaz celeste con Nunito, degradados, imágenes generadas con Codex e íconos de redes en el login.
- Pruebas de las reglas de la cuenta, documentos, respaldo y consultas.
- Estructura inicial del repositorio: licencia MIT, guía de contribución, código de conducta, política de seguridad, soporte, plantillas de issues y pull requests, CI y logo.
- README con el alcance, el modelo de datos y la hoja de ruta de la app.
