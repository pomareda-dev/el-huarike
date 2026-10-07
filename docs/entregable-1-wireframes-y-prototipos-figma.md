# Entregable 1 — Wireframes y prototipo interactivo en Figma

> **Nivel objetivo:** Sobresaliente (4/4 en C1 Diseño de wireframes, C2 Prototipos interactivos en Figma, C4 Interacciones avanzadas).

## Ficha rápida

| Campo | Detalle |
|---|---|
| Qué es | Wireframes de baja fidelidad + prototipo interactivo de alta fidelidad del sistema de reservas de mesas |
| Formato de entrega | Enlace compartido de Figma con **permiso de lectura** |
| Quién lo sube | 1 integrante designado (sube a EVA) <!-- completar: nombre --> |
| Criterios de la rúbrica | C1 Diseño de wireframes, C2 Prototipos interactivos en Figma, C4 Interacciones avanzadas |
| Puntos en juego | 12 de 20 |
| Nivel objetivo | Sobresaliente = 4/4 en cada uno de los tres criterios |
| Herramienta | Figma (páginas, secciones, variables, componentes, variants, prototyping, Dev Mode) |
| Roles cubiertos | Administrador (gestión de reservas) y Cliente (disponibilidad y reserva) |

---

## Qué exige la rúbrica

### C1 — Diseño de wireframes

| Nivel | Descripción textual de la rúbrica | Puntos |
|---|---|---|
| En inicio | "No evidencia o no alcanza lo mínimo establecido en el nivel 'En proceso'." | 1 |
| En proceso | "Diseña wireframes básicos, con una estructura general que se alinea a algunos de los principios de diseño centrado en el usuario." | 2 |
| Logrado | "Diseña wireframes funcionales con estructura clara y organizada, aplicando principios de diseño centrado en el usuario que garantizan la usabilidad eficiente del usuario." | 3 |
| **Sobresaliente** | **"Diseña wireframes altamente organizados con precisión y claridad excepcional, aplicando principios avanzados para optimizar la experiencia y la usabilidad del usuario."** | **4** |

### C2 — Prototipos interactivos en Figma

| Nivel | Descripción textual de la rúbrica | Puntos |
|---|---|---|
| En inicio | "No evidencia o no alcanza lo mínimo establecido en el nivel 'En proceso'." | 1 |
| En proceso | "Crea un prototipo funcional en términos básicos, con transiciones visualmente confusas e interacciones limitadas a las pantallas principales." | 2 |
| Logrado | "Construye un prototipo interactivo funcional con transiciones definidas, integrando elementos como botones, menús desplegables y formularios." | 3 |
| **Sobresaliente** | **"Construye un prototipo interactivo fluido y visualmente atractivo, simulando una aplicación real con transiciones dinámicas, microinteracciones y navegación avanzada."** | **4** |

### C4 — Interacciones avanzadas

| Nivel | Descripción textual de la rúbrica | Puntos |
|---|---|---|
| En inicio | "No evidencia o no alcanza lo mínimo establecido en el nivel 'En proceso'" | 1 |
| En proceso | "Implementa interacciones básicas con fluidez limitada, transiciones bruscas y elementos interactivos de funcionalidad restringida." | 2 |
| Logrado | "Implementa interacciones avanzadas con transiciones fluidas y elementos dinámicos que favorecen la navegación y alinea la experiencia del usuario a estándares modernos." | 3 |
| **Sobresaliente** | **"[I]mplementa interacciones creativas y adaptables, integrando microinteracciones detalladas y gestos intuitivos para una navegación fluida y profesional."** | **4** |

> Cita textual. El corchete marca la corrección del error tipográfico del documento original de la rúbrica, que escribe `mplementa` sin la `I` inicial.

### Qué separa Logrado de Sobresaliente

En **C1**, Logrado produce wireframes que funcionan; Sobresaliente exige además **organización, precisión y claridad excepcional** y **principios avanzados** (no solo los básicos de jerarquía y alineación, sino reglas explícitas de prevención de errores, visibilidad del estado y reconocimiento antes que recuerdo, marcadas sobre el propio wireframe). En **C2**, Logrado entrega un prototipo con transiciones definidas; Sobresaliente exige que el prototipo **simule una aplicación real**: fluidez, microinteracciones y navegación avanzada (condicionales, overlays, scroll, gestos). En **C4**, Logrado alinea la experiencia a estándares modernos; Sobresaliente exige **creatividad, adaptabilidad y gestos intuitivos**, es decir, interacciones que responden al contexto (móvil vs desktop, disponibilidad, estado del usuario) y no solo un camino fijo.

---

## Requisitos del nivel Sobresaliente

### Organización del archivo (C1)

- 5 páginas fijas: `00 Fundaciones`, `01 Wireframes`, `02 UI Kit`, `03 Prototipo`, `04 Pruebas`.
- Convención de nombres estable: `<rol>-<pantalla>-<variante>` (ej. `cliente-reserva-nueva-desktop`).
- Cada frame tiene descripción con: objetivo, rol, estados cubiertos y decisión de usabilidad aplicada.
- Grid de 8 pt aplicado; espaciados derivados de la escala (8/16/24/32/48).
- Wireframes en escala de grises, **sin color ni imágenes**, para no contaminar la estructura.

### Cobertura funcional mínima

- Mapa de navegación completo + un user flow por rol (administrador y cliente).
- Cada pantalla obligatoria existe en **desktop y mobile**.
- Todos los estados por pantalla relevante: vacío, cargando, error, éxito, alta demanda.

### Prototipo (C2 y C4)

- Flujo completo navegable desde el frame de inicio, con "Beginning point" definido.
- Transiciones tipo Smart Animate con curva ease-out (`cubic-bezier(.2,.8,.2,1)`) y duraciones consistentes entre 150 y 300 ms.
- Overlays y modales para confirmaciones y detalle de reserva.
- `scroll to` para navegación interna y `drag` para cambiar de mes; swipe en mobile.
- Condicionales con variables: `mesSeleccionado`, `estaLogueado`, `mesDisponible`, y expresiones asociadas.
- Microinteracciones verificables (ver sección "Cómo se construye").

### Accesibilidad (aporta a C3)

- Contraste de texto ≥ 4.5:1 y de componentes ≥ 3:1.
- Targets táctiles ≥ 44 × 44 px en mobile.
- Foco visible definido como variant de componente.
- Ningún estado depende únicamente del color (se acompaña de texto o ícono).
- Anotaciones de accesibilidad en el diseño (orden de tabulación, roles, textos alternativos).

### Listo para desarrollo

- Dev Mode activo, especificaciones de spacing legibles en inspect.
- Nombres de componentes y tokens sincronizados con el código React del entregable 3.
- El prototipo funciona **sin permiso de edición**: se verifica abriendo el enlace en ventana privada.

---

## Cómo se construye, paso a paso

| # | Paso | Herramienta Figma | Salida esperada | Responsable sugerido |
|---|---|---|---|---|
| 1 | Análisis de usuarios y alcance | FigJam | Lista de necesidades del administrador y del cliente; alcance y no-alcance | <!-- completar --> |
| 2 | Mapa de navegación | FigJam | Diagrama de pantallas y relaciones por rol | <!-- completar --> |
| 3 | User flows | FigJam | Flujo administrador (gestionar reservas) y cliente (ver disponibilidad y reservar) | <!-- completar --> |
| 4 | Fundaciones | Variables + estilos de texto | Tokens de color, tipografía, espaciado y radios | <!-- completar --> |
| 5 | Grid y layout | Layout grids | Grid desktop (12 columnas) y mobile (4 columnas), escala de 8 pt | <!-- completar --> |
| 6 | Wireframes desktop | Frames + Auto layout | Todas las pantallas en gris con jerarquía tipográfica | <!-- completar --> |
| 7 | Wireframes mobile | Frames + Auto layout | Versión responsive de cada pantalla | <!-- completar --> |
| 8 | Estados y reglas | FigJam + anotaciones | Estados vacío/cargando/error/éxito/alta demanda y reglas de usabilidad marcadas | <!-- completar --> |
| 9 | UI Kit | Componentes + Variants | Componentes con auto layout y variants por estado | <!-- completar --> |
| 10 | Prototipo v1 | Prototype | Flujo completo navegable desde inicio | <!-- completar --> |
| 11 | Movimiento | Smart Animate | Transiciones con ease-out y duraciones 150–300 ms | <!-- completar --> |
| 12 | Interacciones avanzadas | Overlays, scroll to, drag, condicionales | Modales, cambio de mes, navegación condicional | <!-- completar --> |
| 13 | Microinteracciones | Variants + interactive components | Feedback de botón, validación en vivo, chips, toasts, skeletons | <!-- completar --> |
| 14 | Accesibilidad | Anotaciones + plugins de contraste | Contraste, targets, foco, orden de tabulación | <!-- completar --> |
| 15 | Dev Mode y handoff | Dev Mode | Tokens y medidas legibles; naming alineado al código | <!-- completar --> |
| 16 | Pruebas y cierre | Página `04 Pruebas` | Evidencia de R1/R2 y enlace verificado en ventana privada | <!-- completar --> |

### Inventario de pantallas (desktop y mobile)

| # | Pantalla | Rol | Contenido clave | Estados |
|---|---|---|---|---|
| 1 | Login / Registro | Ambos | Campos, validación, recuperación | vacío, error, cargando |
| 2 | Listado de reservas | Administrador | Tabla/lista, filtros, orden, paginación | cargando, vacío, error, alta demanda |
| 3 | Formulario de nueva reserva | Administrador | Cliente, fecha, hora, personas, mesa | error, validación, éxito |
| 4 | Calendario interactivo | Administrador | Vista mes/semana, ocupación por franja | cargando, alta demanda |
| 5 | Detalle / confirmación de reserva | Ambos | Datos, acciones (editar, cancelar) | error, éxito |
| 6 | Vista de disponibilidad del cliente | Cliente | Fecha, franjas libres, mesas | vacío, cargando, alta demanda |
| 7 | Gestión de mesas | Administrador | Capacidad, ubicación, activar/desactivar | vacío, error |
| 8 | Estados de error / vacío | Ambos | Mensajes con acción de recuperación | error, vacío |
| 9 | Confirmación | Ambos | Resumen + toast de éxito | éxito |

### Marcado de reglas en los wireframes (C1 avanzado)

| Regla (heurística) | Dónde se marca | Cómo se ve en el wireframe |
|---|---|---|
| Visibilidad del estado del sistema | Cabeceras y acciones | Indicador de carga, badge de estado de la reserva |
| Prevención de errores | Formulario de nueva reserva | Aviso de duplicado de horario **antes** de confirmar |
| Reconocimiento antes que recuerdo | Calendario y disponibilidad | Franjas ocupadas visibles sin tener que recordarlas |
| Consistencia y estándares | UI Kit | Mismos patrones de botón, formulario y navegación |
| Control y libertad del usuario | Detalle de reserva | Cancelar/volver siempre disponible |
| Ayudar a reconocer, diagnosticar y recuperarse de errores | Estados de error | Mensaje en lenguaje claro + acción concreta |

### Microinteracciones exigidas (C4 Sobresaliente)

| Microinteracción | Disparador | Implementación en Figma |
|---|---|---|
| Feedback del botón al confirmar | Clic en "Confirmar reserva" | Variant de estado + Smart Animate al presionar |
| Validación en vivo del formulario | Al salir del campo | Variant de error + mensaje inline |
| Chip de disponibilidad | Selección de fecha | Variant disponible/ocupado/alta demanda |
| Toast de confirmación | Reserva creada | Overlay con temporizador y auto-cierre |
| Skeleton de carga | Carga del calendario | Frame de skeleton + transición a contenido |
| Cambio de mes | `drag` / flechas | Smart Animate + variable `mesSeleccionado` |

---

## Estructura del entregable

### Inventario de páginas de Figma

| Página | Contenido obligatorio |
|---|---|
| `00 Fundaciones` | Variables (color, tipografía, espaciado, radios), estilos de texto, layout grids |
| `01 Wireframes` | Todas las pantallas desktop y mobile en gris, con anotaciones de reglas |
| `02 UI Kit` | Componentes con auto layout, variants, instancias y props |
| `03 Prototipo` | Flujo completo, overlays, condicionales, microinteracciones |
| `04 Pruebas` | Capturas de sesiones, hallazgos y antes/después (referencia al entregable 2) |

### Componentes obligatorios del UI Kit

`Button`, `Input`, `Select`, `Modal`, `Card`, `Badge`/`Chip`, `Calendar`, `TimeSlotPicker`, `ReservationForm`, `ReservationList`, `ReservationCard`, `EmptyState`, `Toast`, `Layout`, `Navbar`, `Sidebar`.

Cada uno debe tener: auto layout, variants por estado, propiedades booleanas y de swap, y nombre idéntico al componente React del entregable 3.

---

## Checklist de autoevaluación

- [ ] Las 5 páginas existen con los nombres exactos de la convención.
- [ ] Existe mapa de navegación y un user flow por rol.
- [ ] Las 9 pantallas del inventario existen en desktop **y** mobile.
- [ ] Existen los 5 estados (vacío, cargando, error, éxito, alta demanda) donde aplican.
- [ ] Los wireframes están en escala de grises, sin color ni imágenes.
- [ ] Se ven el grid de 8 pt, la jerarquía tipográfica y la alineación.
- [ ] Las 6 reglas de usabilidad están marcadas y son rastreables en el wireframe.
- [ ] Las variables de color, tipografía, espaciado y radios están definidas y usadas.
- [ ] Los componentes usan auto layout y tienen variants por estado.
- [ ] Existen propiedades booleanas y de swap en al menos dos componentes.
- [ ] El prototipo arranca desde un "Beginning point" definido.
- [ ] El flujo completo se navega sin callejones sin salida.
- [ ] Las transiciones usan Smart Animate y duran entre 150 y 300 ms.
- [ ] Existen overlays/modales funcionando.
- [ ] `scroll to` y `drag` están implementados.
- [ ] Hay condicionales con variables (`mesSeleccionado`, `estaLogueado`, `mesDisponible`).
- [ ] Las 6 microinteracciones de la tabla están implementadas.
- [ ] "Presentar" se probó en modo dispositivo correcto (desktop y mobile).
- [ ] Contraste ≥ 4.5:1 verificado con plugin o medidor.
- [ ] Targets ≥ 44 × 44 px en mobile.
- [ ] Foco visible definido como variant.
- [ ] Ningún estado depende solo del color.
- [ ] Existen anotaciones de accesibilidad en el diseño.
- [ ] Dev Mode muestra spacing y tokens legibles.
- [ ] Naming de componentes y tokens coincide con el código React.
- [ ] El enlace se abrió en ventana privada y el prototipo funciona.

---

## Errores típicos que bajan de nivel

| Error | Nivel que provoca | Cómo evitarlo |
|---|---|---|
| Wireframes con color e imágenes | C1 baja a 2–3, la estructura se vuelve ilegible | Forzar paleta en escala de grises durante el wireframeado |
| Frames sueltos sin grid ni alineación | "En proceso" en C1 | Usar layout grids y snap a la escala de 8 pt |
| Wireframes solo desktop | "En proceso" en C1, incongruente con el requisito responsive | Duplicar cada pantalla en mobile |
| No marcar reglas de usabilidad | C1 Logrado (3), no Sobresaliente | Anotar las 6 reglas sobre los frames |
| Prototipo con pantallas desconectadas | "En proceso" en C2 | Verificar el flujo completo antes de cerrar |
| Transiciones por defecto sin curva ni duración | C2 Logrado (3) | Smart Animate + ease-out + 150–300 ms |
| Sin microinteracciones | C4 Logrado (3), no Sobresaliente | Implementar las 6 de la tabla |
| Sin gestos (drag/swipe) | C4 no alcanza "gestos intuitivos" | Implementar `drag` para cambiar de mes y swipe en mobile |
| Navegación fija con un solo camino | C4 no logra "adaptable" | Usar condicionales con variables |
| Componentes sin auto layout ni variants | C1/C2 bajan por inconsistencia | Convertir todo a componente con variants |
| Falta de estados (vacío/cargando/error) | C2 y C3 bajan | Añadir los 5 estados por pantalla relevante |
| Enlace sin permiso de lectura | Bloquea la revisión del entregable | Verificar en ventana privada antes de entregar |
| Naming desalineado con el código React | Afecta C5 en la sustentación | Definir convención única en `00 Fundaciones` |

---

## Evidencia a conservar

| Evidencia | Formato | Dónde se guarda |
|---|---|---|
| Captura del mapa de navegación y user flows | PNG | `04 Pruebas` + carpeta del equipo <!-- completar --> |
| Captura de wireframes desktop y mobile | PNG | `04 Pruebas` |
| Captura del UI Kit con variants | PNG | `04 Pruebas` |
| Grabación del prototipo navegándose completo | MP4 / GIF | Carpeta del equipo + anexo del PDF |
| Captura de la configuración de transiciones (Smart Animate, curva, duración) | PNG | `04 Pruebas` |
| Captura de condicionales y variables | PNG | `04 Pruebas` |
| Verificación de contraste y de targets táctiles | PNG | `04 Pruebas` |
| Captura del enlace de Figma abierto en ventana privada | PNG | Evidencia de entrega |
| Captura de pantalla del envío a EVA (1 solo integrante) | PNG | Evidencia de entrega |

---

## Enlaces por completar

- Enlace de Figma (permiso de lectura): <!-- completar -->
- Enlace directo a la página `03 Prototipo` con "Presentar": <!-- completar -->
- Video del prototipo navegado (respaldo): <!-- completar -->
- Repositorio GitHub del entregable 3: <!-- completar -->
- Informe de usabilidad del entregable 2: <!-- completar -->
- Integrante designado para subir a EVA: <!-- completar -->
