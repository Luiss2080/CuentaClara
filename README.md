<div align="center">
  <img src="docs/assets/logo.svg" width="96" alt="Logo de CuentaClara" />
  <h1>CuentaClara</h1>
  <p><b>Fiado con límite por cliente, confirmación de cada deuda y recordatorio por WhatsApp.</b></p>
  <img src="https://img.shields.io/badge/estado-en%20desarrollo-orange?style=for-the-badge" alt="estado en desarrollo" />
  <img src="https://img.shields.io/badge/Expo-58-000020?style=for-the-badge&logo=expo&logoColor=white" alt="Expo 58" />
  <img src="https://img.shields.io/badge/React%20Native-0.88-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React Native 0.88" />
  <img src="https://img.shields.io/badge/TypeScript-6-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript 6" />
  <img src="https://img.shields.io/badge/NativeWind-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="NativeWind 4" />
  <img src="https://img.shields.io/badge/SQLite-local-003B57?style=for-the-badge&logo=sqlite&logoColor=white" alt="SQLite local" />
  <img src="https://img.shields.io/github/actions/workflow/status/Luiss2080/CuentaClara/ci.yml?branch=main&style=for-the-badge&label=CI" alt="Estado de CI" />
  <img src="https://img.shields.io/badge/tests-89%20pasan-339933?style=for-the-badge&logo=jest&logoColor=white" alt="89 pruebas con Jest, todas en verde" />
  <img src="https://img.shields.io/badge/licencia-MIT-green?style=for-the-badge" alt="licencia MIT" />
  <img src="https://img.shields.io/github/last-commit/Luiss2080/CuentaClara?style=for-the-badge&color=0ea5e9" alt="Último commit" />
  <p>
    <a href="#-inicio-rápido">Inicio rápido</a> ·
    <a href="#-características">Características</a> ·
    <a href="#️-arquitectura">Arquitectura</a> ·
    <a href="#-pruebas">Pruebas</a> ·
    <a href="#-lo-que-todavía-no-existe">Limitaciones</a> ·
    <a href="#-contribuir">Contribuir</a>
  </p>
</div>

**CuentaClara** es una app móvil para Android e iOS que funciona sin conexión: los datos quedan en el teléfono.

**Para:** tiendas de barrio y distribuidoras pequeñas · **Estado:** app completa, probada en el navegador; falta el piloto en teléfonos.

## 🎬 Vista rápida

<p align="center">
  <img src="docs/capturas/escritorio-inicio.png" width="85%" alt="Inicio de CuentaClara con el total que te deben (Bs 918,50), accesos a Fiar, Abonar, Historial, Recordar, Estadísticas y Reporte, favoritos y el gráfico de los últimos 7 días" />
</p>

<sub>Capturas reales de la app en su versión web (`npm run web`, Expo, Chromium headless), con datos de demostración ficticios: escritorio a 1440×900 y móvil a 390×844 (2x). La app es móvil; en pantallas anchas muestra listas en columnas.</sub>

| Clientes con filtros | Estadísticas del mes |
|---|---|
| <img src="docs/capturas/escritorio-clientes.png" width="440" alt="Lista de 11 clientes con buscador, filtros por deuda con contadores y saldo en Bs de cada cliente" /> | <img src="docs/capturas/escritorio-estadisticas.png" width="100%" alt="Estadísticas con fiado y cobrado por mes, antigüedad de la deuda y clientes que más deben" /> |
| **Para cobrar** | **Reporte de antigüedad** |
| <img src="docs/capturas/escritorio-cobrar.png" width="440" alt="Lista Para cobrar ordenada por la deuda más vieja, con botón Recordar por WhatsApp" /> | <img src="docs/capturas/escritorio-reporte.png" width="100%" alt="Reporte de antigüedad con el total de Bs 918,50 repartido en tramos de 0 a 30, 31 a 60 y más de 60 días" /> |
| **Historial con filtros** | **Catálogo de productos** |
| <img src="docs/capturas/escritorio-historial.png" width="440" alt="Historial de 62 movimientos con buscador, filtros por tipo y fecha, y totales de fiado y cobrado" /> | <img src="docs/capturas/escritorio-catalogo.png" width="100%" alt="Catálogo de 32 productos con categorías, imagen y precio en Bs" /> |

**Versión móvil (390×844)**

| Inicio | Ficha del cliente | Recordar por WhatsApp |
|---|---|---|
| <img src="docs/capturas/movil-inicio.png" width="260" alt="Inicio en celular con el total adeudado de Bs 918,50 y accesos rápidos" /> | <img src="docs/capturas/movil-ficha.png" width="260" alt="Ficha de un cliente con su deuda de Bs 182,50, límite de crédito, antigüedad y acciones" /> | <img src="docs/capturas/movil-recordar.png" width="260" alt="Hoja para elegir la plantilla de recordatorio por WhatsApp" /> |

**Gestión de la tienda (cuenta Dueña, móvil)**

| Mensajes | Catálogo | Respaldo |
|---|---|---|
| <img src="docs/capturas/panel-mensajes.png" width="260" alt="Editor de plantillas de mensajes con variables como cliente, saldo y días" /> | <img src="docs/capturas/panel-catalogo.png" width="260" alt="Catálogo en celular con buscador, categorías y precios en Bs" /> | <img src="docs/capturas/panel-respaldo.png" width="260" alt="Pantalla de respaldo con Guardar respaldo, Restaurar desde archivo y qué incluye" /> |

**Tema oscuro (móvil)**

| Inicio | Ficha del cliente | Estadísticas |
|---|---|---|
| <img src="docs/capturas/movil-oscuro-inicio.png" width="260" alt="Inicio en tema oscuro" /> | <img src="docs/capturas/movil-oscuro-ficha.png" width="260" alt="Ficha de cliente en tema oscuro" /> | <img src="docs/capturas/movil-oscuro-estadisticas.png" width="260" alt="Estadísticas en tema oscuro con fiado y cobrado por mes" /> |

Las demás capturas (login, firma, abonos, tablet, estados vacíos…) están en [docs/capturas](docs/capturas).

Flujo principal:

```text
Cliente con límite → anotar fiado → confirmación (firma u «OK») → recordatorio
   → abono → comprobante → reporte de antigüedad
```

## ✨ Características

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

Guía para la tienda: [docs/GUIA-DE-USO.md](docs/GUIA-DE-USO.md).

## 🏗️ Arquitectura

```mermaid
flowchart LR
    P["Pantallas<br/>app/ (Expo Router)"] --> C["Componentes y reglas<br/>src/components y src/lib"]
    C --> D["Consultas y migraciones<br/>src/db"]
    D --> S[("SQLite<br/>en el dispositivo")]
```

| Capa | Tecnología |
|---|---|
| App | React Native + Expo (TypeScript) |
| Navegación | Expo Router |
| Datos | SQLite local (expo-sqlite) |
| Interfaz | NativeWind (Tailwind), Nunito, expo-linear-gradient, react-native-svg, imágenes generadas con Codex |
| Avisos | expo-notifications (aviso diario local) |
| Documentos | expo-print (PDF), expo-sharing, expo-document-picker |
| Pruebas | Jest (reglas de la cuenta y consultas sobre SQLite en memoria) |

<details>
<summary>Estructura de carpetas</summary>

```text
CuentaClara/
├── app/        # Pantallas y rutas (Expo Router)
├── src/        # Base de datos, componentes y lógica
├── docs/       # Propuesta, planes, capturas y estado
└── .github/    # CI y plantillas
```

</details>

## 🚀 Inicio rápido

| Requisito | Versión |
|---|---|
| Node.js | 20 o superior |
| Teléfono o emulador | Expo Go, o un emulador de Android o iOS |

1. Clona el repositorio e instala las dependencias.
   ```bash
   git clone https://github.com/Luiss2080/CuentaClara.git
   cd CuentaClara
   npm install
   ```
2. Levanta la app y escanea el código QR con Expo Go. La base local se crea sola en el primer arranque.
   ```bash
   npx expo start
   ```
3. O mírala en el navegador.
   ```bash
   npm run web    # http://localhost:8089
   ```

Cuentas de prueba (solo en desarrollo): [docs/CREDENCIALES.md](docs/CREDENCIALES.md).

## 🧪 Pruebas

```bash
npm test            # Jest: 18 suites, 89 pruebas (verificado, todas en verde)
npx tsc --noEmit    # TypeScript sin errores (verificado)
npm run lint
```

La CI de GitHub Actions corre el chequeo de tipos y las pruebas con Node 24.

## 🔒 Seguridad

- Los datos se guardan solo en el dispositivo (SQLite): no hay servidor ni cuentas en la nube.
- Las contraseñas locales se guardan con sal y hash. Protegen la entrada a la app, pero no reemplazan el bloqueo del teléfono.
- El respaldo se hace a mano: si se pierde el teléfono sin haber guardado uno, se pierden los datos.
- Los problemas de seguridad se informan según la [política de seguridad](SECURITY.md).

## 🚧 Lo que todavía no existe

- Prueba en un teléfono real y piloto con clientes: hasta ahora se verificó en el navegador.
- Sincronización entre teléfonos: no hay servidor.
- Cobro en línea o facturación: no existe; los recordatorios abren WhatsApp con el mensaje listo.

📋 [Propuesta](docs/PROPUESTA.md) · [Especificación base](docs/SPEC.md) · [Plan](docs/PLAN.md) · [Planning](docs/PLANNING.md) · [Roadmap](docs/ROADMAP.md) · [Backlog](docs/BACKLOG.md) · [Estado del código](docs/ESTADO.md) · [Auditoría](docs/AUDITORIA.md)

## 🤝 Contribuir

¡Las contribuciones son bienvenidas! Lee la [guía de contribución](CONTRIBUTING.md) y el [código de conducta](CODE_OF_CONDUCT.md) antes de abrir un pull request. Para errores o ideas abre un [issue](../../issues/new); los problemas de seguridad se informan según la [política de seguridad](SECURITY.md). Ayuda en [SUPPORT.md](SUPPORT.md) y cambios en el [CHANGELOG](CHANGELOG.md).

## 📄 Licencia

Distribuido bajo la licencia **MIT**. Ver [LICENSE](LICENSE).

<div align="center">
  <sub>Hecho por Luiss2080 · CuentaClara</sub>
</div>
