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
- **L14.** T6 cerrado: región B (x=1600, 1500 de ancho) con 8 pantallas en 7 celdas — `admin-login-desktop` (`2056:291`), `admin-reservas-lista-desktop` (`2056:1138`), `admin-calendario-desktop` (`2056:1664`), `admin-reserva-nueva-desktop` (`2056:1895`), `admin-reserva-detalle-desktop` (`2056:2765`), `admin-mesas-desktop` (`2056:3316`), `admin-estado-vacio-desktop` (`2056:3822`), `admin-estado-error-desktop` (`2056:3836`). 125 instancias, 32 Button sin label vacío, 8 instancias con `estado=foco`.
- **L15.** Dos defectos del kit corregidos a raíz del reporte del worker admin, ambos de accesibilidad o de forma: (1) la variant `estado=foco` del Button usaba un stroke INSIDE del mismo color que el relleno y no se veía como anillo, así que ahora lleva dos halos `DROP_SHADOW` de radio 0 — blanco con spread 3 y `accion` con spread 5 — que dan anillo con separación; (2) el campo del `Select` medía 128 de alto (174 la variante) por un sizing heredado, y se fijó a 50 (96 la variante), con lo que queda igualado al `Input`. Revalidado por captura: `admin-reserva-nueva-desktop` sigue sin huecos (904 px de alto, selects de 96).
- **L16.** Rebanada de revisión: los commits `f873170`, `7f01c22` y `8758afd` forman la primera rebanada (422 líneas); la siguiente unidad de trabajo abre rebanada nueva.
- **L17.** Cableado delegado para admin y mobile (tarea `mvosbpiy-5-ao30`) mientras termina la región A: navegación por sidebar y tab bar, M1–M6, condicionales y dos frames de overlay en la región D (x=4800). La región A se cablea cuando termine su worker.
- **L18.** T5 cerrado: región A (`2056:1160`, 6 celdas de 1500) con `cliente-login-desktop` (`2056:1686`, 1440×900), `cliente-disponibilidad-desktop` (`2056:2941`, 1440×1005), `cliente-reserva-nueva-desktop` (`2057:582`, 1440×970), `cliente-confirmacion-desktop` (`2057:867`, 1440×900), `cliente-mis-reservas-desktop` (`2058:618`, 1440×900) y `cliente-alta-demanda-desktop` (`2058:895`, 1440×900). Las 24 pantallas del alcance están construidas.
- **L19.** Corrección de accesibilidad sobre el toast de `cliente-confirmacion-desktop` (`2057:918`): la acción «Deshacer» era un texto suelto de menos de 44 de alto, y se reemplazó por una instancia de `Button` fantasma de 44 con el label en `marca/acento` (contraste ~6.7:1 sobre el azul del toast, contra 2.2:1 si quedaba en `marca/accion`).
- **L20.** Decisión de diseño registrada: las pantallas del cliente no usan el `Select` del kit porque fecha y personas se resuelven con `Chip` —patrón más rápido en mobile y consistente con el wireframe—; el patrón de menú desplegable se demuestra en los formularios del panel admin. No se fuerza el `Select` en el flujo del cliente.
- **L21.** Handoff a React escrito en `prototipo-handoff-react.md` (T11): tabla componente Figma → componente React con props, tokens Figma → custom properties CSS, 13 rutas con su vista, y el contrato de estado con los 10 nombres de la colección `prototipo`. Incluye el conflicto detectado en `App.jsx` (el sitio público expone `/servicios` y `/nosotros`, que no coinciden con Carta/Promociones del wireframe): se resuelve en el entregable 3, no acá.
- **L22.** Segunda rebanada de revisión abierta en este punto: evidencia de región A, corrección del toast y handoff.
- **L23.** Restricción medida de la API, encontrada al cablear: `setReactionsAsync` con `NAVIGATE` **solo acepta destinos que sean frames de nivel superior de la página o hijos directos de una SECTION**. Con las pantallas anidadas en página → frame de región → frame de celda → frame de pantalla, el destino se rechaza ("destinations must be a different top-level frame on the same page"). Probes confirmados: `SECTION → FRAME` aceptado, `SECTION → SECTION → FRAME` rechazado. Decisión: convertir regiones y celdas a `SECTION` preservando coordenadas absolutas, en las tres regiones, en lugar de aplanar las pantallas a nivel de página (aplanar habría separado las pantallas de su etiqueta y su tarjeta de especificación, que son evidencia de C1). También se autorizó crear dos frames que faltaban para cerrar C4: `admin-calendario-cargando-desktop` (M5, skeleton) y `admin-calendario-noviembre-desktop` (M6, cambio de mes).
- **L24.** Hallazgo de contenido: las pantallas de admin no tienen nodo "Salir", a diferencia de lo que asumía la especificación de interacciones. El cierre de sesión se cablea sobre el bloque de usuario del sidebar y así queda documentado.
- **L25.** Cableado reanudado en la tarea `mvosqu2z-6-65nj` con la conversión a sections y las ~120 reacciones de navegación restantes.
- **L26.** T8 cerrado y verificado por lectura propia: **160 reacciones** en la página, **4 beginning points** fijados por API (`cliente-disponibilidad-desktop` `2056:2941`, `admin-login-desktop` `2056:291`, `cliente-login-mobile` `2056:438`, `admin-reservas-lista-mobile` `2056:2348`) y **27 de 27 pantallas alcanzables** según el recorrido del worker. Regiones convertidas: A = SECTION `2062:653`, B = `2062:660`, C = `2062:668`, con las 16 celdas también como secciones; las coordenadas absolutas de las 23 pantallas se conservaron. Dos frames nuevos por C4: `admin-calendario-cargando-desktop` (`2062:851`, M5 con 9 reacciones) y `admin-calendario-noviembre-desktop` (`2062:1345`, M6 con 16). Overlays: `overlay-toast-exito` (`2059:802`, 420×90) y `overlay-modal-cancelar` (`2059:813`, 560×340).
- **L27.** Límites de la API confirmados durante el cableado, y cómo se resolvió cada uno: `NAVIGATE` no acepta frames anidados a dos niveles de FRAME (secciones); `CHANGE_TO` entre frames distintos no está permitido (M5/M6 usan `NAVIGATE` con Smart Animate); `ON_DRAG` con varias acciones se rechaza (el arrastre navega y la variable la fijan lasflechas); y no existe auto-navegación, así que 9 ítems de sidebar y tab bar que apuntan a su propia pantalla quedan inertes.
- **L28.** T10 cerrado: página `04 Pruebas` (`2048:3`) con el documento `00 · Pruebas y verificación` (`2065:2`, 1440×2858) que registra contraste medido, las 6 microinteracciones con su frame, la tabla de los 4 flujos, R1–R6, el checklist manual y una sección explícita de pendientes. Nada se declara hecho sin verificación.
- **L29.** Estado del alcance declarado en S2: 24 pantallas pedidas + 2 de estado para M5/M6 = 27 frames de pantalla. El sitio público sigue fuera del prototipo, como se acordó.
- **L30.** Rama publicada y PR abierto: `feature/prototipo-alta-fidelidad` empujada a `origin` y PR **#6** (https://github.com/pomareda-dev/examen-interfaces-2/pull/6) contra `main`. El push por SSH falló por falta de llave en el entorno (`Permission denied (publickey)`); se resolvió con `gh auth setup-git` y push por HTTPS, sin cambiar el remoto configurado.
- **L31.** Secuencia acordada con el usuario para lo que sigue: (1) PR de v1, (2) **R1 de usabilidad sobre v1 antes de tocar la pantalla de reserva**, (3) rama nueva con los tres requerimientos nuevos —carta editable, selección de platos dentro de la reserva y reportes con KPI—, (4) R2 sobre v2, (5) informe del entregable 2 con comparativa R1/R2, (6) React alineado. Razón del punto 2: el entregable 2 exige dos rondas con ≥5 participantes y R1 sobre v1; si v2 modifica la reserva antes de medir, se pierde la trazabilidad hallazgo → cambio que sostiene C3.
- **L32.** Decisiones de alcance de la próxima feature: solo Figma en esta etapa (React después del informe); modelo de plato simple (nombre, categoría, precio, descripción, disponibilidad, foto), sin variantes ni costos; reportes en versión mínima con 4 KPI de hoy (reservas, comensales, ocupación por turno, no-show) más el listado de reservas del día. Los 10 KPI propuestos quedan como evolución posterior.
