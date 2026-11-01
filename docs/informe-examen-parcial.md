# INFORME — EXAMEN PARCIAL

**Desarrollo de Interfaces 2** · Sistema de reservas de mesas para el restaurante **El Huarike**

> Documento de sustentación técnica. Es la fuente de la que se exporta el **PDF que se sube a EVA**.
> Todo lo marcado con `<!-- COMPLETAR: ... -->` es un dato que el equipo debe llenar antes de exportar; está listado y agrupado en la [sección 9](#9-pendientes-para-completar-antes-de-exportar).
> Las secciones de imágenes, pantallazos y fragmentos de código se resuelven fuera de este documento (capturas de Figma y del navegador), según lo acordado.

---

## Portada

| Campo | Valor |
| --- | --- |
| Curso | Desarrollo de Interfaces 2 |
| Evaluación | Examen parcial |
| Sección | <!-- COMPLETAR: sección --> |
| Docente | <!-- COMPLETAR: nombre del docente --> |
| Fecha de entrega | <!-- COMPLETAR: fecha --> |
| Integrantes | Maycol Jhonatan Esthiben Puchuri Mezaraime · Emenzin Americo Reyes Santiago · Alexander Andres Pomareda Castro |
| Repositorio de la aplicación | https://github.com/pomareda-dev/examen-interfaces-2 |
| Prototipo interactivo (Figma) | <!-- COMPLETAR: enlace con permiso de lectura, ver §4.6 --> |
| Designado para subir el entregable a EVA | <!-- COMPLETAR: 1 solo integrante --> |

---

## Integrantes

| Integrante | Responsabilidad principal | Criterios que sustenta | Artefactos a su cargo |
| --- | --- | --- | --- |
| Maycol Jhonatan Esthiben Puchuri Mezaraime | Diseño de wireframes | C1 Diseño de wireframes | Página `01 Wireframes` de Figma |
| Emenzin Americo Reyes Santiago | Diseño de prototipos interactivos y pruebas de usabilidad | C2 Prototipos interactivos, C3 Usabilidad y experiencia de usuario | Página `03 Prototipo` de Figma, `02 UI Kit`, ejecución de R1 y R2 |
| Alexander Andres Pomareda Castro | Implementación en React y configuración del entorno | C5 Entorno de desarrollo, C4 Interacciones avanzadas en la aplicación | Repositorio, `src/`, README de configuración del entorno |

> La responsabilidad principal indica **quién responde** por ese artefacto en la sustentación; el trabajo de diseño y de pruebas se hizo en conjunto, con revisión de los tres integrantes. Ningún criterio queda sin responsable.

---

## 1. Descripción del proyecto

### 1.1 Contexto y problema

Los restaurantes gestionan sus reservas principalmente **por teléfono o en persona**. En horarios de alta demanda eso produce tres problemas recurrentes:

1. **Duplicaciones**: dos personas reservan la misma mesa en la misma franja porque nadie ve el estado real de ocupación.
2. **Confusión en horarios**: la disponibilidad vive en un cuaderno o en la memoria del personal, así que no hay una fuente única de verdad.
3. **Pérdida de información**: los no-show y las cancelaciones no se registran, y el restaurante no puede anticipar cuánta gente va a recibir ni reorganizar mesas.

El restaurante **El Huarike** se encuentra en esa situación: su sitio web actual comunica la marca, pero no permite reservar ni consultar disponibilidad, y la operación diaria se resuelve de forma manual.

### 1.2 Solución propuesta

Una aplicación web con dos experiencias sobre un mismo sistema de reservas:

- **Experiencia del cliente**: sitio público informativo (inicio, nosotros, servicios, contacto), consulta de la carta con categorías y precios, selección de platos y flujo de reserva con fecha, hora, cantidad de personas y mesa, con confirmación clara y consulta posterior de la reserva.
- **Experiencia del administrador**: panel de gestión con calendario interactivo, listado de reservas del día, alta de reservas tomadas por teléfono, gestión de mesas, carta editable y reportes operativos.

Ambas experiencias comparten las mismas reglas: una mesa no puede ocuparse dos veces en la misma franja, la cantidad de personas no puede exceder la capacidad de la mesa y cada reserva tiene un estado visible.

### 1.3 Alcance y no-alcance

| Dentro del alcance | Fuera del alcance (declarado) |
| --- | --- |
| Reservas de mesa con fecha, hora, personas y mesa | Pagos en línea o cobro de adelantos |
| Prevención de duplicados por solapamiento de franja y mesa | Facturación electrónica o integración con caja |
| Calendario interactivo y disponibilidad por turno | Integraciones con plataformas externas (Google Calendar, WhatsApp API) |
| Carta con categorías, precios y disponibilidad por plato | Domicilio (delivery) y pedidos sin reserva |
| Cuatro reportes operativos del día | Analítica histórica multi-sede o multi-restaurante |
| Sitio público y panel administrativo responsive | Autenticación real contra un backend |

### 1.4 Requisitos del enunciado y dónde se resuelven

| # | Requisito del contexto de la rúbrica | Cómo se resuelve | Dónde se evidencia |
| --- | --- | --- | --- |
| 1 | Registrar reservas de mesas de manera centralizada y evitar conflictos en los horarios | Registro único de reservas con mesa, fecha y franja; validación de solapamiento antes de confirmar | §2.2, §3.3, §4.4 |
| 2 | Gestionar los horarios de ocupación y evitar duplicaciones | Turnos de almuerzo y cena con ocupación visible; franja ocupada y disponible diferenciadas por señal, no solo por color | §2.2, §3.3 |
| 3 | Mostrar un calendario interactivo con las reservas realizadas | Calendario de mes y semana con reservas del día y filtros | §3.2, §4.1 |
| 4 | Configurar un entorno de trabajo con React, componentes reutilizables y hooks | Vite + React con enrutamiento, layouts por rol, componentes reutilizables y `useState`; plan de `useEffect` para disponibilidad | §6, §7 |
| 5 | Ofrecer una interfaz intuitiva y accesible en móvil y escritorio | Cada pantalla existe en 1440 px y en 375 px; contraste y objetivos táctiles medidos; foco visible declarado en el kit | §3.4, §5.5, §6 |

### 1.5 Tecnologías

| Capa | Herramienta |
| --- | --- |
| Diseño y prototipado | Figma (wireframes, UI Kit con variables y variants, prototipo con Smart Animate) |
| Aplicación | React 19 + JSX, Vite 8, React Router 7 |
| Estilos | Bootstrap 5 vía `react-bootstrap` + hoja de estilos propia con tokens del diseño |
| Calidad | ESLint 10 con `eslint-plugin-react-hooks` y `eslint-plugin-react-refresh` |

---

## 2. Análisis de las necesidades

### 2.1 Usuarios y contexto de uso

| Usuario | Quién es | Cuándo usa el sistema | Qué necesita para terminar su tarea |
| --- | --- | --- | --- |
| **Administrador** | Personal del restaurante: recepción, encargado de salón o administrador | Durante el servicio (alta demanda, de pie, con el teléfono sonando) y al cierre del turno | Ver el estado del día de un vistazo, registrar una reserva rápido sin duplicar, y cerrar el turno con números |
| **Cliente** | Persona que quiere comer en el restaurante | Desde el celular, fuera del local, muchas veces sin decidir todavía el plato | Saber si hay lugar a la hora que quiere, entender qué está ocupado, reservar en pocos pasos y recibir una confirmación confiable |

### 2.2 Retos identificados

| Reto | Consecuencia actual | Cómo lo resuelve el sistema |
| --- | --- | --- |
| Duplicación de reservas | Dos grupos llegan por la misma mesa | La franja ocupada se muestra y la validación bloquea el conflicto **antes** de confirmar, no después |
| Horarios confusos entre turnos | El personal reorganiza mesas a mano y con errores | Turnos de almuerzo y cena separados, con ocupación y capacidad visibles por turno |
| Alta demanda sin visibilidad | No se sabe si conviene aceptar una reserva más | Reporte de ocupación por turno con porcentaje sobre capacidad y umbral de saturación marcado |
| No-show y cancelaciones no registrados | Mesas vacías que nadie pudo reasignar | Reporte comparativo de no-show y cancelaciones contra el total del día |
| Carta desactualizada | El cliente llega y el plato no está | Estado de disponibilidad por plato, con señal visible en la carta del cliente y en la vista del administrador |
| Reserva telefónica con datos incompletos | Reservas sin mesa o sin cantidad de personas | Formulario del administrador con validación en vivo y resumen lateral antes de confirmar |

### 2.3 Necesidades del administrador del restaurante

La administración necesita información del día en curso para tomar decisiones dentro del servicio. Por eso el panel considera **cuatro reportes importantes**, cada uno con una pregunta concreta que responde:

| # | Reporte | Pregunta que responde | Indicador principal | Datos que lo componen | Pantalla |
| --- | --- | --- | --- | --- | --- |
| 1 | **Reservas del día** | ¿Cuántas reservas tenemos hoy y en qué estado está cada una? | Total de reservas del día | Hora, cliente, cantidad de personas, mesa, estado | `admin-reportes-desktop`, listado del día |
| 2 | **Comensales esperados** | ¿Cuánta gente vamos a recibir hoy? | Total de personas esperadas | Suma de personas de las reservas activas | `admin-reportes-desktop`, KPI de comensales |
| 3 | **Ocupación por turno** | ¿Qué tan lleno está cada turno y queda lugar? | Porcentaje de ocupación sobre capacidad por turno | Capacidad del turno, reservas y mesas ocupadas por franja | `admin-reportes-desktop`, gráfico de ocupación |
| 4 | **No-show y cancelaciones** | ¿Cuántas reservas no se concretaron y cuánto pesan sobre el día? | Reservas no concretadas sobre el total, en porcentaje | Reservas canceladas, inasistencias registradas, total del día | `admin-reportes-desktop`, KPI de no-show con marca de revisión |

Los ejemplos numéricos que se muestran en el prototipo y en los datos semilla (`24` reservas, `86` comensales, `41 %` y `78 %` de ocupación sobre `60` de capacidad por turno, `3 de 24` no-show equivalente a `12 %` del día) son **datos de demostración**, no mediciones del restaurante.

Además de los reportes, el administrador necesita: calendario con la ocupación por franja, listado filtrable de reservas, alta de reserva telefónica sin conflictos, gestión de mesas (capacidad, ubicación, activa o inactiva) y gestión de la carta (crear, editar, cambiar disponibilidad, ordenar categorías).

### 2.4 Necesidades del cliente

- Consultar la información del restaurante: ubicación, horarios y medios de contacto.
- Ver la carta por categorías, con nombres, descripciones, precios y disponibilidad real.
- Conocer las promociones vigentes y sus condiciones.
- Reservar eligiendo fecha, hora, cantidad de personas y mesa, **sin adivinar** qué está ocupado.
- Añadir platos a la reserva y saber cuánto va a costar antes de confirmar.
- Recibir una confirmación clara, con folio y datos de la reserva.
- Consultar y administrar su reserva después (ver detalle, cancelar).
- Escribir al restaurante por los canales disponibles.

### 2.5 Trazabilidad: necesidad → funcionalidad → pantalla

| Necesidad | Funcionalidad | Pantalla (Figma) | Criterio |
| --- | --- | --- | --- |
| Evitar duplicados | Validación de solapamiento antes de confirmar | `admin-reserva-nueva-desktop`, `cliente-reserva-nueva-desktop` | C1, C2 |
| Ver el día de un vistazo | Listado de reservas con estado y filtros | `admin-reservas-lista-desktop` | C1, C3 |
| Conocer ocupación por turno | Reporte con gráfico y capacidad | `admin-reportes-desktop` | C1, C2 |
| Detectar no-show y cancelaciones | KPI comparativo con el total del día | `admin-reportes-desktop` | C1 |
| Saber si hay lugar | Disponibilidad por franja y mesa, con leyenda | `cliente-disponibilidad-desktop`, `cliente-disponibilidad-mobile` | C2, C4 |
| Elegir platos con la reserva | Carta con contador y resumen de consumo | `cliente-seleccion-platos-desktop`, `cliente-seleccion-platos-mobile` | C4 |
| Mantener la carta al día | Edición de plato y disponibilidad | `admin-carta-desktop`, `admin-plato-editar-desktop` | C1 |
| Reservar desde el celular | Flujo completo en 375 px con tab bar | `cliente-reserva-nueva-mobile`, `admin-reservas-lista-mobile` | C3, C4 |

---

## 3. Diseño de wireframes

### 3.1 Organización del archivo de Figma

| Página | Nodo | Contenido | Estado |
| --- | --- | --- | --- |
| `00 Fundaciones` | `0:1` | Variables de color y estado, estilos de texto, escala de espaciado, radios, grids | Construida |
| `01 Wireframes` | `7:4` | Wireframes en escala de grises, organizados en tres grupos de flujo: público, cliente y admin | Construida (3 grupos · 20 + 8 + 4 filas · 66 celdas con variantes de estado) |
| `02 UI Kit` | `7:5` | Componentes con auto layout y variants, instancias del prototipo | Construida |
| `03 Prototipo` | `2048:2` | Flujos navegables en seis secciones —A público desktop, B público mobile, C cliente desktop, D admin desktop, E cliente mobile, F admin mobile— más dos overlays | Construida (47 pantallas) |
| `04 Pruebas` | `2048:3` | Registro de R1 y R2, hallazgos y antes/después | <!-- COMPLETAR: subir evidencia de R1 y R2 --> |

La página `05 Wireframes v2` que figuraba en versiones anteriores de este informe ya no existe en el archivo de trabajo: su contenido se consolidó dentro de `01 Wireframes`.

Convención de nombres de frame: `<rol>-<pantalla>-<variante>`, por ejemplo `cliente-reserva-nueva-desktop` o `admin-reportes-mobile`. La misma convención se usa en el código, para que el diseño y la implementación se puedan rastrear de a un nombre.

### 3.2 Inventario de pantallas

| # | Pantalla | Rol | Contenido clave | Estados cubiertos |
| --- | --- | --- | --- | --- |
| 1 | Login / Registro | Ambos | Campos, validación, recuperación | vacío, error, cargando |
| 2 | Listado de reservas | Administrador | Lista, filtros, estado por reserva | cargando, vacío, alta demanda |
| 3 | Nueva reserva | Ambos | Cliente, fecha, hora, personas, mesa, resumen | error de validación, éxito |
| 4 | Calendario interactivo | Administrador | Vista de mes y semana, ocupación por franja | cargando, alta demanda |
| 5 | Detalle / confirmación de reserva | Ambos | Datos, folio, acciones (cancelar, volver) | error, éxito |
| 6 | Disponibilidad del cliente | Cliente | Fecha, franjas libres y ocupadas, mesas | vacío, cargando, alta demanda |
| 7 | Gestión de mesas | Administrador | Capacidad, ubicación, activar o desactivar | vacío, error |
| 8 | Carta editable | Administrador | Búsqueda, filtros de disponibilidad, filas de plato con switch | vacío, cargando |
| 9 | Editar plato | Administrador | Nombre, categoría, precio, descripción, disponibilidad, foto, vista previa | error de validación |
| 10 | Categorías | Administrador | Orden, conteo, renombrar, desactivar, alta | vacío |
| 11 | Reportes | Administrador | Cuatro KPI, gráfico de ocupación, reservas del día | vacío (sin reservas) |
| 12 | Selección de platos | Cliente | Grid de platos, contador, resumen de consumo | vacío (búsqueda sin resultados) |

Cada pantalla del inventario existe en **desktop (1440 px)** y en **mobile (375 × 812 px)** en los flujos que el cliente recorre desde el celular y en los que el administrador usa de pie durante el servicio.

### 3.3 Principios de diseño aplicados y dónde se ven

Los wireframes no solo muestran estructura: cada decisión está marcada sobre el frame, con una anotación debajo y una tarjeta de especificación que declara objetivo, rol, estados y reglas aplicadas.

| Principio (heurística) | Dónde se marca | Cómo se ve en el diseño |
| --- | --- | --- |
| Visibilidad del estado del sistema | Listados y calendario | Badge de estado por reserva, indicador de carga, contador de resultados `10 / 8 / 2` |
| Prevención de errores | Formularios de reserva y de plato | Aviso de franja ocupada y validación de campos **antes** de confirmar; `Guardar` bloqueado con mensaje en línea |
| Reconocimiento antes que recuerdo | Calendario y disponibilidad | Franjas ocupadas visibles con leyenda; no hay que recordar qué hora estaba libre |
| Consistencia y estándares | UI Kit | Los mismos patrones de botón, campo, badge y navegación en todas las pantallas |
| Control y libertad del usuario | Detalle de reserva y de plato | `Cancelar` y `Volver` siempre disponibles; ninguna acción destructiva sin salida |
| Ayuda a reconocer y recuperarse de errores | Estados de error | Mensaje en lenguaje claro con la acción concreta para resolverlo |
| Señal redundante, no solo color | Carta y estados | El plato agotado se comunica con badge `Agotado`, precio atenuado y acción deshabilitada, no solo con color |

### 3.4 Sistema visual

- **Escala de espaciado de 8 pt**: todos los espaciados y alturas derivan de 8/16/24/32/48; los frames usan grid de 12 columnas en desktop y 4 en mobile.
- **Wireframes en escala de grises**: la rampa usada va de `#FFFFFF` a `#111111` en diez pasos, sin imágenes ni color de marca, para que se evalúe estructura y jerarquía y no decoración.
- **Fidelidad progresiva**: el gris es la etapa de estructura; el color, las fotos y los componentes entran en la etapa de alta fidelidad, sobre el mismo esqueleto.
- **Tipografía con jerarquía explícita**: un solo nivel por pantalla para el título, y contraste de peso y tamaño para separar dato principal, dato secundario y ayuda.

### 3.5 Enlace del diseño

- Archivo de Figma con permiso de lectura, página `01 Wireframes`: https://www.figma.com/design/Hyig90ji56hAW0vmwhYuD5?node-id=7-4
- UI Kit, página `02 UI Kit`: https://www.figma.com/design/Hyig90ji56hAW0vmwhYuD5?node-id=7-5
- Prototipo interactivo, página `03 Prototipo`: https://www.figma.com/design/Hyig90ji56hAW0vmwhYuD5?node-id=2048-2

Los enlaces usan la forma `?node-id=` sin el nombre del archivo, de modo que un cambio de nombre no los rompe. Existe un segundo archivo, `El-Huarike-Wireframe` (`nWFc4HQymabI4U34OmxCKz`), con las páginas `01 Wireframes` y `02 Prototipo`: su contenido de wireframes y prototipo es equivalente a este, pero no incluye `00 Fundaciones`, `02 UI Kit` ni `04 Pruebas`. Los enlaces de este informe apuntan al archivo con las cinco páginas.

---

## 4. Prototipos interactivos en Figma

### 4.1 Flujos y puntos de inicio

> **No re-verificado en esta ronda.** La cifra de **10 puntos de inicio** proviene de la revisión anterior; al reorganizarse el prototipo en seis secciones de flujo, debe confirmarse en la página `03 Prototipo` antes de entregar. Tampoco se re-verificó el número de reacciones.

Los flujos con pantallas documentadas en el repositorio son nueve:

| # | Flujo | Beginning point | Pantallas |
| --- | --- | --- | --- |
| 1 | Cliente desktop | `cliente-disponibilidad-desktop` | 6 |
| 2 | Administrador desktop | `admin-login-desktop` | 8 (+ carga y mesa alterna) |
| 3 | Cliente mobile | `cliente-login-mobile` | 5 |
| 4 | Administrador mobile | `admin-reservas-lista-mobile` | 4 |
| 5 | Carta editable | `05 Carta editable` | 6 |
| 6 | Selección de platos | `06 Seleccion de platos` | 3 |
| 7 | Carta mobile | `07 Carta mobile` | — |
| 8 | Selección mobile | `08 Seleccion mobile` | — |
| 9 | Reportes mobile | `09 Reportes mobile` | — |

Cobertura verificada por auditoría estructural sobre el archivo: **204** nodos con reacciones, **40** aristas entre pantallas y **13 de 13** pantallas nuevas alcanzables desde algún punto de inicio, ninguna sin salida.

<!-- COMPLETAR: identificar el décimo punto de inicio del archivo (los cinco de la primera versión y los cinco de la segunda) y agregarlo a la tabla, para que el conteo del informe coincida con el del archivo. -->

### 4.2 Transiciones y movimiento

- Todas las navegaciones usan **Smart Animate** con la misma curva, `cubic-bezier(.2,.8,.2,1)`, y **240 ms** de duración.
- La curva ease-out hace que el elemento se mueva rápido al inicio y frene al final: el usuario percibe respuesta inmediata sin que el cambio se sienta brusco.
- La duración es única a propósito: la consistencia hace que el prototipo se sienta como una aplicación y no como una colección de pantallas.

### 4.3 Navegación avanzada

| Recurso | Dónde se usa | Qué resuelve |
| --- | --- | --- |
| Overlays y modales | Confirmación de reserva, detalle de reserva | Confirmar sin perder el contexto de la pantalla anterior |
| Estados como pantallas enlazadas | Carta vacía, carta cargando, validación de formulario, reportes sin reservas, búsqueda sin resultados | Que el usuario nunca llegue a una pantalla muerta |
| Navegación condicional | Sidebar con variantes por sección activa, tab bar mobile por contexto | Que la navegación refleje dónde está el usuario |
| Cambio de fecha y de turno | Calendario y disponibilidad | Explorar alternativas cuando la franja elegida está ocupada |
| Mobile de 375 px | Flujos 3, 4, 7, 8 y 9 | Que el flujo completo exista en el tamaño real de un teléfono |

### 4.4 Microinteracciones

| Microinteracción | Disparador | Cómo está construida |
| --- | --- | --- |
| Feedback del botón principal | Clic en la acción de confirmar | Variant de estado del botón + Smart Animate al presionar |
| Validación en vivo del formulario | Campo inválido al confirmar | Pantalla de error con mensaje en línea y el campo marcado |
| Disponibilidad de plato | Consulta de la carta | Variant de tarjeta: disponible, agotado con badge y precio atenuado |
| Contador de platos | Agregar o quitar un plato | Variant `Agregar` → contador `− 1 +` y actualización del resumen |
| Barra de resumen de consumo | Selección de platos | Barra inferior fija en mobile con `2 platos · S/ 97` y acción `Continuar` |
| Estado de carga | Entrada a la carta | Frame de `Skeleton` y transición al contenido |
| Cambio de disponibilidad | Switch de una fila de plato | Switch con etiqueta textual al lado, no solo color |

### 4.5 Estados cubiertos en alta fidelidad

Cinco frames de estado construidos sobre el mismo UI Kit: carta vacía, carta cargando, error de validación del formulario de plato, reportes sin reservas y búsqueda de platos sin resultados. Los estados se declaran también en la tarjeta de especificación de cada wireframe, de modo que el diseño y el prototipo dicen lo mismo.

### 4.6 Enlace del prototipo interactivo

- Enlace directo con permiso de lectura: https://www.figma.com/design/Hyig90ji56hAW0vmwhYuD5?node-id=2048-2
- El prototipo está organizado en seis secciones de flujo —`A - Público desktop`, `B - Público mobile`, `C - Cliente desktop`, `D - Admin desktop`, `E - Cliente mobile`, `F - Admin mobile`— más dos overlays (`overlay-modal-cancelar`, `overlay-toast-exito`). "Presentar" debe apuntar al beginning point del flujo 1.
- Verificación obligatoria antes de entregar: abrir el enlace en **ventana privada**, sin sesión y sin permiso de edición, y recorrer un flujo completo.
- **Nota de coherencia**: existen dos archivos de Figma con wireframes y prototipo equivalentes, `nWFc4HQymabI4U34OmxCKz` (`El-Huarike-Wireframe`, dos páginas) y `Hyig90ji56hAW0vmwhYuD5` (cinco páginas). Este informe enlaza **el archivo de cinco páginas para todo** —wireframes, UI Kit y prototipo— porque un solo enlace cubre las cinco páginas y no obliga a saltar entre archivos; el duplicado queda anotado como pendiente en `odd/tasks/wireframes-registro-y-usuarios.md` § Hallazgos pendientes.

---

## 5. Pruebas de usabilidad: resultados, problemas y soluciones

> Sección añadida al esqueleto de la plantilla: la rúbrica exige que el PDF de sustentación contenga **resultados de las pruebas realizadas, problemas detectados y soluciones implementadas**. Sin esta sección el documento no cumple el formato exigido.

### 5.1 Método

| Aspecto | Definición |
| --- | --- |
| Rondas | R1 sobre el prototipo v1; R2 sobre el prototipo v2 con las mejoras aplicadas |
| Participantes | 5 por ronda, sin conocimiento previo del prototipo (3 con perfil de cliente, 2 con perfil administrativo) |
| Protocolo | Think-aloud moderado, sin ayuda del moderador durante la tarea |
| Instrumentos | Guion de moderador, consentimiento informado, ficha de tarea, planilla de registro |
| Métricas por tarea | Éxito, tiempo, errores, pasos, SEQ |
| Métrica global | SUS por participante y promedio por ronda |
| Severidad de hallazgos | Escala de Nielsen 0–4 |

Las tareas se leen tal como están escritas y nunca nombran botones ni pantallas: lo que se mide es si el diseño se explica solo.

| ID | Escenario | Éxito observable | Tiempo objetivo |
| --- | --- | --- | --- |
| T1 | "Querés reservar mesa para 4 personas un jueves a las 20:00. Hacelo." | Llega a la confirmación con un folio visible | 3 min |
| T2 | "Ese horario ya no tiene mesas. Conseguí otra opción para la misma noche." | Reserva en otra franja o llega al aviso de alta demanda y elige alternativa | 2 min |
| T3 | "Hace un rato reservaste. Ahora necesitás cancelar esa reserva." | Encuentra la reserva, abre el detalle y llega a cancelar | 2 min |
| T4 | "Sos del personal del restaurante. Registrá una reserva que llegó por teléfono." | Completa el formulario y confirma sin conflictos | 3 min |
| T5 | "Necesitás saber cuánta gente viene el jueves a la noche y si queda lugar." | Identifica la ocupación del turno y evita duplicar una mesa | 3 min |
| T6 | "Estás desde el celular. Reservá la misma mesa para 4." | Completa el flujo en el frame de 375 px sin perderse | 3 min |

### 5.2 Resultados de R1

<!-- COMPLETAR: tabla de métricas de R1 (éxito %, tiempo promedio, errores %, pasos, SEQ) por tarea, y SUS por participante. -->

| Tarea | Participantes | Éxito (%) | Tiempo prom. (s) | Errores (%) | Pasos prom. | SEQ prom. |
| --- | --- | --- | --- | --- | --- | --- |
| T1 | 5 | | | | | |
| T2 | 5 | | | | | |
| T3 | 5 | | | | | |
| T4 | 5 | | | | | |
| T5 | 5 | | | | | |
| T6 | 5 | | | | | |

### 5.3 Problemas detectados y soluciones implementadas

Se distinguen dos orígenes, ambos con la misma exigencia de trazabilidad: **defectos de diseño detectados durante la construcción** (`D`) y **hallazgos de usabilidad de las rondas de prueba** (`H`).

#### Defectos detectados en la construcción y ya corregidos

| ID | Problema detectado | Causa | Solución implementada |
| --- | --- | --- | --- |
| D-01 | Nombres de plato, badges y etiquetas de botón invisibles en la carta | Contenedores de ancho automático dentro de filas que no fijaban el ancho | Se fijó el ancho de filas y columnas antes de apilar el contenido; la pantalla se reconstruyó completa |
| D-02 | Columna lateral de 360 px con tarjetas colapsadas y texto en vertical | Misma causa que D-01, en la columna derecha del formulario y de categorías | Ancho fijo declarado en las tarjetas de la columna |
| D-03 | Barra de navegación mobile fuera del frame de 812 px | Contenido vertical que desbordaba el alto del teléfono | Se ajustaron métricas del gráfico, paddings y alturas de fila, y se verificó el frame completo |
| D-04 | Acción `No disponible` cortada en la tarjeta de plato agotado | Precio, badge y botón no entraban en el ancho de la tarjeta | El botón pasó a una fila propia a ancho completo |
| D-05 | Anotaciones de decisión tapaban chips, tarjetas y filas | Anotaciones posicionadas dentro de la pantalla | Se movieron fuera del frame, debajo de cada celda, con borde discontinuo y prefijo `Anotación · ` |
| D-06 | Ítems del sidebar en blanco sobre blanco | La variante nueva heredó el color de texto del ítem activo | Se copiaron los colores de texto de las variantes activa e inactiva a los seis ítems |
| D-07 | Etiquetas heredadas del UI Kit en pantallas nuevas | Instancias que traían textos por defecto | Se ocultó el texto heredado y se puso la etiqueta propia en cada instancia |
| D-08 | Ítems de la tab bar mobile sin destino | Solo algunos tenían pantalla de destino | Se documentó como límite conocido y se cablearon los que tienen destino real |

#### Hallazgos de usabilidad y su solución

<!-- COMPLETAR: completar con los hallazgos reales de R1 y con las soluciones aplicadas en v2. Cada fila debe poder rastrearse a un cambio visible en el prototipo. -->

| ID | Hallazgo | Severidad (0–4) | Causa | Solución aplicada | Pantalla | Estado |
| --- | --- | --- | --- | --- | --- | --- |
| H-01 | | | | | | pendiente / hecho |
| H-02 | | | | | | |
| H-03 | | | | | | |
| H-04 | | | | | | |
| H-05 | | | | | | |

### 5.4 R2 y comparativa

<!-- COMPLETAR: métricas de R2 con los mismos instrumentos y tabla comparativa. Sin R2 ejecutada, el criterio C3 se queda en "Logrado" como máximo, aunque R1 esté completo. -->

| Indicador | R1 | R2 | Variación | Mejora esperada |
| --- | --- | --- | --- | --- |
| Tasa de éxito promedio (%) | | | | Aumenta |
| Tiempo promedio por tarea (s) | | | | Disminuye |
| Tasa de error promedio (%) | | | | Disminuye |
| Pasos promedio | | | | Disminuye |
| SEQ promedio | | | | Aumenta |
| SUS promedio | | | | Aumenta |
| Hallazgos de severidad 3–4 abiertos | | | | Llega a 0 |

### 5.5 Accesibilidad

Valores ya medidos sobre los tokens del sistema visual:

| Verificación | Resultado | Umbral WCAG 2.1 AA |
| --- | --- | --- |
| Contraste de texto principal | 17.67:1 | ≥ 4.5:1 |
| Contraste de texto secundario | 6.16:1 | ≥ 4.5:1 |
| Contraste de texto blanco sobre el color de acción | 5.87:1 | ≥ 4.5:1 |
| Contraste de texto sobre el color de acento | 9.05:1 | ≥ 4.5:1 (y sin texto blanco sobre el amarillo) |
| Tamaño de objetivos táctiles en mobile | ≥ 44 × 44 px | ≥ 44 × 44 px |
| Dependencia exclusiva del color | Ningún estado depende solo del color: badge, texto o ícono acompañan | No depender del color |
| Foco visible | Definido como variant `estado=foco` en `Button`, `Input` y `Switch`, con doble halo (blanco y color de acción) para que el anillo se distinga del relleno | Foco visible |

<!-- COMPLETAR: navegación completa por teclado (tabulación por el flujo), recorrido con lector de pantalla y auditoría automatizada con Lighthouse o axe DevTools. Adjuntar el reporte como anexo. -->

---

## 6. Presentación de la aplicación con React

### 6.1 Estado de la implementación

La aplicación está construida con Vite + React y ya resuelve la base sobre la que se monta el sistema de reservas: enrutamiento con layouts diferenciados por rol, sitio público, acceso y estructura del panel administrativo.

| Módulo | Ruta | Estado |
| --- | --- | --- |
| Sitio público: inicio, nosotros, servicios, contacto | `/`, `/nosotros`, `/servicios`, `/contacto` | Implementado con layout de navegación y pie |
| Acceso | `/login` | Implementado como página de pantalla completa |
| Panel administrativo | `/panel` | Implementado: dashboard y estructura del panel |
| Gestión de mesas | `/panel/listarmesa` | Estructura creada; contenido en desarrollo |
| Reservas, calendario, carta y reportes | — | Diseñados y prototipados en Figma; implementación en curso |

### 6.2 Usabilidad y experiencia de usuario

Decisiones de usabilidad que ya están en el código y no solo en el diseño:

- **Navegación predecible por rol**: dos layouts (`AppLayout` para el sitio público con navegación y pie, `PanelLayout` para el panel con barra superior y menú lateral) y una página de acceso a pantalla completa. El usuario nunca ve dos estructuras de navegación mezcladas.
- **Rutas anidadas con `Outlet`**: el layout no repite el contenido, lo envuelve. Cambiar de pantalla dentro del mismo rol solo reemplaza el área de contenido, que es exactamente el comportamiento que el prototipo muestra con Smart Animate.
- **Persistencia del contexto de navegación**: el menú lateral mantiene su estado y el panel conserva la barra superior en todas las vistas, de modo que el usuario siempre sabe dónde está y puede volver.
- **Estados declarados antes de implementarlos**: cada vista tiene definidos sus estados de vacío, carga, error y alta demanda, para que la implementación no invente pantallas nuevas.
- **Responsive por diseño**: cada pantalla existe primero en 375 px y en 1440 px en Figma. En el código, el menú
  lateral del panel se comporta como panel fuera de lienzo en mobile —con velo sobre el contenido para que el foco
  quede en el menú— y como barra visible que se colapsa en escritorio, con el punto de quiebre en 992 px: el mismo
  patrón que el prototipo muestra en sus dos tamaños.
- **Accesibilidad medible**: los contrastes del sistema visual están medidos y documentados (§5.5) y los objetivos táctiles mobile cumplen el mínimo de 44 × 44 px.

<!-- COMPLETAR: navegación por teclado y lector de pantalla sobre la aplicación real, no solo sobre el prototipo. Cambiar también `lang="en"` a `lang="es"` en `index.html` y el `<title>` "vite-project" por el nombre del sistema: son dos correcciones de accesibilidad e identidad de un minuto. -->

### 6.3 Interacciones avanzadas

| Interacción | Dónde está | Cómo se resuelve |
| --- | --- | --- |
| Colapso del menú lateral | `PanelLayout` | `useState` controla la clase del contenedor y la barra superior dispara el cambio; el estado vive en el layout, no en cada pantalla |
| Navegación entre áreas sin recarga | `App.jsx` | `BrowserRouter` + rutas anidadas: el sitio público y el panel comparten el mismo árbol de rutas |
| Transiciones del panel | `styles.css` | Duración y curva de las transiciones del menú lateral y del contenido, entre 150 y 300 ms, como en el prototipo |
| Estados de la interfaz derivados del diseño | Vistas del panel | Los estados vacío, carga y error están prototipados y se implementan como variantes de la misma vista |
| Interacciones por implementar | Reserva, calendario, carta | Contador de platos, validación en vivo, filtros y cambio de fecha: diseñados y cableados en el prototipo, pendientes en código |

### 6.4 Soluciones implementadas

| Solución | Archivo | Por qué |
| --- | --- | --- |
| Layouts por rol con rutas anidadas | `src/layout/AppLayout.jsx`, `src/layout/PanelLayout.jsx`, `src/App.jsx` | Evita duplicar navegación y hace que el panel y el sitio público compartan un solo árbol de rutas |
| Componentes de estructura reutilizables | `src/components/Navegacion.jsx`, `Footer.jsx`, `Panelbarra.jsx`, `Panelmenu.jsx` | La navegación se define una vez y se reutiliza en todas las pantallas |
| Alias de imports | `vite.config.js` (`@` → `/src`) | Imports estables y legibles; al mover una vista, las rutas de importación no se rompen |
| Sistema visual en una sola hoja | `src/styles.css` | Los tokens y patrones del diseño viven en un lugar y no se repiten por componente |
| Componentes de interfaz sobre Bootstrap | `react-bootstrap` | Accesibilidad y comportamiento responsive ya resueltos por la librería, en lugar de reimplementarlos |

**Hooks: uso actual y plan**

| Hook | Dónde se usa | Justificación |
| --- | --- | --- |
| `useState` | `PanelLayout` (colapso del menú lateral) | Estado local que cambia por interacción del usuario y no necesita salir del componente |
| `useEffect` | <!-- COMPLETAR: implementar en el calendario y la disponibilidad --> | Recalcular la disponibilidad al cambiar la fecha y detectar conflictos de franja; con cleanup y dependencias correctas |
| Hooks propios (plan) | `useReservas`, `useDisponibilidad`, `useFormReserva` | Sacar la lógica de negocio de las vistas y poder probarla aislada |

<!-- COMPLETAR: la rúbrica de C5 pide componentes reutilizables y hooks `useState` y `useEffect` funcionando. Hoy el código tiene `useState`; `useEffect` todavía no existe en `src/`. Es el punto que más pesa en la nota de este criterio y el más rápido de resolver: el calendario y la detección de duplicados son el caso de uso natural. -->

---

## 7. Configuración de un entorno de desarrollo con React

### 7.1 Enlace al repositorio

https://github.com/pomareda-dev/examen-interfaces-2

Enlace de solo lectura para el docente: repositorio público, o el docente agregado como colaborador con rol de lectura. <!-- COMPLETAR: confirmar el acceso abriendo el repositorio en ventana privada o desde una cuenta sin permiso de escritura. -->

### 7.2 Entorno

| Elemento | Valor |
| --- | --- |
| Runtime | Node.js <!-- COMPLETAR: versión usada, por ejemplo Node 20 LTS --> |
| Gestor de paquetes | npm |
| Bundler | Vite 8 |
| Framework | React 19 con JSX |
| Enrutamiento | React Router 7 |
| Estilos | Bootstrap 5 + `react-bootstrap` + hoja propia |
| Linter | ESLint 10 con plugins de hooks y de refresco en caliente |

### 7.3 Estructura del proyecto

```text
src/
├── App.jsx              # árbol de rutas y layouts por rol
├── main.jsx             # punto de entrada, Bootstrap y estilos
├── styles.css           # sistema visual y patrones del panel
├── layout/
│   ├── AppLayout.jsx    # sitio público: navegación + contenido + pie
│   └── PanelLayout.jsx  # panel: barra superior + menú lateral colapsable
├── components/
│   ├── Navegacion.jsx   # navegación del sitio público
│   ├── Footer.jsx       # pie del sitio público
│   ├── Panelbarra.jsx   # barra superior del panel
│   └── Panelmenu.jsx    # menú lateral del panel
├── views/
│   ├── Inicio.jsx       ├── Nosotros.jsx
│   ├── Servicios.jsx    ├── Contacto.jsx
│   ├── Login.jsx        ├── Panel.jsx
│   └── Listarmesa.jsx
└── assets/              # imágenes del sitio
```

La separación en `layout`, `components` y `views` es la que permite escalar: una vista nueva no toca la navegación y un componente de estructura se reutiliza en todas las pantallas del mismo rol.

### 7.4 Scripts del entorno

| Comando | Qué hace |
| --- | --- |
| `npm install` | Instala las dependencias |
| `npm run dev` | Levanta el servidor de desarrollo con recarga en caliente |
| `npm run build` | Genera el build de producción |
| `npm run preview` | Sirve localmente el build de producción |
| `npm run lint` | Ejecuta ESLint sobre todo el proyecto |

<!-- COMPLETAR: el README de la raíz de este repositorio es hoy la guía de planificación del parcial, no el README de la aplicación. La rúbrica exige que el README documente los pasos para instalar, ejecutar y probar la aplicación React. Hay que agregarle esas secciones (requisitos previos, install, dev, build, preview, lint, estructura y reglas de negocio) o mover la guía de planificación a `docs/` y dejar el README de la app en la raíz. -->

---

## 8. Trazabilidad con la rúbrica

| Criterio | Nivel objetivo | Dónde se evidencia en este informe | Artefacto externo | Estado |
| --- | --- | --- | --- | --- |
| C1 Diseño de wireframes | Sobresaliente (4) | §2, §3 | Wireframes v1 y v2 en Figma | Diseño listo; falta el enlace v2 |
| C2 Prototipos interactivos en Figma | Sobresaliente (4) | §4 | Página `03 Prototipo` | Construido; falta el enlace del prototipo |
| C3 Usabilidad y experiencia de usuario | Sobresaliente (4) | §5, §6 | Informe de pruebas (este mismo documento) | Requiere R1 y R2 ejecutadas y sus métricas |
| C4 Interacciones avanzadas | Sobresaliente (4) | §4.3, §4.4, §6.3 | Prototipo + aplicación | Completo en el prototipo; parcial en React |
| C5 Entorno de desarrollo con React | Sobresaliente (4) | §6, §7 | Repositorio + README | Parcial: falta `useEffect`, pruebas automatizadas y el README de la app |

---

## 9. Pendientes para completar antes de exportar

Los datos que solo el equipo puede aportar, agrupados por dónde se necesitan:

### 9.1 Datos de la portada

- Sección, docente y fecha de entrega.
- Integrante designado para subir el entregable a EVA (uno solo).
- Versión de Node.js usada en el entorno.

### 9.2 Enlaces

- Enlace del **prototipo interactivo** (archivo v2, página `03 Prototipo`), con permiso de lectura y verificado en ventana privada.
- Enlace del **archivo de wireframes v2**, si se entrega aparte del de v1.
- Confirmación de que el repositorio se puede leer sin permisos de escritura.

### 9.3 Pruebas de usabilidad (bloquea el nivel Sobresaliente de C3)

- Ejecutar **R1** con la ficha de tareas y el guion ya preparados; registrar métricas por tarea y SUS por participante.
- Redactar los hallazgos reales en la tabla `H-01` a `H-05`, con severidad de Nielsen y su solución aplicada en v2.
- Ejecutar **R2** sobre el prototipo corregido y completar la comparativa.
- Adjuntar consentimientos, guion y planilla como anexos del PDF.

> Sin una segunda ronda ejecutada, C3 se queda en "Logrado" (3.5) como máximo, aunque R1 esté impecable: la rúbrica de Sobresaliente pide pruebas **iterativas** y mejoras **validadas**.

### 9.4 Accesibilidad

- Recorrido completo por teclado sobre el prototipo y sobre la aplicación.
- Prueba con lector de pantalla (un recorrido básico alcanza) y su registro.
- Auditoría automatizada con Lighthouse o axe DevTools, con el reporte adjunto.

### 9.5 Implementación en React (impacta C5 y C4)

- Implementar el primer `useEffect` real: disponibilidad y detección de duplicados al cambiar la fecha.
- Llevar al código al menos una interacción avanzada del prototipo (calendario o contador de platos).
- Agregar pruebas automatizadas del flujo crítico (crear reserva sin duplicar horario).
- Completar el README con los pasos de instalar, ejecutar y probar.
- Corregir `lang="en"` y el `<title>` de `index.html`.
- Alinear la curva y la duración de las transiciones de `styles.css` con las del prototipo
  (`cubic-bezier(.2,.8,.2,1)`, 240 ms): es la prueba de que los tokens del diseño llegan al código.

### 9.6 Capturas y cierre

- Capturas de Figma y de la aplicación en ejecución para el PDF.
- Exportar a PDF y abrirlo una vez después de exportar.
- Video de respaldo de la demo (~90 s) y diapositivas de la sustentación.

---

## 10. Conclusiones

1. El problema del restaurante no es de falta de funcionalidades, sino de **falta de una fuente única de verdad sobre la ocupación**. Todo el diseño se organiza alrededor de eso: se muestra la disponibilidad, se bloquea el duplicado antes de confirmar y se resume el día en cuatro indicadores.
2. Los cuatro reportes responden a **cuatro preguntas distintas de la operación** y no a cuatro gráficos: cuántas reservas hay, cuánta gente viene, qué tan lleno está cada turno y qué se perdió.
3. El diseño avanza **de estructura a fidelidad**, no al revés: primero el wireframe en gris con las reglas marcadas, después el UI Kit y el prototipo con movimiento. Eso permitió detectar y corregir ocho defectos de construcción antes de invertir en detalle visual.
4. La accesibilidad se trató como requisito medible —contrastes, tamaños táctiles y señal redundante— y no como una declaración de intenciones.
5. La deuda principal está en la implementación React: la aplicación tiene la arquitectura y la navegación resueltas, y le faltan las interacciones de reserva y la verificación automatizada que la rúbrica pide para el nivel máximo del criterio de entorno.

---

## 11. Anexos

| Anexo | Contenido | Ubicación |
| --- | --- | --- |
| A | Guion de moderador, ficha de tareas y consentimiento informado | `docs/r1-kit-pruebas-usabilidad.md` |
| B | Registro de hallazgos y métricas de R1 y R2 | <!-- COMPLETAR --> |
| C | Reporte de accesibilidad (Lighthouse o axe) | <!-- COMPLETAR --> |
| D | Evidencia de construcción del diseño (pantallas, estados, cableado) | `odd/tasks/evidencia/` |
| E | Guías de trabajo por entregable | `docs/entregable-1-wireframes-y-prototipos-figma.md` … `docs/entregable-4-sustentacion-tecnica.md` |
