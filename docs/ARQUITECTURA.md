# Arquitectura de CuentaClara

## Principios
- **Sin conexión primero:** los datos viven en SQLite en el teléfono.
- **Simple de evolucionar:** pantallas, datos y reglas separados.
- **Servidor solo si hace falta:** Confirmación de la deuda por el cliente.

## Capas
| Carpeta | Responsabilidad |
|---|---|
| `app/` | Rutas y pantallas (Expo Router) |
| `src/db/` | Esquema, migraciones y consultas |
| `src/components/` | Componentes de interfaz |
| `src/lib/` | Reglas, validaciones y formato, con pruebas |
| `src/config.ts` | Formularios y consultas propios de la app |
| `src/theme.ts` | Colores y nombre |
| `src/ui/` | Diseño adaptable (`diseno.ts`), preferencias, avisos locales, imágenes y tokens |
| `tailwind.config.js` + `global.css` | NativeWind: los mismos tokens como clases (`bg-marca`, `rounded-tarjeta`, `shadow-tarjeta`…) |

## Flujo de datos
Pantalla → validación (`src/lib/`) → consultas (`src/db/consultas.ts` y `src/db/cuentas.ts`) → SQLite → la pantalla vuelve a leer.

## Migraciones
El esquema se versiona con `PRAGMA user_version`. Cada migración se aplica una vez y en orden; no se editan las publicadas.
Las migraciones de una misma base van en cola (nunca en paralelo), releen la versión dentro de la transacción y toleran
columnas o tablas ya creadas, así que abrir la app dos veces a la vez no rompe la base.

## Modelo de datos
Ver [DATOS.md](DATOS.md).

## Estilos
Todo con `className` (NativeWind). `style` queda solo para imágenes en web, valores animados, medidas calculadas y
componentes de terceros. No quedan `StyleSheet.create`.

## Seguridad
Consultas con parámetros, sin secretos dentro de la app y permisos pedidos solo al usarlos.

## Distribución
APK con `npm run build:apk` (EAS Build local) o Expo Go durante el desarrollo.
