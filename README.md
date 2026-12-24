<div align="center">

<img src="docs/assets/logo.svg" alt="CuentaClara" width="96" height="96"/>

# CuentaClara

**Fiado con límite por cliente, confirmación de cada deuda y recordatorio por WhatsApp.**

<p>
<img src="https://img.shields.io/badge/Expo-000020?style=for-the-badge&logo=expo" alt="Expo"/>
<img src="https://img.shields.io/badge/React_Native-20232A?style=for-the-badge&logo=react" alt="React_Native"/>
<img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript" alt="TypeScript"/>
<img src="https://img.shields.io/badge/SQLite-003B57?style=for-the-badge&logo=sqlite" alt="SQLite"/>
<img src="https://img.shields.io/badge/Licencia-MIT-green?style=for-the-badge" alt="Licencia-MIT"/>
</p>

[Propuesta](#propuesta) · [Características](#características) · [Stack](#stack) · [Estructura](#estructura) · [Configuración](#configuración) · [Pruebas](#pruebas) · [Contribuir](#contribuir) · [Licencia](#licencia)

</div>

---

## Propuesta

Fiado con límite por cliente, confirmación de cada deuda y recordatorio por WhatsApp.

**Para:** Tiendas de barrio y distribuidoras pequeñas · **Estado:** app completa, funciona sin internet (probada en Expo web; falta el piloto en teléfonos)

## Características

- **Clientes** con teléfono, dirección, nota y **límite de crédito**; buscador, filtros (con deuda, +30 días, sobre el límite, al día, archivados) y orden por deuda o antigüedad.
- **Anotar fiado** con el catálogo (productos con imagen por categoría), monto libre y nota; avisa antes de pasar el límite.
- **Abonos** con forma de pago; no deja cobrar más de lo que debe y paga primero lo más viejo.
- **Confirmación de cada deuda** sin servidor: el cliente firma en el teléfono o responde «OK» al mensaje con el código del fiado.
- **Recordatorio por WhatsApp** con plantillas editables (variables `{cliente}`, `{saldo}`, `{dias}`…), y pantalla **Para cobrar** ordenada por la deuda más vieja.
- **Reporte de antigüedad** (0-30, 31-60 y más de 60 días), resumen del mes, PDF y planilla CSV; comprobante PDF de cada movimiento.
- **Anulación** con motivo (queda en el historial), **ayudantes** con permisos limitados y **respaldo** en un archivo.
- Cuentas locales con contraseña cifrada, **una base por tienda** y datos de demostración (ver [credenciales](docs/CREDENCIALES.md)).
- **Avisos** de deudas viejas, clientes cerca del límite y fiados sin confirmar, con aviso diario local en el teléfono.
- **Estadísticas** con gráficos (fiado contra cobrado por mes, antigüedad y clientes que más deben) e **historial** con filtros y calendario.
- **Favoritos**, perfil con avatar, preferencias, ayuda con buscador, reclamos y sugerencias, bienvenida en 3 pasos y opción para vaciar la libreta.
- **Tema claro, oscuro o el del sistema** y **tamaño de letra** ajustable (Normal, Grande, Muy grande) en Preferencias.
- **Historial** por páginas de 60 con totales calculados sobre todo el rango y CSV completo; límite de intentos al iniciar sesión.
- Diseño adaptable a **celular y tablet** (listas en 2 o 3 columnas, formularios en 2 columnas) y animaciones que respetan «Reducir animaciones».

## Capturas

| Inicio | Clientes | Avisos | Estadísticas |
|---|---|---|---|
| <img src="docs/capturas/03-inicio.png" width="200"/> | <img src="docs/capturas/04-clientes.png" width="200"/> | <img src="docs/capturas/34-avisos.png" width="200"/> | <img src="docs/capturas/35-estadisticas.png" width="200"/> |

| Tablet: inicio | Tablet: clientes |
|---|---|
| <img src="docs/capturas/41-tablet-inicio.png" width="300"/> | <img src="docs/capturas/42-tablet-clientes.png" width="300"/> |

| Tema oscuro | Ficha en oscuro | Letra muy grande | Tablet en oscuro |
|---|---|---|---|
| <img src="docs/capturas/45-oscuro-inicio.png" width="200"/> | <img src="docs/capturas/46-oscuro-ficha.png" width="200"/> | <img src="docs/capturas/44-letra-muy-grande.png" width="200"/> | <img src="docs/capturas/49-tablet-oscuro.png" width="200"/> |

Todas en [docs/capturas](docs/capturas). Auditoría y cumplimiento de los documentos: [docs/AUDITORIA.md](docs/AUDITORIA.md). Guía para la tienda: [docs/GUIA-DE-USO.md](docs/GUIA-DE-USO.md).

## Stack

| Capa | Tecnología |
|---|---|
| App | React Native + Expo (TypeScript) |
| Navegación | Expo Router |
| Datos | SQLite local (expo-sqlite) |
| Interfaz | NativeWind (Tailwind), Nunito, expo-linear-gradient, react-native-svg, imágenes generadas con Codex |
| Avisos | expo-notifications (aviso diario local) |
| Documentos | expo-print (PDF), expo-sharing, expo-document-picker |
| Pruebas | Jest (reglas de la cuenta y consultas sobre SQLite en memoria) |

## Roadmap

1. Completar la base (4 días)
2. Núcleo de la propuesta (9 días)
3. Diferenciador (5 días)
4. Piloto y lanzamiento (12 días)

[Propuesta](docs/PROPUESTA.md) · [Especificación base](docs/SPEC.md) · [Plan](docs/PLAN.md) · [Planning](docs/PLANNING.md) · [Roadmap](docs/ROADMAP.md) · [Backlog](docs/BACKLOG.md) · [Estado del código](docs/ESTADO.md)

## Estructura

```
CuentaClara/
├── app/        # Pantallas y rutas
├── src/        # Base de datos, componentes y lógica
├── docs/       # Propuesta, planes y estado
└── .github/    # CI y plantillas
```

## Configuración

Requisitos: Node.js 20+ y Expo Go o un emulador.

```bash
git clone https://github.com/Luiss2080/CuentaClara.git
cd CuentaClara
npm install
npx expo start     # Expo Go en Android/iOS
npm run web        # vista de prueba en http://localhost:8089
```

Usuarios de prueba: `rosa`, `jhonny` y `carla` (contraseña `tienda123`). Detalle en [docs/CREDENCIALES.md](docs/CREDENCIALES.md).

## Pruebas

```bash
npm test
npx tsc --noEmit
npx expo lint
```

## Contribuir

Lee la [guía de contribución](CONTRIBUTING.md) y el [código de conducta](CODE_OF_CONDUCT.md). Seguridad: [SECURITY.md](SECURITY.md). Ayuda: [SUPPORT.md](SUPPORT.md).

## Licencia

Licencia MIT. Ver [LICENSE](LICENSE).

---

<div align="center">

Hecho por [Luiss2080](https://github.com/Luiss2080)

</div>
