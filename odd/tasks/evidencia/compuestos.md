# Evidencia · bloque `02 · Compuestos` (kit Figma)

Archivo `Hyig90ji56hAW0vmwhYuD5` · página `02 UI Kit` (`7:5`) · frame del kit `01 · Componentes` (`2053:2`).

## Bloque

| Nodo | ID | Tamaño | Layout |
| --- | --- | --- | --- |
| `02 · Compuestos` | `2055:90` | 1248 × 3034 | VERTICAL, spacing 40, último hijo del kit |

## Componentes creados

| Sub-bloque | ID sub-bloque | Set / componente | ID | Variants | Medida |
| --- | --- | --- | --- | --- | --- |
| TimeSlot | `2055:91` | `TimeSlot` (set) | `2055:103` | 3 | variants 96×44, radio 10 |
| CalendarCell | `2055:104` | `CalendarCell` (set) | `2055:125` | 6 | variants 112×96 |
| Toast | `2056:141` | `Toast` (set) | `2056:188` | 4 | variants 420 de ancho, `elevacion/2` |
| ReservationRow | `2056:189` | `ReservationRow` (set) | `2056:276` | 3 | variants 1080×72 |
| EmptyState | `2056:277` | `EmptyState` (componente) | `2056:280` | 1 | 560×260 |
| Skeleton | `2056:400` | `Skeleton` (componente) | `2056:403` | 1 | 480×72 |
| Modal | `2056:408` | `Modal` (componente) | `2056:411` | 1 | 560×340, radio 16, `elevacion/overlay` |
| Navbar | `2056:745` | `Navbar` (set) | `2056:793` | 2 | variants 1440×72 |
| Sidebar | `2056:790` | `Sidebar` (set) | `2056:914` | 4 | variants 240×290 |

Variant axes: `TimeSlot.estado` (libre · ocupado · seleccionado), `CalendarCell.estado`
(normal · disponible · ocupada · alta · seleccionada · fuera), `Toast.tono` (exito · error ·
info · alerta), `ReservationRow.estado` (confirmada · pendiente · cancelada),
`Navbar.rol` (cliente · admin), `Sidebar.activo` (reservas · calendario · mesas · configuracion).

## Properties de texto

| Componente | Properties |
| --- | --- |
| TimeSlot | `Hora` (20:00) |
| ReservationRow | `Hora` (20:00), `Cliente` (Lucía Ramírez) |
| Modal | `Titulo` (Confirma tu reserva) |
| EmptyState | `Titulo` (Aún no tienes reservas), `Mensaje` |
| Toast, CalendarCell, Navbar, Sidebar, Skeleton | sin properties de texto (copy fijo por variant, documentado en `description`) |

Cada set y componente tiene `description` con uso y properties.

## Verificación

- Captura `await bloque.screenshot({ scale: 0.4 })` del bloque completo: 9 sub-bloques en grilla,
  sin texto recortado, sin variants apiladas en columna.
- Capturas puntuales: variant `Navbar rol=admin` (logo, navegación, `Salir` y avatar `AD` completos)
  y set `Toast` (título, mensaje e ícono por tono, sin recorte).
- Colores: 0 paints propios sin variable; el 100 % de los fills/strokes nuevos usan las colecciones
  `marca` y `estado`.
- Sets de variants: `layoutWrap = WRAP`, ancho 1248, padding 16, spacing 16, `counterAxisSizingMode = AUTO`.
- Páginas `00 Fundaciones`, `01 Wireframes`, `03 Prototipo` y los bloques previos del kit sin cambios.

## Desvíos respecto del contrato

1. **Navbar no puede envolver en 1248.** Los variants miden 1440 y el set pide ancho 1248: con `WRAP`
   quedaban recortados por el frame del kit (`clipsContent = true`). El set `Navbar` usa
   `layoutMode = VERTICAL`, `layoutWrap = NO_WRAP` y `counterAxisAlignItems = CENTER`, de modo que cada
   variant de 1440 queda centrado y cae exacto sobre los límites del kit (x absoluto 0 → 1440).
   Para que el bloque no recorte ese desborde, `02 · Compuestos.clipsContent = false`.
   Consecuencia: en la captura del bloque (1248 de ancho) se recortan 96 px por lado del Navbar;
   dentro del kit la barra se ve completa de borde a borde.
2. **Properties de texto solo donde el copy es invariante.** En `Toast`, `CalendarCell`, `TimeSlot`
   (leyenda de mesas) y `Navbar` (iniciales) el copy cambia por variant y es la pista no cromática del
   estado; vincular una property de texto lo sobrescribía con el valor por defecto, así que esas
   variants quedaron con copy literal y el `description` lo documenta.
3. **Componentes simples dentro de un lienzo.** `EmptyState`, `Skeleton` y `Modal` van dentro de un frame
   `Lienzo · <Nombre>` (1248 de ancho, padding 16) para mantener el mismo ritmo visual que los sets.
   No se crearon componentes fuera de la lista.
4. **Íconos con `rescale()`.** El prólogo del DSL hace `instance.resize()`, que dejaba el frame interno
   de 24 dentro de un instance de 16–20 y recortaba el glifo. Los íconos se reconstruyeron con
   `instance.rescale(target / 24)`.
5. **Pistas no cromáticas extra.** `TimeSlot estado=ocupado` lleva la hora tachada además de la leyenda
   `Lleno`; `CalendarCell estado=ocupada` tacha el número; `Sidebar` activo combina fill `primario`
   con peso `ui/cuerpo-fuerte`.
6. `CalendarCell` usa radio 12 (el contrato no fijaba radio) y `TimeSlot` padding 2/8 para que hora y
   caption entren en 44 de alto.
