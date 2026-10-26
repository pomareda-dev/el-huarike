# Prototipo de alta fidelidad El Huarike — app de reservas

Feature branch `feature/prototipo-alta-fidelidad`. Archivo Figma `Hyig90ji56hAW0vmwhYuD5`. Objetivo: convertir los wireframes existentes en un prototipo interactivo de alta fidelidad que alcance **Sobresaliente (4/4)** en C1, C2 y C4 de `docs/rubrica-parcial-interfaces-2.md`, con C3 alimentado desde la página `04 Pruebas`.

## Specs

- **S1.** "Ahora necesito crear los prototipos a partir del wireframe ya hecho. Cómo se debe de hacer? Qué dice la rúbrica? Se van a crear nuevas páginas en el Figma? Hazme todas las preguntas necesarias para completar esta tarea." — el prototipo se construye **sobre** los wireframes ya hechos, no los reemplaza.
- **S2.** Alcance elegido: "App de reservas: admin + cliente, desktop y mobile" — las 9 pantallas del inventario del entregable 1 en ambos viewports. El sitio público queda en wireframe.
- **S3.** Identidad: "Propuesta marina nueva", dirección **Mar y ají amarillo**, con los valores textuales de la opción elegida: primario/tinta `#0B2E4F`, acción (CTA) `#1668A8`, acento (badges, highlights) `#E9B10B`, fondo/superficie `#F7F9FB` / `#FFFFFF`, texto/secundario `#0A1A26` / `#52646F`. Tipografía "Fraunces (títulos) + Inter (UI)". Regla de contraste declarada en la opción: "El amarillo nunca lleva texto blanco (contraste insuficiente): solo relleno con texto `#0A1A26`."
- **S4.** Imágenes: "Placeholders de marca sin foto" — bloques art-dirigidos (color plano + retícula + nombre del plato + etiqueta de categoría), cada imagen como **un solo nodo con image fill** para poder cambiarse por `imageHash` sin tocar el layout.
- **S5.** Plazo: "Esta semana" → desktop completo, mobile completo, UI Kit solo con los componentes que el prototipo usa, y las 6 microinteracciones obligatorias (son las que sostienen el 4 en C4).
- **S6.** Copy: "Español peruano neutro: 'Elige', 'Confirma'" — se normalizan los textos voseados de los wireframes ("Elegí", "Confirmá") al pasar al prototipo.
- **S7.** Mobile: "Las 9 pantallas completas" en 375.
- **S8.** Páginas de Figma: la convención del entregable 1 exige `00 Fundaciones`, `01 Wireframes`, `02 UI Kit`, `03 Prototipo`, `04 Pruebas`. `01 Wireframes` **no se modifica**: es la evidencia de C1. Los frames de alta fidelidad son nuevos.
- **S9.** Rúbrica C2 Sobresaliente: "Construye un prototipo interactivo fluido y visualmente atractivo, simulando una aplicación real con transiciones dinámicas, microinteracciones y navegación avanzada".
- **S10.** Rúbrica C4 Sobresaliente: "[I]mplementa interacciones creativas y adaptables, integrando microinteracciones detalladas y gestos intuitivos para una navegación fluida y profesional."
- **S11.** Requisitos operativos del entregable 1: Beginning point definido; Smart Animate con ease-out `cubic-bezier(.2,.8,.2,1)` y 150–300 ms; overlays/modales; `scroll to`; `drag`/swipe; condicionales con variables `mesSeleccionado`, `estaLogueado`, `mesDisponible`; las 6 microinteracciones (feedback de botón, validación en vivo, chip de disponibilidad, toast con auto-cierre, skeleton de carga, cambio de mes); contraste ≥ 4.5:1 texto y ≥ 3:1 componentes; targets ≥ 44×44 en mobile; foco visible como variant; ningún estado depende solo del color; anotaciones de accesibilidad; Dev Mode legible.
- **S12.** Handoff (C5): nombres de componentes y tokens del UI Kit idénticos a los componentes React del entregable 3.
- **S13.** Entrega: rama local con commits por unidad de trabajo; push y PR quedan a decisión del usuario.

## Plan de ejecución

| ID | Spec | Tarea |
| --- | --- | --- |
| T1 | S8 | Páginas: renombrar `7:5` a `02 UI Kit`, crear `03 Prototipo` y `04 Pruebas`; verificar disponibilidad de Fraunces e Inter — **hecho** |
| T2 | S3 | Fundaciones de marca: colecciones `marca`/`estado`/`prototipo`, 12 estilos `display/*`+`ui/*`, 4 elevaciones y tablero visible — **hecho** |
| T3 | S3,S12 | UI Kit primitivos: 20 iconos, Button (16 variants), Input, Select, Badge, Chip — **hecho** |
| T4 | S3,S12 | UI Kit compuestos: TimeSlot, CalendarCell, Toast, ReservationRow, EmptyState, Skeleton, Modal, Navbar, Sidebar |
| T5 | S2,S6 | Prototipo desktop · cliente: login, disponibilidad, nueva reserva, confirmación + toast |
| T6 | S2,S6 | Prototipo desktop · admin: login, lista, calendario, nueva reserva, detalle, mesas, estados vacío/error/alta demanda |
| T7 | S7 | Prototipo mobile 375: las 9 pantallas con shell propio |
| T8 | S9,S10,S11 | Cableado por `setReactionsAsync`: navegación, Smart Animate, overlays, scroll to, drag/swipe, condicionales y las 6 microinteracciones |
| T9 | S11 | Ajustes que la API no expone (posición/fondo de overlay, Beginning point, dispositivo de presentación) + checklist para el usuario |
| T10 | S11 | `04 Pruebas`: contraste, targets, foco, no-color-only, capturas de transiciones y condicionales, enlace verificado en ventana privada |
| T11 | S12 | Dev Mode legible y naming alineado con React |

## Identidad (tokens)

```text
marca/primario    #0B2E4F   texto sobre superficie clara, bandas, sidebar
marca/accion      #1668A8   CTA primario
marca/acento      #E9B10B   badges y highlights; nunca con texto blanco
marca/fondo       #F7F9FB   fondo de página
marca/superficie  #FFFFFF   cards
marca/texto       #0A1A26
marca/secundario  #52646F
```

Tipografía: `Fraunces` (display: hero, título de página, título de sección) + `Inter` (UI: cuerpo, etiquetas, botones, tablas). Verificar ambas con `figma.listAvailableFontsAsync()` antes de crear los estilos; si Fraunces no está disponible, se informa y se sustituye por la serif geométrica disponible más cercana, sin decidirlo en silencio.

## Límites técnicos conocidos

- `overlayPositionType` y `overlayBackground` son **solo lectura** en la API → se ajustan a mano en Figma (T9).
- El "Beginning point" y el dispositivo de "Presentar" no son escribibles por API → ajuste manual documentado.
- `use_figma` no descarga URLs: cualquier imagen entra por `upload_assets`. Con S4 no hace falta subir assets.
- `node.query()` no acepta nombres con acentos → usar `findAll` por `name.indexOf(...)`.
- Todo hijo que deba ocupar el ancho necesita `layoutSizingHorizontal='FILL'` **después** de `appendChild`.
- `resize()` fija ambos ejes: restaurar hug después de redimensionar.

## Log

- **L1.** Pedido del usuario, verbatim en S1.
- **L2.** Respuesta de arquitectura entregada: la rúbrica puntúa C2 (4) + C4 (4) + C3 (4) con este entregable; el prototipo de alta fidelidad va sobre UI Kit, no sobre los frames grises; el cableado se hace por Plugin API (`setReactionsAsync`, `SMART_ANIMATE`, `SET_VARIABLE`, `CONDITIONAL`, `ON_DRAG`, `AFTER_TIMEOUT`), con 3–4 ajustes manuales inevitables.
- **L3.** Decisiones del usuario a las seis preguntas: alcance (S2), identidad (S3), imágenes (S4), plazo (S5), copy (S6), mobile (S7).
- **L4.** Aviso asumido y registrado: sin fotos, el "visualmente atractivo" de C2 se sostiene con composición, color y tipografía; los placeholders son art-dirigidos y reemplazables por `imageHash`. El usuario eligió esa opción después del aviso.
- **L5.** Rama `feature/prototipo-alta-fidelidad` creada desde `main`. Sin push ni PR.
- **L6.** T1 hecho: `7:5` renombrada a `02 UI Kit`; `03 Prototipo` = `2048:2`; `04 Pruebas` = `2048:3`. Fraunces (12 estilos) e Inter (18 estilos) disponibles; no existe Fraunces Medium, se usa SemiBold y Bold.
- **L7.** T2 hecho. Colecciones: `marca` (`VariableCollectionId:2049:71`, 15 tokens), `estado` (`2049:87`, 8), `prototipo` (`2049:96`, 10 variables para condicionales). Estilos `display/*` (4) y `ui/*` (8); `elevacion/1..overlay` (4). Tablero visible `00 · Fundaciones de marca` = `2050:2` (1440×1730) en `02 UI Kit`. Contraste verificado por cálculo: texto 17.67:1, secundario 6.16:1 en blanco y 5.83:1 sobre fondo, blanco sobre acción 5.87:1, texto sobre acento 9.05:1, borde fuerte 3.80:1 (el borde `#8A99A3` se descartó por 2.93:1).
- **L8.** T3 hecho. Kit `2053:2` (1440×2024): 20 iconos, `Button` (`2053:234`, 16 variants), `Input` (`2053:258`, 4), `Select` (`2053:289`, 3), `Badge` (`2053:303`, 5), `Chip` (`2053:313`, 3). Tres bugs de API corregidos: `componentPropertyReferences` solo se puede asignar cuando el nodo ya está dentro del componente; un variant con `primaryAxisSizingMode='FIXED'` colapsa a 10 px y hay que pasarlo a AUTO; y un COMPONENT_SET necesita `layoutWrap='WRAP'` con ancho fijo para que las variants se vean en grilla en lugar de recortarse en una fila.
- **L9.** Contrato de construcción escrito en `prototipo-dsl.md`: prólogo JS copiable, tokens, nombres de íconos y component sets, regiones del lienzo (A cliente x=0, B admin x=1600, C mobile x=3200) y reglas de copy en español peruano neutro.
- **L10.** Delegación en background de T4 (compuestos) y de las tres regiones de pantallas a `gentle-ai-worker`: tareas `mvorrmvh-1-o47r` (compuestos), `mvorrmvl-2-19kb` (cliente desktop), `mvorrmvm-3-ivdo` (admin desktop), `mvorrmvn-4-q0y3` (mobile). Cada una escribe su evidencia en `odd/tasks/evidencia/`.
- **L11.** T4 cerrado: bloque `02 · Compuestos` = `2055:90` (1248×3034) con `TimeSlot` (`2055:103`, 3 variants), `CalendarCell` (`2055:125`, 6), `Toast` (`2056:188`, 4), `ReservationRow` (`2056:276`, 3), `Navbar` (`2056:793`, 2), `Sidebar` (`2056:914`, 4) y los simples `EmptyState` (`2056:280`), `Skeleton` (`2056:403`), `Modal` (`2056:411`). Desvíos aceptados: el `Navbar` mide 1440 y no entra en un set de 1248 con wrap, así que quedó VERTICAL centrado con `clipsContent=false`; y `Toast`, `CalendarCell` y `Navbar` no exponen properties de texto porque el copy cambia por variant y es la pista no cromática del estado. Verificado por captura propia: 9 sub-bloques, variants en grilla, sin texto recortado.
- **L12.** T7 cerrado: región C (`2056:437`, 420×12 671) con 9 celdas y sus 9 frames de 375×812: `cliente-login-mobile` (`2056:438`), `cliente-disponibilidad-mobile` (`2056:521`), `cliente-reserva-nueva-mobile` (`2056:653`), `cliente-confirmacion-mobile` (`2056:2163`), `cliente-mis-reservas-mobile` (`2056:2252`), `admin-reservas-lista-mobile` (`2056:2348`), `admin-calendario-mobile` (`2056:3338`), `admin-mesas-mobile` (`2056:3569`), `admin-estado-vacio-mobile` (`2056:3721`). Riesgo registrado: `admin-reservas-lista-mobile` (666/692) y `admin-calendario-mobile` (676/692) están cerca del alto disponible, un texto más largo recortaría. Spot check propio sobre disponibilidad: chips de fecha, franjas con leyenda textual para las no disponibles y targets de 44.
- **L13.** Especificación de interacciones escrita en `prototipo-interacciones.md`: beginning point `cliente-disponibilidad-desktop`, dos flujos, 3 condicionales con las variables de `prototipo`, las 6 microinteracciones, gestos y los 4 ajustes manuales que la API no expone.
