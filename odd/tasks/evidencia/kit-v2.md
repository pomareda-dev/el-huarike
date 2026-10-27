# Evidencia · componentes de la v2 en `02 UI Kit`

Archivo `Hyig90ji56hAW0vmwhYuD5` · página `02 UI Kit` (`7:5`) · kit `01 · Componentes` (`2053:2`).

Bloque nuevo `03 · Carta y reportes` (`2091:202`), último hijo del kit. El kit pasó de 4932 a 5168 y después a 3372 px de alto al rehacerse el `DishCard`; nada del bloque `01` ni de `02 · Compuestos` se movió ni se reordenó.

## Componentes creados

| Componente | ID | Tipo | Variants | Properties | Medida de variant |
| --- | --- | --- | --- | --- | --- |
| `Counter` | `2091:205` | componente | 1 | `Cantidad` | 120 × 44 |
| `Switch` | `2091:220` | set | 3 (`estado`: encendido · apagado · foco) | — | 52 × 32 |
| `DishCard` | `2093:349` | set | 8 (`estado` × `vista` × `carrito`) | `Plato`, `Precio` | tarjeta 368 × 346 · fila 343 × 98 (agotado 146) |
| `CartRow` | `2092:285` | componente | 1 | `Plato`, `Precio` | 320 × 44 |
| `KpiCard` | `2092:310` | set | 2 (`tono`: neutral · alerta) | `Etiqueta`, `Valor`, `Delta` | 300 × 160 |
| `BarChart` | `2092:334` | set | 2 (`estado`: datos · vacio) | — | 720 × 260 · vacío 242 |

### `Sidebar` extendido

El set existente `2056:914` pasó de 4 a 6 variants: `activo=carta` (`2092:335`) y `activo=reportes` (`2092:377`), ambas de 240 × 386 con seis ítems — Reservas, Calendario, Mesas, Carta, Reportes, Configuración. Las cuatro variants de v1 quedaron intactas con sus cuatro ítems, así que **ninguna pantalla de v1 cambia**.

## Contrato de accesibilidad de lo nuevo

- `Switch`: siempre con etiqueta visible al lado; el área táctil útil es la fila contenedora de 72 en mobile, no la perilla de 32. La variant `foco` lleva halo de foco.
- `Counter`: dos targets de 44 y el valor como texto (`Cantidad`), no solo como forma.
- `DishCard` agotado: tres señales — badge `Agotado` en `estado/error`, precio en `texto-secundario` y acción `No disponible` en `Button estado=deshabilitado`. Nunca solo color.
- `KpiCard` alerta: borde `estado/error` más badge `Revisar`; el texto de la cifra no cambia de color.
- `BarChart`: cada barra lleva su cifra encima y su etiqueta debajo; la variant `vacio` dice «Sin reservas para esta fecha».

Cada set y componente lleva `description` con su uso, sus properties y su contrato de accesibilidad.

## Defectos encontrados y corregidos

1. **`figma.createAutoLayout('VERTICAL', 40)`** rechaza el número: el segundo argumento es `{ itemSpacing }`. Corregido en el bloque.
2. **`layoutWrap='WRAP'` sin `layoutMode`.** Un `COMPONENT_SET` recién combinado tiene `layoutMode = NONE`; hay que fijar `layoutMode='HORIZONTAL'` antes de `WRAP`.
3. **`comp.resize()` después de `primaryAxisSizingMode='AUTO'`** vuelve a fijar ambos ejes y recorta el contenido: las ocho variants salían como una tira de 10 px. Se reconstruyó `DishCard` con el orden correcto (`resize` primero, `AUTO` después) y con `layoutSizingVertical='FIXED'` explícito en los bloques de foto.
4. **Properties de instancia leídas del lugar equivocado:** `componentPropertyDefinitions` no existe en una instancia, así que los labels no se aplicaban (`Reservar mesa` en vez de `Agregar`, `Confirmada` en vez de `Revisar`). Se usa `instance.componentProperties` con la clave que empieza por el nombre de la property.
5. **Dos `DROP_SHADOW` acumulados** en `KpiCard` (el `effectStyleId` no limpia el array `effects`). Se vació `effects` en las dos variants.
6. **Variants `fila` de `DishCard`** quedaron con 226 de ancho porque el cambio de `layoutMode` a `HORIZONTAL` resetea los sizing modes después del primer `resize`. Se corrigió con un segundo `resize(343, h)` y `counterAxisSizingMode='AUTO'`.

## Verificación

- Captura del bloque completo (1248 × 3372): los seis componentes presentes, variants en grilla, sin variants apiladas.
- Captura a 1:1 de `KpiCard` neutral: etiqueta, cifra, delta y badge correctos. El «doble trazo» que aparecía en la captura del bloque era artefacto del reescalado del servicio de captura, no del diseño: a 1:1 la cifra es limpia.
- Captura de `activo=carta` del `Sidebar`: seis ítems con Carta resaltada y Reportes antes de Configuración.
- Colores: el 100 % de los fills y strokes nuevos está ligado a las colecciones `marca` y `estado`; cero hex sueltos.
- Fuentes: todas las capas de texto usan los estilos `ui/*` y `display/cifra` existentes.
