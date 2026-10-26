# Prototipo El Huarike — especificación de interacciones (T8 y T9)

Hoja de ejecución del cableado. Se aplica cuando los frames de `03 Prototipo` (`2048:2`) existan. Nada acá se decide en el momento: se ejecuta.

## 0. Reglas técnicas

- **Restricción de destino (medida, no supuesta):** en `NAVIGATE`, Figma solo acepta como destino un **frame de nivel superior de la página** o un **hijo directo de una SECTION**. Un frame anidado a dos niveles de FRAME se rechaza con "destinations must be a different top-level frame on the same page". Por eso las regiones y las celdas del lienzo son `SECTION` y cada pantalla cuelga directo de la sección de su celda. Si alguien vuelve a envolver una pantalla en un frame, todas las reacciones que la apuntan se rompen.
- API: `await nodo.setReactionsAsync([{ trigger, actions }])`. Reemplaza **todas** las reacciones del nodo: leer `nodo.reactions`, clonar, mutar y volver a escribir cuando se agregue una segunda interacción al mismo nodo.
- Transición por defecto: `{ type:'SMART_ANIMATE', easing:{ type:'CUSTOM_CUBIC_BEZIER', easingFunctionCubicBezier:{ x1:0.2, y1:0.8, x2:0.2, y2:1 } }, duration:0.24 }`. Duraciones permitidas: 0.15–0.30 s. Overlays y toasts: `0.20`. Cambio de mes: `0.24`. Presión de botón: `0.15`.
- Triggers disponibles: `ON_CLICK`, `ON_DRAG`, `ON_PRESS`, `ON_HOVER`, `AFTER_TIMEOUT`, `ON_KEY_DOWN`.
- Acciones: `{ type:'NODE', destinationId, navigation:'NAVIGATE'|'OVERLAY'|'SCROLL_TO'|'CHANGE_TO'|'SWAP', transition }`, `{ type:'SET_VARIABLE', variableId, variableValue:{ type, resolvedType, value } }`, `{ type:'CONDITIONAL', conditionalBlocks }`, `{ type:'BACK' }`, `{ type:'CLOSE' }`.
- `overlayPositionType` y `overlayBackground` son **solo lectura**: el ajuste de posición del overlay y el fondo oscurecido se hacen a mano (ver §5).

## 1. Beginning point y navegación

- Beginning point: `cliente-disponibilidad-desktop` (el flujo principal del negocio). Alterno documentado: `admin-reservas-lista-desktop`.
- Flujo cliente: disponibilidad → `cliente-reserva-nueva-desktop` → `cliente-confirmacion-desktop` → `cliente-mis-reservas-desktop` → vuelta a disponibilidad. Toda pantalla tiene salida (logo → disponibilidad, "Cancelar"/volver → pantalla anterior).
- Flujo administrador: `admin-login-desktop` → `admin-reservas-lista-desktop` → `admin-calendario-desktop` / `admin-reserva-nueva-desktop` / `admin-reserva-detalle-desktop` / `admin-mesas-desktop`; sidebar navega entre las cuatro; topbar vuelve al login (cerrar sesión).
- Mobile: mismas rutas en 375; la tab bar navega inicio ↔ disponibilidad ↔ mis reservas ↔ cuenta.

## 2. Variables y condicionales (colección `prototipo`, `2049:96`)

| Variable | Tipo | Uso en el prototipo |
| --- | --- | --- |
| `mesSeleccionado` | STRING | Cambio de mes en calendario admin y disponibilidad |
| `fechaSeleccionada` | STRING | Chip de fecha activo |
| `turnoSeleccionado` | STRING | Franja horaria elegida |
| `mesaSeleccionada` | STRING | Mesa elegida |
| `personas` | FLOAT | Selector de personas |
| `estaLogueado` | BOOLEAN | Login → panel vs error de credenciales |
| `mesDisponible` | BOOLEAN | Habilita "Continuar" solo si hay mesa libre |
| `reservaConfirmada` | BOOLEAN | Confirmación y toast |
| `vistaCalendario` | STRING | `mes` / `semana` |
| `rol` | STRING | `cliente` / `admin` en login |

Condicionales obligatorios (uno por variable clave, como pide el entregable 1):

1. **Login con rol:** clic en "Ingresar" → `CONDITIONAL` sobre `estaLogueado` → si verdadero, `SET_VARIABLE estaLogueado=true` + `SET_VARIABLE rol` + `NODE NAVIGATE` al panel; si falso, `NODE` al frame de error de credenciales.
2. **Mesa disponible:** clic en "Continuar" en disponibilidad → `CONDITIONAL` sobre `mesDisponible` → si verdadero navega a nueva reserva; si falso muestra el estado de alta demanda.
3. **Cambio de mes:** flecha de mes → `CONDITIONAL` sobre `mesSeleccionado` para alternar octubre/noviembre con `CHANGE_TO` de la celda de mes.

## 3. Las seis microinteracciones (C4 Sobresaliente)

| # | Microinteracción | Disparador | Implementación |
| --- | --- | --- | --- |
| M1 | Feedback del botón al confirmar | `ON_PRESS` en "Confirmar reserva" | `CHANGE_TO` a la variant `estado=hover` del componente Button + `SMART_ANIMATE` 0.15 s; `ON_CLICK` navega |
| M2 | Validación en vivo del formulario | `ON_CLICK` en el campo Teléfono / al elegir "Confirmar" | `CHANGE_TO` del `Input` a `estado=error` con mensaje inline; el mensaje está en el propio variant |
| M3 | Chip de disponibilidad | `ON_CLICK` en cada franja de hora | `SET_VARIABLE turnoSeleccionado` + `CHANGE_TO` del chip a `estado=activo` |
| M4 | Toast de confirmación | `ON_CLICK` en "Confirmar reserva" | `SET_VARIABLE reservaConfirmada=true` + `NODE OVERLAY` del toast con `AFTER_TIMEOUT 3 s` → `CLOSE` |
| M5 | Skeleton de carga | `ON_CLICK`/al entrar al calendario | Frame de skeleton en el mismo lugar; `AFTER_TIMEOUT 1.2 s` → `CHANGE_TO` la grilla real |
| M6 | Cambio de mes | `ON_DRAG` en la grilla del calendario y flechas | `ON_DRAG` → `SET_VARIABLE mesSeleccionado` + `CHANGE_TO`; flechas con el mismo destino |

## 4. Gestos y navegación avanzada

- `ON_DRAG` en la grilla del calendario (M6) y en el carrusel de fechas mobile.
- `ON_DRAG` horizontal en la lista de reservas mobile (swipe) → `CHANGE_TO` al estado de acciones rápidas.
- `SCROLL_TO`: ítems del sidebar y anclas del resumen lateral hacia la sección correspondiente dentro del frame largo.
- Overlays: toast de éxito/error, modal de cancelación (con `CLOSE` y `BACK`), y detalle rápido de reserva desde el calendario.
- `BACK` en el botón volver del header mobile y en "Cancelar" de formularios.

## 5. Ajustes manuales (T9)

La API no expone estos puntos; quedan como checklist para el usuario, con instrucciones exactas:

1. **Overlays:** seleccionar el frame del toast/modal → Prototype → Position `Manual`/`Center`, Background `rgba(10,26,38,0.45)`, "Close when clicking outside" activado.
2. **Beginning point:** seleccionar `cliente-disponibilidad-desktop` → Prototype → Flow starting point (o `Present → Add flow starting point`). Se intentó fijarlo por API (`page.flowStartingPoints`); si la API lo rechazó, este paso es obligatorio a mano.
3. **Dispositivo de presentación:** `Present` → Desktop para 1440 y `Custom size 375×812` para mobile; verificar que cada flujo arranca en el frame correcto.
4. **Dev Mode:** activar en el archivo y verificar que `spacing`, `padding`, tokens de color y estilos de texto se leen correctamente en Inspect.

## 6. Registro de reacciones (se completa al cablear)

| Frame origen | Nodo | Trigger | Acción | Destino / variable | Duración | Estado |
| --- | --- | --- | --- | --- | --- | --- |
| _(pendiente de IDs)_ | | | | | | |

Al terminar: contar reacciones por frame y confirmar que los 24 frames (o los que existan) son alcanzables desde el beginning point sin callejones sin salida. Evidencia: captura de la configuración de una transición Smart Animate, del panel de condicional y del mapa de flujo en Present.
