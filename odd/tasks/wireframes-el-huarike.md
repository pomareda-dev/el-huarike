# Wireframes El Huarike — bosquejo de baja fidelidad en Figma

Archivo Figma: `nWFc4HQymabI4U34OmxCKz` (El-Huarike-Wireframe). Alcance: solo bosquejo wireframe (grises), no diseño final.

## Specs

- **S1.** "Crea el bosquejo wireframe según lo solicitado en la rubrica @docs/rubrica-parcial-interfaces-2.md y siguiendo lo señalado en el primer entregable @docs/entregable-1-wireframes-y-prototipos-figma.md usando em mcp de Figma."
- **S2.** "Recuerda que es un bosquejo, no el diseño final." → wireframes en escala de grises, sin color ni imágenes; sin UI Kit pulido ni prototipo interactivo en esta entrega.
- **S3.** "Trabaja aquí: https://www.figma.com/design/nWFc4HQymabI4U34OmxCKz/El-Huarike-Wireframe?node-id=0-1" → `fileKey = nWFc4HQymabI4U34OmxCKz`, `node-id = 0:1`.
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
| T4 | S7,S8 | Wireframes desktop restantes: formulario (3), calendario (3), detalle (1), disponibilidad (3), mesas (3), estados (1), confirmación (1) | inline (MCP) | bloqueado: límite MCP Figma Starter |
| T5 | S7,S8 | Wireframes mobile: 9 pantallas + estados clave | inline (MCP) | bloqueado: límite MCP Figma Starter |
| T6 | S9,S10 | Mapa de navegación, user flows por rol y anotaciones R1–R6 | inline (MCP) | bloqueado: límite MCP Figma Starter |
| T7 | S1,S4 | Páginas 02 y 03 con alcance pendiente documentado | inline (MCP) | bloqueado: límite MCP Figma Starter |
| T8 | S1,S2 | Verificación visual (screenshots) y autocorrección | inline (MCP) | bloqueado: límite MCP Figma Starter |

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
