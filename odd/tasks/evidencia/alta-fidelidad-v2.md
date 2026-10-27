# Evidencia · fase 1 alta fidelidad de la v2

Archivo `Hyig90ji56hAW0vmwhYuD5` · página `03 Prototipo` (`2048:2`). Regiones nuevas, sin tocar las cuatro de v1:

| Región | x | Medida |
| --- | --- | --- |
| `E · Admin carta y reportes desktop` (`2096:1110`) | 6400 | 1560 × 11 097 |
| `F · Cliente selección de platos desktop` | 8000 | 1560 × 1440 aprox. |
| `G · Mobile v2` | 9600 | 760 × 3670 aprox. |

`01 Wireframes`, `02 UI Kit` y las regiones A (`2062:653`), B (`2062:660`) y C (`2062:668`) de v1 quedaron intactas: 6, 9 y 9 celdas respectivamente y el mismo conteo de reacciones.

## Los 13 frames

| Frame | Región | Celda | Pantalla | Medida | Instancias del kit |
| --- | --- | --- | --- | --- | --- |
| `admin-carta-desktop` | E | `2096:1111` | `2096:1112` | 1440 × 1352 | 45 |
| `admin-carta-vacia-desktop` | E | `2097:1057` | `2097:1058` | 1440 × 621 | 15 |
| `admin-carta-cargando-desktop` | E | `2097:1152` | `2097:1153` | 1440 × 755 | 22 |
| `admin-plato-editar-desktop` | E | `2098:997` | `2098:998` | 1440 × 834 | 18 |
| `admin-categoria-desktop` | E | `2098:1321` | `2098:1322` | 1440 × 639 | 19 |
| `admin-reportes-desktop` | E | `2099:1105` | `2099:1106` | 1440 × 1348 | 52 |
| `admin-reportes-vacio-desktop` | E | `2099:1611` | `2099:1612` | 1440 × 1111 | 16 |
| `admin-plato-editar-error-desktop` | E | `2101:1463` | `2101:1464` | 1440 × 681 | 14 |
| `cliente-seleccion-platos-desktop` | F | `2101:1565` | `2101:1566` | 1440 × 1096 | 22 |
| `cliente-seleccion-platos-vacio-desktop` | F | `2101:1767` | `2101:1768` | 1440 × 730 | 12 |
| `admin-carta-mobile` | G | `2102:1722` | `2102:1723` | 375 × 812 | 14 |
| `cliente-seleccion-platos-mobile` | G | `2102:1817` | `2102:1818` | 375 × 812 | 9 |
| `admin-reportes-mobile` | G | `2102:1901` | `2102:1902` | 375 × 812 | 13 |

Cada celda es una `SECTION` con el frame de pantalla y, debajo, la anotación de decisión (borde discontinuo, prefijo «Anotación · ») y la tarjeta de especificación de 720 con objetivo, rol, estados cubiertos, decisión de usabilidad y reglas marcadas. La estructura es la que el cableado de T6 necesita: `SECTION` de región → `SECTION` de celda → frame de pantalla hijo directo.

## Reutilización del kit

Todo lo construido usa instancias y variables: `Sidebar` (`activo=carta` / `activo=reportes`), `Navbar`, `Button`, `Input`, `Select`, `Badge`, `Chip`, `DishCard`, `Counter`, `CartRow`, `KpiCard`, `ReservationRow`, `EmptyState`, `Skeleton`, `Switch`. Cero hex sueltos: el 100 % de los paints viene de las colecciones `marca` y `estado`.

## Defectos encontrados y corregidos (siete clases)

1. **`layoutSizingVertical='AUTO'` no existe** (es `'HUG'`). Dos pantallas fallaron antes de crear nada.
2. **Las `SECTION` no tienen sizing modes**: no se les puede poner `counterAxisSizingMode`; se dimensionan con `resize()` después de ubicar a los hijos.
3. **`figma.loadAllPagesAsync()` no está soportada** y `figma.root.findOne` no ve los nodos de una página que no se cargó. Las instancias del kit se resuelven por **ID de nodo** con `getNodeByIdAsync`, no por nombre.
4. **Pantallas verticales con el sizing invertido**: `primaryAxisSizingMode='FIXED'` en un frame VERTICAL dejó las dos pantallas de cliente en 100 px de alto. Corregido a `primary='AUTO'` y `counter='FIXED'` con `resize(1440, …)`.
5. **Las variants nuevas del `Sidebar` heredaron el texto blanco del ítem activo** y `Mesas` y `Reportes` se veían en blanco sobre blanco. Se copiaron los fills de texto del ítem activo y del ítem inactivo de la variant original y se aplicaron a los seis ítems de cada variant nueva.
6. **Copy heredado de componentes del kit en pantallas nuevas**: el `Input` traía`Nombre completo` / «Aparece en la confirmación al cliente» y el `Select` traía `Hora` / «2 mesas libres a esta hora». Se ocultan en la instancia y se pone el label propio. El `EmptyState` traía un `Button` «Elige un turno» que se ocultó en las tres pantallas que lo usan.
7. **Desborde de cifras en mobile**: los `KpiCard` de 300 de ancho no entran en dos columnas de 375 con la cifra `41 % · 78 %`. Se acortaron los valores (`41 %`, `3`) y el resto pasó al subtítulo; la lista del día bajó a dos filas.

## Verificación hecha

- Captura e inspección propia de las trece pantallas. Cinco frames de estado: carta vacía, carta cargando, validación del formulario, reportes vacío y búsqueda sin resultados.
- Contraste: no hay colores nuevos; todo usa los tokens de v1 ya medidos (texto 17.67:1, secundario 6.16:1, blanco sobre acción 5.87:1, texto sobre acento 9.05:1). El amarillo no lleva texto blanco.
- Targets: `Button` 48, `Counter` y celdas de contador 44, fila del `Switch` en mobile 72, `Chip` 40 con área táctil de fila.
- Ningún estado depende solo del color: agotado = badge + precio atenuado + acción deshabilitada; no-show = cifra + porcentaje + badge `Revisar`; `Switch` siempre con etiqueta al lado.
- v1 intacta: las regiones A, B y C conservan sus celdas y el conteo de nodos con reacciones no cambió.

## Lo que queda explícitamente pendiente

1. **Cableado (T6)**: ninguna de las 13 pantallas tiene reacciones todavía. La alcanzabilidad de los flujos nuevos no está verificada y no se declara. Las regiones ya tienen la estructura que `NAVIGATE` necesita.
2. **Huecos de properties del kit: cerrados después de esta fase.** `DishCard` ahora expone `Categoria` y `Descripcion` (bindeadas en las 4 variants `vista=tarjeta`) y `ReservationRow` expone `Personas` y `Mesa` (bindeadas en sus 3 variants). Los valores por defecto son los textos que ya mostraban, así que **ninguna pantalla de v1 cambia**. Las seis tarjetas del cliente y las seis filas del reporte ya tienen su copy propio. Se sumó además el wrap de nombre y descripción en la tarjeta: sin eso, en la grilla de tres columnas el texto se recortaba.
3. **`BarChart` es de 720 de ancho** y no tiene variant compacta: en mobile se reemplazó por un bloque con las dos cifras y su etiqueta. Falta la variant `vista=fila` o `tamano=compacto`.
4. **La pantalla de reserva y la confirmación siguen congeladas** (S7) hasta que R1 cierre.
5. **`ReservationRow` sigue mostrando la misma fecha y el mismo teléfono en las seis filas** (`24/10`, `+51 987 654 321`): son textos sin property, y para el reporte no son datos que cambien la decisión. Si R2 los necesita, se agregan como `Fecha` y `Telefono`.
