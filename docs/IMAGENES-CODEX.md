# Imágenes para generar con Codex — CuentaClara

> Objetivo: que CuentaClara tenga el mismo acabado visual que **CrucePass**: logo 3D con escena, cabecera de login con
> escena a la derecha y zona libre a la izquierda, pie de login con ola oscura, cabecera de inicio con curva, curva
> decorativa de las hojas, ilustraciones de estados vacíos y un catálogo propio (categorías de productos de tienda de
> barrio).

## Cómo usar este archivo

1. Cada prompt (bloque de código) se pega tal cual en Codex, seguido de las **restricciones comunes** (sección 1).
2. Se genera con el **tamaño de generación** indicado y se recorta o redimensiona al **tamaño final**.
3. Se guarda con el nombre exacto en `assets/images/<tipo>/` (una subcarpeta por tipo). Cada PNG pesa menos de 500 KB.
4. Se revisa la lista de control del final antes de hacer commit (un commit por imagen: «Imagen: <nombre>»).

## 1. Restricciones comunes (van al final de cada prompt)

```
Restricciones: sin texto, sin letras, sin números, sin logos ni marcas reales (tampoco en envases, botellas, bolsas,
cajas, toldos ni carteles: todos los productos son genéricos con etiquetas lisas de color), sin rostros realistas
identificables, sin marcas de agua, sin el logotipo de ninguna aplicación de mensajería. El verde no debe ser el color
dominante (es el de CrucePass y el de «al día»). Alta definición, bordes limpios.
```

## 2. Concepto visual

Una **tienda de barrio boliviana** (de Santa Cruz o La Paz): mostrador de madera con frascos de dulces, estantes con
abarrotes genéricos (bolsas de arroz y azúcar, latas, botellas, paquetes de fideo), un toldo celeste y blanco, una
balanza y una **libreta celeste con un check** que representa la cuenta clara de cada vecino. Luz de mañana limpia,
cielo celeste. Las personas, si aparecen, son pequeñas, de espaldas o de perfil, sin rostros.

## 3. Paleta (de `src/theme.ts`)

| Token | Hex | Uso en las imágenes |
|---|---|---|
| `primario` | `#0EA5E9` | Celeste principal: libreta, toldo, cielo, brillos |
| `secundario` | `#0369A1` | Azul cielo profundo: sombras, inicio del degradado |
| `claro` | `#7DD3FC` | Brillos y reflejos |
| `hielo` | `#E0F2FE` | Cielo claro, fondos suaves |
| `oscuro` | `#082F49` | Azul noche: olas oscuras y siluetas (equivale al petróleo de CrucePass) |
| `fondo` | `#F1F5F9` | Color al que se funden las curvas inferiores |
| acento cálido | `#FBBF24` | Solo en monedas y pequeños destellos |

## 4. La fórmula CrucePass, adaptada

| Pieza en CrucePass | Medida | Equivalente en CuentaClara |
|---|---|---|
| `logo.png` (bus 3D en cuadrado redondeado, arco verde) | 512×512 | `marca/icon.png`: libreta celeste con check delante de una tiendita con toldo, arco azul noche |
| `cabecera_login.png` (escena a la derecha, marca a la izquierda, base blanca con curva verde) | 841×535 | `cabeceras/cabecera-login.png` |
| `pie_login.png` (ola petróleo con skyline tenue) | 841×255 | `cabeceras/pie-login.png` |
| `cabecera_estudiante.png` (escena a la derecha, izquierda libre, curva inferior) | 841×375 | `cabeceras/cabecera-inicio.png` |
| Ola verde en la esquina de las tarjetas | — | `decor/card-curve.png` (ola celeste) |
| Ilustraciones de bienvenida y vacíos | — | `ilustraciones/*` y `vacios/*` |
| Catálogo propio | — | `categorias/*` (10 categorías de productos) |

**Diferencia con CrucePass:** las imágenes no llevan texto: `NOMBRE` y `ESLOGAN` de `src/theme.ts` los pone el
código, así no hay faltas de ortografía generadas por la IA.

---

## 5. Marca

### 5.1 Ícono de la app — `marca/icon.png`

- **Generación:** 1024×1024 · **Final:** 1024×1024 · **Fondo:** opaco
- **Uso:** `app.json` (`icon`), logo del login, del Inicio y del comprobante PDF.

```
Ícono de aplicación móvil para "CuentaClara", una libreta digital de fiados para tiendas de barrio. Estilo ilustración
3D semirrealista, brillante y limpio, como un ícono premium de iOS/Android.

Composición: cuadrado con esquinas muy redondeadas (radio ~22%) que ocupa todo el lienzo. En primer plano y centrada,
una libreta de tapa celeste #0EA5E9 entreabierta, con reflejos #7DD3FC, un marcador de cinta y una marca de
verificación (check) blanca y gruesa en la tapa; al lado, dos monedas doradas #FBBF24 apiladas. Detrás, más pequeña,
la fachada de una tiendita de barrio con un toldo a rayas celeste y blanco y un mostrador.

Fondo del cuadrado: degradado diagonal de azul cielo profundo #0369A1 (abajo a la izquierda) a celeste #0EA5E9 (arriba
a la derecha), con un brillo suave arriba y un cielo claro #E0F2FE detrás de la tienda. Un arco grueso azul noche
#082F49 con un filo brillante celeste claro recorre el borde inferior izquierdo y sube por la derecha, como el arco del
logo de CrucePass.

Iluminación de estudio suave desde arriba a la izquierda. Se tiene que entender a 48 px: la libreta con el check es lo
principal; la tienda es fondo.
```

### 5.2 Primer plano del ícono adaptable (Android) — `marca/adaptive-icon.png`

- **Generación:** 1024×1024 · **Final:** 1024×1024 · **Fondo:** transparente
- **Uso:** `app.json` → `android.adaptiveIcon.foregroundImage` con `backgroundColor: "#0369A1"`.

```
El mismo símbolo del ícono de CuentaClara: una libreta de tapa celeste #0EA5E9 entreabierta con un check blanco grueso
en la tapa y dos monedas doradas #FBBF24 al lado, estilo 3D semirrealista brillante.

Fondo completamente transparente (PNG con canal alfa): sin cuadrado, sin degradado, sin tienda detrás. El símbolo
centrado ocupa como máximo el 60% central del lienzo (zona segura de Android), con margen parejo alrededor.
```

### 5.3 Pantalla de carga — `marca/splash.png`

- **Generación:** 1024×1536 · **Final:** 1284×2778 (se agranda el fondo; el logo queda centrado) · **Fondo:** opaco
- **Uso:** `app.json` → plugin `expo-splash-screen` (fondo `#0284C7`). Se genera después del ícono.

```
Pantalla de carga vertical para la app móvil "CuentaClara". Fondo en degradado vertical de azul cielo profundo #0369A1
(abajo) a celeste #0EA5E9 (arriba), con ondas curvas muy sutiles y un brillo claro en el centro.

En el centro exacto, el ícono de la app: un cuadrado redondeado con una libreta celeste con check y dos monedas delante
de una tiendita con toldo a rayas, estilo 3D brillante, con un halo de luz #E0F2FE detrás. Debajo del ícono, espacio
libre.

En el tercio inferior, la silueta muy tenue de una calle de barrio con tienditas y toldos, en un celeste más oscuro que
el fondo, y una línea curva fina azul noche #082F49 que cruza de lado a lado. Minimalista y elegante.
```

### 5.4 Favicon (web) — `marca/favicon.png`

No se genera: se deriva del ícono (48×48) con Pillow.

### 5.5 Marca del comprobante y del reporte (PDF) — `marca/recibo-marca.png`

- **Generación:** 1536×1024 · **Final:** 1200×300 · **Fondo:** transparente
- **Uso:** encabezado del estado de cuenta, del comprobante de fiado o abono y del reporte de antigüedad.

```
Franja decorativa horizontal muy ancha para el encabezado de un comprobante impreso o en PDF. Estilo vectorial limpio
y sobrio. A la izquierda, espacio libre para el logo y el nombre de la tienda. En la mitad derecha, ondas curvas
suaves que entran desde el borde derecho: una celeste #0EA5E9, una azul cielo profundo #0369A1 con transparencia y una
línea fina azul noche #082F49. Detrás de las ondas, el contorno lineal muy tenue de una libreta abierta y unas monedas
en #E0F2FE. Fondo completamente transparente. Debe verse bien impreso en blanco y negro.
```

---

## 6. Cabeceras

### 6.1 Cabecera del login — `cabeceras/cabecera-login.png`

- **Generación:** 1536×1024 · **Final:** 1536×977 (proporción 841:535) · **Fondo:** opaco
- **Uso:** parte superior de `app/login.tsx`. El logo, «CuentaClara» y el eslogan van encima a la izquierda, desde el
  código.

```
Ilustración de cabecera horizontal para la pantalla de inicio de sesión de una app de fiados para tiendas de barrio,
estilo fotografía semirrealista muy pulida, como un render publicitario.

Mitad derecha: la fachada de una tienda de barrio boliviana en una esquina soleada: toldo a rayas celeste #0EA5E9 y
blanco, puerta abierta con un mostrador de madera, frascos de dulces, estantes con abarrotes genéricos de colores
(bolsas, latas, botellas con etiquetas lisas), una balanza y cajones con frutas en la vereda. En el mostrador, una
libreta celeste abierta. Luz de mañana, cielo celeste limpio.

Mitad izquierda: casi vacía. Cielo en degradado de #E0F2FE a blanco, con la silueta muy tenue de casas del barrio al
fondo. Esta zona queda reservada para el logo, el nombre y el eslogan: no debe haber objetos ahí.

Parte inferior (25% de la altura): una curva diagonal amplia blanca #FFFFFF que sube de izquierda a derecha y tapa la
base de la escena. Sobre el borde de la curva, una franja fina celeste #0EA5E9 y otra azul cielo profundo #0369A1, con
brillo, como la cinta de color de CrucePass.
```

### 6.2 Pie del login — `cabeceras/pie-login.png`

- **Generación:** 1536×1024 · **Final:** 1536×466 (proporción 841:255) · **Fondo:** opaco
- **Uso:** borde inferior de `app/login.tsx`.

```
Banda decorativa horizontal para el pie de una pantalla móvil, estilo gráfico vectorial pulido con volumen suave.
Arriba de la banda: color #F1F5F9 liso. Desde la izquierda nace una ola amplia que baja y llena la parte inferior con
un degradado de azul noche #082F49 (abajo a la izquierda) a azul cielo profundo #0369A1 (derecha). Sobre el borde
superior de la ola corren dos líneas curvas finas y brillantes: una celeste #0EA5E9 y otra celeste claro #7DD3FC.
Dentro de la ola, a la derecha, la silueta muy tenue y semitransparente de una calle de barrio con tienditas y toldos,
en celeste al 20% de opacidad. En el centro de la zona oscura, un espacio liso y despejado. Proporción final muy
panorámica (aprox. 3,3:1): lo importante va en la franja central horizontal.
```

### 6.3 Cabecera de Inicio y de las secciones — `cabeceras/cabecera-inicio.png`

- **Generación:** 1536×1024 · **Final:** 1536×685 (proporción 841:375) · **Fondo:** opaco
- **Uso:** `EncabezadoApp` (todas las pantallas), detrás del saludo, el avatar y los botones redondos oscuros. Encima
  se monta la hoja blanca con 30 px de solape.

```
Banner horizontal para la cabecera de la pantalla principal de una app de fiados para tiendas de barrio, estilo
fotografía semirrealista muy pulida.

Lado derecho (40% del ancho): vista lateral del interior de una tienda de barrio: mostrador de madera con frascos de
dulces y una balanza, estantes llenos de abarrotes genéricos de colores (sin marcas), canastas de pan y un toldo
celeste asomando arriba. Sobre el mostrador, una libreta celeste abierta y unas monedas. Luz cálida suave de mañana.

Lado izquierdo y centro (60%): fondo amplio y limpio en degradado de azul cielo profundo #0369A1 (arriba a la
izquierda) a celeste #0EA5E9 hacia la derecha, sin objetos, para que quepan el saludo en blanco, el nombre y dos
botones redondos oscuros. Debe tener contraste suficiente con texto blanco.

Borde inferior: una curva suave y amplia en #F1F5F9 que sube levemente hacia la derecha, con una línea fina celeste
claro #7DD3FC encima.
```

### 6.4 Curva decorativa de las hojas — `decor/card-curve.png`

- **Generación:** 1536×1024 · **Final:** 1000×400 · **Fondo:** transparente
- **Uso:** esquina inferior derecha de las hojas destacadas (`<Hoja curva>`), como la ola verde de CrucePass.

```
Elemento decorativo vectorial: una ola suave que entra desde la esquina inferior derecha y sube en curva hacia la
izquierda, ocupando el cuarto inferior derecho del lienzo. Degradado de celeste #0EA5E9 (abajo a la derecha) a celeste
claro #7DD3FC, con un borde superior brillante y una segunda ola más fina y transparente detrás. El resto del lienzo
completamente transparente (PNG con alfa). Estilo plano con volumen sutil, bordes nítidos.
```

---

## 7. Ilustraciones (800×500, fondo transparente)

Estilo común: 3D suave de ícono (volumen redondeado, brillos sutiles), paleta estricta celeste #0EA5E9, azul cielo
profundo #0369A1, celeste claro #7DD3FC, hielo #E0F2FE, azul noche #082F49 para detalles oscuros y dorado #FBBF24 solo
en monedas. Composición centrada con margen del 10%.

```
Ilustración horizontal para una app de fiados, estilo 3D suave de ícono, fondo completamente transparente (PNG con
alfa). Paleta estricta: celeste #0EA5E9, azul cielo profundo #0369A1, celeste claro #7DD3FC, hielo #E0F2FE, azul noche
#082F49 para detalles y dorado #FBBF24 solo en monedas. Composición centrada con margen del 10%.

Escena: {ESCENA}
```

| Archivo | Escena |
|---|---|
| `ilustraciones/bienvenida-tienda.png` | Una tiendita de barrio con toldo a rayas celeste, y delante una libreta celeste abierta con un check grande y monedas. Uso: registro de tienda nueva. |
| `ilustraciones/confirmacion-firma.png` | Un teléfono con una firma a mano en la pantalla y un sello circular con check celeste al lado. Uso: confirmación de la deuda. |
| `ilustraciones/recordatorio-mensaje.png` | Un teléfono con dos globos de chat genéricos (sin logos), una campanita y una moneda. Uso: recordatorios de cobro. |
| `ilustraciones/respaldo.png` | Una libreta celeste entrando en una nube con una flecha y un escudo con check. Uso: respaldo. |
| `ilustraciones/reporte-antiguedad.png` | Tres columnas de monedas de distinta altura delante de un calendario con hojas que se pasan y un reloj. Uso: reporte de antigüedad. |

## 8. Estados vacíos (600×600, fondo transparente)

```
Ilustración de estado vacío para una app móvil de fiados, estilo 3D suave de ícono, amigable y simple, que se lea a
140 px. Fondo completamente transparente (PNG con alfa). Paleta estricta: celeste #0EA5E9, azul cielo profundo #0369A1,
celeste claro #7DD3FC, hielo #E0F2FE, azul noche #082F49 y dorado #FBBF24 solo en monedas. Composición centrada con
12% de margen.

Escena: {ESCENA}
```

| Archivo | Escena |
|---|---|
| `vacios/vacio-clientes.png` | Una libreta abierta con páginas en blanco y siluetas redondeadas de dos vecinos (sin rostros) con un signo «+». |
| `vacios/vacio-movimientos.png` | Una libreta abierta con renglones vacíos, un lápiz celeste y una moneda. |
| `vacios/vacio-busqueda.png` | Una lupa celeste sobre una libreta con un signo de pregunta suave. |
| `vacios/vacio-cobros.png` | Una alcancía celeste sonriente (sin rostro humano) con un check verde pequeño y confeti celeste: todos al día. |
| `vacios/vacio-productos.png` | Un estante vacío de madera clara con una canasta celeste y una etiqueta de precio en blanco. |
| `vacios/vacio-usuarios.png` | Un gafete de tienda celeste con la silueta de una persona y un signo «+». |
| `vacios/vacio-reporte.png` | Un gráfico de barras vacío con una libreta cerrada y una hoja de calendario. |

## 9. Catálogo: categorías de productos (400×400, fondo transparente)

```
Ícono de categoría de productos para el catálogo de una tienda de barrio, estilo 3D suave brillante, como una familia
de íconos coherente: objetos agrupados sobre un disco celeste muy claro #E0F2FE con sombra suave. Todos los envases son
genéricos con etiquetas lisas de color, sin texto ni marcas. Fondo completamente transparente (PNG con alfa) fuera del
disco. Composición centrada con 10% de margen.

Categoría: {CATEGORIA}
```

| Archivo | Categoría |
|---|---|
| `categorias/abarrotes.png` | Abarrotes: bolsa de arroz, paquete de fideo, bolsa de azúcar y una botella de aceite. |
| `categorias/bebidas.png` | Bebidas: una botella de gaseosa, una botella de agua y una caja de jugo. |
| `categorias/lacteos.png` | Lácteos: una bolsa de leche, un vaso de yogur y un trozo de queso. |
| `categorias/panaderia.png` | Panadería: una canasta con marraquetas y panes redondos. |
| `categorias/limpieza.png` | Limpieza: un bidón de lavandina, detergente en polvo y una esponja. |
| `categorias/golosinas.png` | Golosinas: caramelos envueltos, una chupeta y galletas. |
| `categorias/verduras.png` | Frutas y verduras: tomates, cebollas, plátanos y una papa. |
| `categorias/embutidos.png` | Huevos y embutidos: un maple de huevos y una mortadela en rodajas. |
| `categorias/higiene.png` | Higiene personal: jabón, pasta dental, papel higiénico y champú. |
| `categorias/otros.png` | Otros: una bolsa de compras celeste con varios artículos y una vela. |

## 10. Bienvenida y vacíos nuevos (segunda vuelta)

Bienvenida de 3 pasos: 800×800, fondo transparente, con la plantilla de la sección 7 (ilustración). Vacíos nuevos:
600×600, fondo transparente, con la plantilla de la sección 8.

| Archivo | Escena |
|---|---|
| `bienvenida/bienvenida-libreta.png` | Una libreta celeste abierta sobre un mostrador de madera, con renglones, un lápiz y dos monedas doradas; detrás, el toldo celeste y blanco de una tiendita. Uso: paso 1, anota lo que fían. |
| `bienvenida/bienvenida-confirmar.png` | Un teléfono celeste con una firma a mano en la pantalla, un sello circular con check y un globo de chat genérico sin logos. Uso: paso 2, el cliente confirma. |
| `bienvenida/bienvenida-cobrar.png` | Una alcancía celeste con monedas doradas entrando, un calendario pequeño y una campanita. Uso: paso 3, cobra a tiempo. |
| `vacios/vacio-avisos.png` | Una campanita celeste tranquila con un check pequeño y estrellitas suaves: no hay avisos. |
| `vacios/vacio-favoritos.png` | Una estrella celeste grande sobre una libreta cerrada, con un signo «+» suave. |
| `vacios/vacio-ayuda.png` | Un globo de chat celeste con un signo de pregunta suave y una libreta pequeña al lado. |

---

## Lista de control al recibir las imágenes

- [ ] Colores de la paleta (celeste, azul cielo profundo, hielo y azul noche), sin verde dominante.
- [ ] Sin texto, logos reales ni marcas de agua (revisar envases, botellas, toldos y carteles).
- [ ] Zonas libres despejadas (izquierda de las cabeceras, centro del pie).
- [ ] Las curvas inferiores terminan en `#F1F5F9` o en blanco, según la imagen.
- [ ] Los PNG transparentes tienen alfa real (sin cuadriculado ni fondo blanco); esquinas negras redondeadas → se rellenan.
- [ ] La libreta del splash es igual a la del ícono.
- [ ] Cada archivo pesa menos de 500 KB.
- [ ] Un commit por imagen («Imagen: <nombre>») y otro por cada cambio de código que la use.
