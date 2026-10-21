# Wireframes El Huarike — bosquejo de baja fidelidad en Figma

Archivo Figma: `Hyig90ji56hAW0vmwhYuD5` (El-Huarike-Wireframe - Copy, team Education). Alcance: solo bosquejo wireframe (grises), no diseño final.

## Specs

- **S1.** "Crea el bosquejo wireframe según lo solicitado en la rubrica @docs/rubrica-parcial-interfaces-2.md y siguiendo lo señalado en el primer entregable @docs/entregable-1-wireframes-y-prototipos-figma.md usando em mcp de Figma."
- **S2.** "Recuerda que es un bosquejo, no el diseño final." → wireframes en escala de grises, sin color ni imágenes; sin UI Kit pulido ni prototipo interactivo en esta entrega.
- **S3.** "Trabaja aquí: https://www.figma.com/design/Hyig90ji56hAW0vmwhYuD5" → `fileKey = Hyig90ji56hAW0vmwhYuD5`, página `01 Wireframes` = `7:4`, lienzo `11:2`. (Original: `nWFc4HQymabI4U34OmxCKz`, cuenta Starter; el archivo se duplicó al team Education.)
- **S4.** Organización del archivo (entregable 1): 5 páginas con nombres exactos `00 Fundaciones`, `01 Wireframes`, `02 UI Kit`, `03 Prototipo`, `04 Pruebas`.
- **S5.** Convención de nombres `<rol>-<pantalla>-<variante>` (ej. `cliente-reserva-nueva-desktop`). Cada frame tiene descripción con objetivo, rol, estados cubiertos y decisión de usabilidad aplicada.
- **S6.** Grid de 8 pt; espaciados derivados de 8/16/24/32/48; wireframes en escala de grises, sin color ni imágenes.
- **S7.** Cobertura del inventario (9 pantallas) en desktop **y** mobile: login, listado de reservas, formulario de nueva reserva, calendario interactivo, detalle/confirmación, disponibilidad del cliente, gestión de mesas, estados de error/vacío, confirmación con toast.
- **S8.** Estados por pantalla relevante: vacío, cargando, error, éxito, alta demanda.
- **S9.** Las 6 reglas de usabilidad marcadas y rastreables en el wireframe (visibilidad de estado, prevención de errores, reconocimiento antes que recuerdo, consistencia, control y libertad, recuperación de errores).
- **S10.** Mapa de navegación completo y un user flow por rol (administrador y cliente).

## Tasks

| ID | Spec | Tarea | Ruta | Estado |
|---|---|---|---|---|
| T1 | S3,S4 | Páginas de la convención (3 por límite del plan) + fondo de página | inline (MCP) | hecho |
| T2 | S5,S6 | Fundaciones: 4 colecciones de variables, 8 estilos de texto, 1 de efecto, grid, convención, R1–R6, accesibilidad | inline (MCP) | hecho |
| T3 | S7,S8 | Wireframes desktop: login (3) + listado de reservas (5) | inline (MCP) | hecho |
| T4 | S7,S8 | Wireframes desktop restantes: formulario (3), calendario (3), detalle (2), disponibilidad (3), mesas (3), estados (1), confirmación (1) | inline (MCP) | hecho |
| T5 | S7,S8 | Wireframes mobile: 18 frames (login 2, disponibilidad 4, reserva 2, confirmación, admin 8, estados) | inline (MCP) | hecho |
| T6 | S9,S10 | Mapa de navegación con 16 flechas + user flow administrador + user flow cliente | inline (MCP) | hecho |
| T7 | S1,S4 | Página 02 con alcance pendiente documentado | inline (MCP) | hecho |
| T8 | S1,S2 | Verificación visual por fila y autocorrección | inline (MCP) | hecho |

Documento compañero: `wireframes-el-huarike-pantallas.md` contiene la hoja de ejecución pantalla por pantalla (estructura, copy, estados, anotaciones y spec card de los 34 frames faltantes, más el mapa de navegación y los user flows). Ejecutar desde ahí, sin decisiones nuevas.

## Estado actual (2026-10-19)

Hecho en el archivo:

- 3 páginas: `00 Fundaciones`, `01 Wireframes`, `02 UI Kit · Prototipo · Pruebas` (Figma Starter permite 3 páginas, no 5).
- `00 Fundaciones`: documento con 8 secciones — variables de color (10 grises + 12 tokens semánticos), estilos de texto (8), espaciado 8–80, radios 0–999, bordes 1–2, grid desktop 12 col / mobile 4 col, convención `<rol>-<pantalla>-<variante>`, tabla R1–R6, accesibilidad (contraste, targets 44, foco, no-color-only).
- `01 Wireframes`: `comun-login-desktop` (+`-error`, `-cargando`) y `admin-reservas-lista-desktop` (+`-cargando`, `-vacio`, `-error`, `-alta-demanda`), cada frame con tarjeta de especificación (objetivo, rol, estados, decisión, reglas) y anotaciones R1/R2/R3/R6.
- Shell de administrador reutilizable (topbar 72, sidebar 240, área principal) y DSL de wireframe (botón, campo, badge, chip, card, skeleton, anotación, spec card) validado visualmente.

Pendiente de construir en Figma (mismo DSL, sin decisiones nuevas):

- Desktop: `admin-reserva-nueva-desktop` (base/error/duplicado), `admin-calendario-desktop` (base/cargando/alta-demanda), `admin-reserva-detalle-desktop`, `cliente-disponibilidad-desktop` (base/vacio/alta-demanda), `admin-mesas-desktop` (base/vacio/error), `comun-estados-desktop`, `comun-confirmacion-desktop` (éxito + toast).
- Mobile 375×812 con shell propio (header 56, tab bar 64): las 9 pantallas del inventario + estados clave.
- `01 Wireframes`: mapa de navegación, user flow administrador y user flow cliente.
- `02 UI Kit · Prototipo · Pruebas`: nota de alcance pendiente.
- Verificación visual final de todas las filas.

## Log

- **L1.** Pedido del usuario (verbatim arriba en S1–S3). Pidió explícitamente bosquejo, no diseño final, y trabajar sobre el archivo Figma indicado vía MCP.
- **L2.** Inspección del archivo: 1 página (`Page 1`, id `0:1`), 0 variables locales, 0 estilos, 0 nodos. Se construye desde cero.
- **L3.** Decisión: se crean las páginas de la convención; `00 Fundaciones` y `01 Wireframes` se entregan completas; la página de UI Kit/Prototipo/Pruebas queda con nota de alcance pendiente (el usuario pidió bosquejo).
- **L4.** El plan Figma es Starter: `figma.createPage()` falla a partir de la cuarta página ("The Starter plan only comes with 3 pages"). Se adapta S4 a 3 páginas con secciones internas; no bloquea el bosquejo.
- **L5.** Bug corregido: `resize()` sobre un frame con auto layout fija ambos ejes y colapsa el contenido (el formulario de login quedaba en 10 px). Se agrega `hugV()` y se restaura el hug tras redimensionar; además las filas de tabla necesitan `layoutSizingHorizontal = 'FILL'` explícito o se recortan (botones de paginación invisibles).
- **L6.** Bloqueo externo: el MCP de Figma devuelve `Figma MCP tool call limit on the Starter plan` después de ~10 llamadas. Según la documentación de Figma, en Starter el límite se reinicia mensualmente y no se pueden comprar llamadas extra; la única vía es actualizar el plan (Professional: 200 por día / 10 por minuto) o usar el plan Education. Sin MCP no se puede seguir escribiendo en Figma, así que T4–T8 quedan bloqueadas hasta que el usuario decida.
- **L7.** El usuario pidió preparar el contenido de las pantallas pendientes mientras se habilita el cupo. Se creó `wireframes-el-huarike-pantallas.md`: contrato técnico del DSL, lecciones de los bugs ya corregidos, especificación de los 16 frames desktop y 18 mobile faltantes, mapa de navegación con los dos user flows, nota de alcance para la página 02 y checklist de cierre. Nada de eso pudo escribirse en Figma: queda listo para ejecutar cuando vuelva el MCP.

- **L8.** Migración al plan Education completada por el usuario: cuenta `iv42302032@idat.pe`, team `Alexander` (`tier: student`, `seat: Full`). El archivo se duplicó al team nuevo con la URL https://www.figma.com/design/Hyig90ji56hAW0vmwhYuD5 → **nuevo `fileKey` `Hyig90ji56hAW0vmwhYuD5`**. Verificado: los IDs de página se conservan (`0:1`, `7:4`, `7:5`), también el lienzo (`11:2`), las 4 colecciones de variables, los 8 estilos y los 8 frames existentes; crear una cuarta página funciona, así que desapareció el tope de 3 páginas y el cupo MCP pasó a 200/día.
- **L9.** La copia conserva el contenido pero el orden de los hijos del lienzo quedó alterado (la fila de pantallas aparece antes de su cabecera en Autenticación); se revisa y corrige antes de cerrar.

- **L10.** Con el team Education (`seat: Full`, `tier: student`) y el archivo duplicado, se retomó la construcción: 24 frames desktop + 18 mobile, cada uno con tarjeta de especificación (objetivo, rol, estados, decisión, reglas), mapa de navegación con 16 flechas, dos user flows y nota de alcance en la página 02.
- **L11.** Correcciones aplicadas en la construcción: formulario de nueva reserva compactado para caber en 1024 (había desborde); `kv()` necesita ancho fijo en la fila o el spacer `FILL` recorta el valor; badges de las cards de mesa recortados por el mismo motivo; el estado duplicado movió su aviso al resumen (el aviso dentro del formulario desbordaba la altura); celdas del calendario pasaron a mostrar "12/12 · Alta" en vez de un texto extra que se salía del borde; el mapa se rehizo porque un filtro por coordenadas borró tres nodos y las flechas del cliente.
- **L12.** En mobile las anotaciones de reglas van **debajo del frame** (tira con borde discontinuo dentro de la celda), no encima: el contenido ocupa los 812 px y cualquier callout flotante tapaba botones o la tab bar.
