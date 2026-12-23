# Credenciales de prueba

Las cuentas de demostración se crean solas la primera vez que se abre la app en modo desarrollo (`__DEV__`). En el login, la fila **«Acceso rápido de prueba»** completa el usuario y la contraseña con un toque (no entra sola: después se toca **Entrar**). Esa fila no aparece en la versión publicada.

| Usuario | Contraseña | Nombre | Rol | Tienda | Para probar |
|---|---|---|---|---|---|
| `rosa` | `tienda123` | Rosa Mamani | Dueña | Tienda Doña Rosa (con datos) | Todo: clientes, fiados, abonos, anulaciones, reportes, catálogo, mensajes, ayudantes y respaldo |
| `jhonny` | `tienda123` | Jhonny Flores | Ayudante | Tienda Doña Rosa (con datos) | Lo que puede un ayudante: fiar, cobrar, pedir confirmación y recordar (sin borrar, anular ni reportes) |
| `carla` | `tienda123` | Carla Vaca | Dueña | Minimarket La Esquina (vacía) | Los estados vacíos y el primer uso |

Cada tienda guarda sus datos en su propia base local (`cuentaclara-demo.db`, `cuentaclara-vacia.db`); las cuentas están en `cuentaclara-cuentas.db`. Una tienda creada desde **Crear tienda** empieza vacía con su dueño.

## Ver la app

```bash
npm install
npm run web        # Expo web en http://localhost:8089 (react-native-web, solo para probar)
npx expo start     # Expo Go en Android/iOS
```
