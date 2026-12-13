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

## Flujo de datos
Pantalla → validación (`src/lib/`) → repositorio (`src/db/repositorio.ts`) → SQLite → la pantalla vuelve a leer.

## Migraciones
El esquema se versiona con `PRAGMA user_version`. Cada migración se aplica una vez y en orden; no se editan las publicadas.

## Modelo de datos
Ver [DATOS.md](DATOS.md).

## Seguridad
Consultas con parámetros, sin secretos dentro de la app y permisos pedidos solo al usarlos.

## Distribución
APK con `npm run build:apk` (EAS Build local) o Expo Go durante el desarrollo.
