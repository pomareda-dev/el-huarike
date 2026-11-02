# Imágenes del sitio público — inventario

Las fotos se agregan después. El código ya apunta a cada archivo: **basta con dejar la imagen en `public/img/` con el nombre exacto de la tabla** y aparece sola, sin tocar una línea de código.

Mientras el archivo no exista, el componente `Photo` dibuja un bloque con el nombre del plato y la ruta esperada (relleno `superficie-alterna` y borde punteado, igual que el prototipo de Figma). No hay imágenes rotas ni huecos en el layout.

## Reglas de entrega

- **Formato:** JPG (o WebP con el mismo nombre si se prefiere; el componente no impone extensión, pero la tabla es la fuente de verdad).
- **Espacio de color:** sRGB.
- **Peso:** ≤ 300 KB por imagen. Comprimir antes de subir.
- **Tamaño:** el de la columna «Tamaño sugerido»; son múltiplos de la caja real del layout a 1× y 2×.
- **Texto en la foto:** ninguno. Las etiquetas y precios los pone la interfaz.
- **Alt text:** el de la columna «Texto alternativo» ya está en el código; si la foto cambia de contenido, se actualiza en `src/content/sitio.js`.

## Logotipo de la marca (no va en `public/img/`)

El logotipo no es una foto intercambiable: lo consumen componentes React, así que vive en `src/assets/` y se importa con el alias `@`:

```js
import logoElHuarike from "@/assets/huarike_logo.png";
```

La razón es concreta: Vite le pone hash al nombre en el build (cache larga sin riesgo) y el build falla si el archivo desaparece. Una ruta suelta como `/img/logo.png` no falla al compilar: se rompe en silencio, como una imagen rota en producción. `public/` queda para archivos que necesitan una URL estable y sin pasar por el bundler: `favicon.svg`, `icons.svg` y las fotos de este inventario.

| Archivo | Dónde se usa | Fondo |
| --- | --- | --- |
| `src/assets/huarike_logo.png` | Header (desktop y mobile) y footer (grilla de desktop y bloque de mobile) | Claro: `--color-surface` y `--color-surface-alt` |
| `src/assets/huarike_logo_white.png` | Reservado para fondos oscuros (`band--ink` → `--color-primary`) | Oscuro |

Ambas versiones son 406 × 51 px y se muestran a 30 px de alto (≈ 239 px de ancho) con la relación de aspecto fijada por `.brand__logo`. A 2× el PNG queda apenas corto, así que la versión definitiva conviene pedirla en SVG.

## Inventario

| Archivo (`public/img/…`) | Dónde se ve | Tamaño sugerido | Qué debe mostrar | Texto alternativo |
| --- | --- | --- | --- | --- |
| `hero-cebiche-casa.jpg` | Inicio · hero, slide 1 | 1600 × 900 | Cebiche clásico de la casa en primer plano, con choclo y camote | Cebiche de la casa |
| `hero-arroz-mariscos.jpg` | Inicio · hero, slide 2 | 1600 × 900 | Arroz con mariscos en plato hondo | Arroz con mariscos |
| `hero-causa-crocante.jpg` | Inicio · hero, slide 3 | 1600 × 900 | Causa crocante con salsa de maracuyá | Causa crocante |
| `inicio-historia.jpg` | Inicio · bloque «Tradición y peruanidad» | 1120 × 840 | Salón o barra del restaurante en servicio | Salón de El Huarike |
| `nosotros-hero.jpg` | Nosotros · hero | 1600 × 900 | Fachada del local de San Borja o la barra de cebiches | Fachada de El Huarike en San Borja |
| `nosotros-historia.jpg` | Nosotros · bloque historia | 1280 × 960 | Equipo en cocina o mesa servida | Equipo de cocina de El Huarike |
| `mapa-san-borja.jpg` | Inicio · ubicación y Contacto · mapa | 1400 × 600 | Captura del mapa con el pin en Av. San Borja Norte 401 | Mapa de ubicación en San Borja |
| `plato-cebiche-clasico.jpg` | Inicio · especialidades, Carta (cebiches y modal) | 800 × 500 | Cebiche clásico | Cebiche clásico |
| `plato-arroz-mariscos.jpg` | Inicio · especialidades, Carta (arroces) | 800 × 500 | Arroz con mariscos | Arroz con mariscos |
| `plato-causa-crocante.jpg` | Inicio · especialidades, Carta (causas) | 800 × 500 | Causa crocante | Causa crocante |
| `plato-el-marinero.jpg` | Inicio · especialidades, Carta (piqueos) | 800 × 500 | Piqueo El marinero | Piqueo El marinero |
| `plato-tacu-tacu.jpg` | Carta (pescados) | 800 × 500 | Tacu tacu con pescado | Tacu tacu con pescado |
| `equipo-ana-quispe.jpg` | Nosotros · equipo | 400 × 400 (cuadrada, se recorta en círculo) | Retrato de Ana Quispe | Ana Quispe, chef ejecutiva |
| `equipo-luis-paredes.jpg` | Nosotros · equipo | 400 × 400 (cuadrada) | Retrato de Luis Paredes | Luis Paredes, jefe de salón |
| `equipo-rosa-medina.jpg` | Nosotros · equipo | 400 × 400 (cuadrada) | Retrato de Rosa Medina | Rosa Medina, maestra cevichera |
| `promo-cebiche-2x1.jpg` | Promociones · promo destacada | 960 × 600 | Dos cebiches clásicos juntos | Cebiche clásico 2×1 |
| `promo-almuerzo-ejecutivo.jpg` | Inicio · promos, Promociones · grilla | 1376 × 320 | Entrada, plato de fondo y chicha morada | Almuerzo ejecutivo |
| `promo-domingo-familiar.jpg` | Promociones · grilla | 1376 × 320 | Mesa familiar servida | Mesa familiar de domingo |
| `promo-desayuno-criollo.jpg` | Promociones · grilla | 1376 × 320 | Tamal, pan con chicharrón y café | Desayuno criollo |
| `promo-cumpleanos.jpg` | Promociones · grilla | 1376 × 320 | Postre con vela o mesa de cumpleaños | Cumpleaños en mesa |

## Cómo comprobar que faltan o ya están

1. `npm run dev` y recorrer Inicio, Carta, Promociones, Nosotros y Contacto.
2. Cada bloque punteado muestra el nombre del plato y, debajo, la ruta del archivo que el sitio espera.
3. Al copiar la foto con ese nombre exacto en `public/img/`, recargar la página alcanza: el bloque punteado se reemplaza por la imagen.

## Nota sobre el diseño

El prototipo de Figma se construyó **sin fotografías** (decisión registrada en `odd/tasks/prototipo-alta-fidelidad.md`, S4): los placeholders son bloques art-dirigidos con color plano, retícula y nombre del plato. Este inventario es el paso que reemplaza esos bloques por material real; la composición, el recorte y las relaciones de aspecto ya están fijadas por el layout, así que ninguna foto cambia la estructura de la página.
