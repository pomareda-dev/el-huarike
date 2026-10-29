# Feature v2 — Carta editable, selección de platos y reportes con KPI

Rama a crear: `feature/carta-platos-reportes`. Alcance de esta etapa: **solo Figma** (wireframes y prototipo). El código React se alinea después del informe de usabilidad. Archivo `Hyig90ji56hAW0vmwhYuD5`.

## Specs

- **S1.** "Necesito agregar una sección en el panel de administración que permita modificar la carta"
- **S2.** "Necesito que el cliente pueda seleccionar sus platos dentro de la reserva de su mesa."
- **S3.** "Hay que definir los 'Reportes' que se van a mostrar en el panel de administración con Cards de KPI pero no tengo idea de qué infomación puede ser relevante para estos reportes, ayúdame en eso"
- **S4.** Decisión de etapa: "Solo Figma en esta etapa" — wireframes de las pantallas nuevas y prototipo v1.1 cableado; nada de React.
- **S5.** Decisión de modelo: "Simple: plato, categoría, precio, disponibilidad" — nombre, categoría, precio, descripción, disponible sí/no y foto. Sin variantes, sin modificadores, sin costos.
- **S6.** Decisión de reportes: "Versión mínima: 4 KPIs de hoy" más el listado de reservas del día. Los 10 KPI propuestos quedan como evolución posterior.
- **S7.** Secuencia acordada: la **pantalla de reserva no se modifica antes de R1**. R1 se corre sobre v1; v2 aplica los hallazgos y suma los flujos nuevos.
- **S8.** Copy en español peruano neutro, sin voseo, y datos de prueba plausibles y consistentes con v1 (fecha `24/10/2024`, turno `20:00`, mesa `Mesa 4 · 4 personas · Salón`).
- **S9.** Reutilizar sin excepción las fundaciones (`marca`, `estado`, `prototipo`), los estilos de texto y el UI Kit existentes. Si aparece un patrón nuevo, primero se crea como componente en `02 UI Kit`, después se usa.

## Pantallas nuevas (8)

| Frame | Rol | Contenido clave | Estados |
| --- | --- | --- | --- |
| `admin-carta-desktop` | Admin | Lista de platos por categoría, buscador, filtro disponible/agotado, precio, acciones editar/duplicar/desactivar, paginación | vacío, cargando, error |
| `admin-plato-editar-desktop` | Admin | Formulario: nombre, categoría, precio, descripción, disponible, placeholder de foto; guardar/cancelar | validación, error, guardado |
| `admin-categoria-desktop` | Admin | Categorías con orden y cantidad de platos; crear y renombrar | vacío, error |
| `admin-carta-mobile` | Admin | Lista compacta con toggle de disponibilidad y acceso al formulario | vacío |
| `cliente-seleccion-platos-desktop` | Cliente | Carta por categorías con búsqueda, agregar/quitar platos con contador, resumen lateral con subtotal y "Continuar" | vacío, alta demanda, error |
| `cliente-seleccion-platos-mobile` | Cliente | Misma tarea en 375 con barra inferior fija de subtotal y acción | vacío, error |
| `admin-reportes-desktop` | Admin | Fila de 4 KPI cards del día, selector de fecha, gráfico de ocupación por turno y listado de reservas del día | vacío, cargando, error |
| `admin-reportes-mobile` | Admin | KPI cards en 2 columnas y listado del día | vacío |

## Pantallas que se modifican (4)

| Frame | Cambio |
| --- | --- |
| `cliente-reserva-nueva-desktop` / `-mobile` | Suma el paso de selección de platos y el subtotal en el resumen |
| `cliente-confirmacion-desktop` / `-mobile` | Muestra el detalle de platos preordenados junto al folio |
| `admin-reserva-detalle-desktop` | Bloque de preorden visible para el salón y la cocina |
| Sidebar admin | Ítem nuevo "Carta" y "Reportes" |

Estas cuatro se tocan **después** de R1, nunca antes.

## Los 4 KPI del día (S6)

| KPI | Card | Decisión que habilita | De dónde sale el dato |
| --- | --- | --- | --- |
| Reservas de hoy | `24` con delta vs ayer | Cuánto personal y mise en place preparar | Conteo de reservas del día |
| Comensales esperados | `86` personas | Compras del día: no es lo mismo 24 reservas de 2 que de 6 | Suma de `personas` |
| Ocupación por turno | Almuerzo 41 % · Cena 78 % | Dónde empujar una promo: el turno flojo | Reservas por franja sobre capacidad |
| No-show y cancelaciones | `3` de 24 (12 %) | Si conviene pedir seña o confirmar por WhatsApp | Estado de la reserva |

Debajo de las cards, el listado de reservas del día con hora, cliente, personas, mesa y estado. Cada card tiene su estado vacío: un panel de reportes sin historial arranca en cero y eso hay que diseñarlo, no suponerlo.

## Supuestos declarados (corregir si no van)

1. La selección de platos es una **preorden opcional**: se puede reservar sin elegir platos. No se cobra seña ni se paga en el prototipo.
2. La preorden se puede editar hasta **2 horas antes** del turno; después queda bloqueada.
3. **No se agregan roles nuevos**: la carta y los reportes los ve el mismo administrador que hoy gestiona reservas y mesas.
4. El plato agotado **no desaparece** de la carta: se muestra como no disponible (evita el "¿por qué no está el cebiche?").
5. Los precios son en soles con IGV incluido, como ya declara la carta del sitio.

## Decisiones abiertas para más adelante

- Variantes de plato (personal/familiar) y modificadores ("sin picante", "extra chicha"): fuera de esta etapa por S5.
- Costo por plato para margen: fuera de esta etapa; habilitaría el KPI de rentabilidad.
- Pago de seña o prepago de la preorden: no se diseña ahora.
- Los 6 KPI restantes de la propuesta (ticket promedio, top y bottom de platos, ingresos por categoría, preorden por turno, clientes recurrentes): evolución posterior a la entrega.

## Tasks

| ID | Spec | Tarea | Estado |
| --- | --- | --- | --- |
| T1 | S7 | Correr R1 sobre v1 y registrar hallazgos | bloqueado por el usuario |
| T2 | S1,S5 | Carta editable: 4 frames grises y 4 de alta fidelidad | hecho |
| T3 | S2,S5 | Selección de platos del cliente: 2 frames grises y 2 de alta fidelidad (desktop + mobile) | hecho |
| T4 | S3,S6 | Reportes con KPI: 2 frames grises y 3 de alta fidelidad | hecho |
| T5 | S9 | Componentes nuevos en `02 UI Kit`: `DishCard`, `CartRow`, `Counter`, `KpiCard`, `BarChart`, `Switch` y dos variants de `Sidebar`; más `Categoria`/`Descripcion` en `DishCard` y `Personas`/`Mesa` en `ReservationRow` | hecho (evidencia `kit-v2.md`) |
| T6 | S7 | Cablear los flujos nuevos en el prototipo | hecho salvo los cambios que pida R1 (evidencia `cableado-v2.md`) |
| T7 | S8 | Verificación: contraste de lo nuevo, targets, estados vacíos, alcanzabilidad | hecho: 13/13 alcanzables tras el cableado |

## Log

- **L1.** Pedido del usuario, verbatim en S1–S3, más la pregunta de secuencia. Respuesta de arquitectura: el entregable 2 exige dos rondas con ≥5 participantes y R1 sobre v1, así que R1 va antes de tocar la pantalla de reserva.
- **L2.** Decisiones del usuario a las cuatro preguntas: orden (push+PR → R1 → v2 → R2 → informe), alcance (solo Figma), modelo de plato simple y reportes mínimos de 4 KPI.
- **L3.** PR #6 de v1 abierto y rama publicada antes de empezar v2, para dejar v1 congelada como base de R1.
- **L4.** Este documento se escribe antes de cualquier escritura en Figma de la v2, y las 4 pantallas compartidas con v1 quedan explícitamente bloqueadas hasta que R1 termine.
- **L5.** PR #6 mergeado a `main` el 2026-10-27T01:20:50Z (`6235324`). Rama `feature/carta-platos-reportes` creada desde ese `main` limpio, sin arrastrar los commits de v1.
- **L6.** Contrato de construcción escrito en `carta-platos-reportes-dsl.md`: regiones nuevas E (`x=6400`), F (`x=8000`) y G (`x=9600`) como `SECTION` para no romper la restricción de `NAVIGATE` medida en v1; 13 frames (8 principales + 5 de estado vacío/cargando/validación); 6 componentes nuevos y 2 variants de `Sidebar`. La v2 crece en alta fidelidad dentro de `03 Prototipo`: `01 Wireframes` es evidencia cerrada de C1 y la v1 decidió no modificarla (S8 de `prototipo-alta-fidelidad.md`), así que repetir gris lo que ya está resuelto en el kit no agrega evidencia y sí trabajo.
- **L7.** T5 incluye `Switch` y `Counter` además de los cuatro componentes del inventario inicial: el `Switch` es el control que el requerimiento pide para disponibilidad ("toggle"), y el `Counter` es la pieza que hace visible la cantidad elegida sin depender del color ni de un badge.
- **L8.** Decisión del usuario sobre la fidelidad: **grises primero en una página nueva y alta fidelidad después**. Fase 0 = 8 wireframes grises en `05 Wireframes v2` (el archivo ya no tiene el tope de 3 páginas desde la migración a Education), sin frames de estado: los estados se declaran en la tarjeta de especificación y se dibujan en alta fidelidad. Fase 1 = los 13 frames de alta fidelidad en las regiones E/F/G de `03 Prototipo`. Ambas fases detalladas en `carta-platos-reportes-dsl.md` §10 y §2–§5.
- **L9.** Fase 0 cerrada: página `05 Wireframes v2` (`2080:2`), lienzo `2080:3` (3655 × 6902) y las 8 pantallas nuevas en gris con su tarjeta de especificación. Evidencia completa, medidas por lectura del canvas y defectos corregidos en `odd/tasks/evidencia/wireframes-v2.md`. La v1 quedó intacta (35 hijos y 4738 × 34 629 en `01 Wireframes`).
- **L10.** La delegación no fue utilizable en este turno: los tres workers fallaron al arrancar («assistant reported an error», cero llamadas de herramienta) y las seis celdas restantes se hicieron inline. Se registra como desvío en la evidencia; no se reintentó porque el fallo fue del modelo del subagente.
- **L11.** Dos convenciones nuevas fijadas en el contrato a raíz de lo medido: (1) las anotaciones van en la celda, debajo del frame, con borde discontinuo y prefijo «Anotación · », nunca absolutamente encima del contenido; (2) toda fila apilada dentro de una card de ancho fijo debe ser `FILL` después del `appendChild`, porque si no, colapsa a cero de ancho. La segunda fue la causa de cuatro defectos en esta fase.
- **L12.** T5 cerrado: bloque `03 · Carta y reportes` (`2091:202`) con `Counter`, `Switch`, `DishCard` (8 variants), `CartRow`, `KpiCard`, `BarChart`, más `activo=carta` y `activo=reportes` en el `Sidebar` existente. Las cuatro variants de v1 del sidebar y el resto del kit quedaron intactos, así que ninguna pantalla de v1 cambia. Evidencia y seis defectos corregidos en `odd/tasks/evidencia/kit-v2.md`.
- **L13.** Fase 1 cerrada en lo construible sin R1: 13 frames de alta fidelidad en las regiones E (`2096:1110`), F y G de `03 Prototipo`, todos con instancias del kit y tarjeta de especificación, y los 5 estados vacío/cargando/validación. Evidencia, siete clases de defecto y límites en `odd/tasks/evidencia/alta-fidelidad-v2.md`. Las regiones de v1 no se tocaron.
- **L14.** T7 queda parcial a propósito: contraste, targets y estados verificados; la alcanzabilidad exige el cableado de T6, que depende de R1. No se declara verificado lo que no se midió.
- **L15.** Huecos de kit detectados y dejados como pendientes explícitos: `DishCard` sin `Descripcion`/`Categoria` y `ReservationRow` sin personas/mesa/fecha, `BarChart` sin variant compacta para mobile. Son componentes de v1 y no se modificaron en esta rama.
- **L16.** Corte de rebanada: los commits `4326abb`, `58c4eaf`, `2437364`, `f5289a8` y `8afef0e` forman la primera rebanada de la rama (401 líneas autoradas). La siguiente unidad abre rebanada nueva, y arranca por el cableado de T6 cuando R1 cierre.
- **L17.** Huecos de copy del kit cerrados al nivel del set (no de la variant): `addComponentProperty` solo se puede llamar en el `COMPONENT_SET`, y desde ahí se bindea el texto de cada variant. `DishCard` ganó `Categoria` y `Descripcion` en las 4 variants `tarjeta`; `ReservationRow` ganó `Personas` y `Mesa` en sus 3 variants. Los defaults son los textos previos, así que las pantallas de v1 no cambian. Se corrigió además el wrap de nombre y descripción de la tarjeta, que en la grilla de tres columnas recortaba el copy.
- **L18.** T6 cableado: 40 aristas entre pantallas, 204 nodos con reacciones (157 de v1 intactas) y 10 beginning points, cinco de ellos nuevos. Auditoría de alcanzabilidad: 13/13 pantallas nuevas alcanzables, los dos estados a dos saltos y ninguna sin salida. Detalle, formato de reacción (`actions`, no `action`) y el defecto de los botones ocultos en `odd/tasks/evidencia/cableado-v2.md`.
- **L19.** Queda sin aplicar lo que R1 haya marcado sobre las cuatro pantallas compartidas: no hay registro de hallazgos en el repo, y no se inventan. Cuando exista, entra como unidad nueva sobre esta misma rama.
- **L20.** Corte de la segunda rebanada: `0cd1cec` y `ea57ab8` (468 líneas autoradas acumuladas). La próxima unidad —lo que R1 marque sobre las cuatro pantallas compartidas— abre rebanada nueva.
- **L21.** Cierre de la sesión por cambio de requerimientos: el usuario recibió entregables nuevos y abre una sesión aparte para evaluar qué hay y qué falta contra esa nueva solicitud. Estado al cerrar: rama `feature/carta-platos-reportes` con 9 commits de trabajo (contrato, fase 0 gris, kit, 13 frames de alta fidelidad, cableado) más el registro parcial de R1; 13/13 pantallas alcanzables, 204 nodos con reacciones, 10 beginning points. R1 tiene 1 de 5 participantes (P1: 6/6 tareas, SEQ 6-7, SUS 97.5) y la matriz de hallazgos vacía, así que **no se aplicó ningún cambio sobre las cuatro pantallas compartidas con v1**. Pendientes que hereda la próxima sesión: completar R1 o documentarlo como piloto, aplicar hallazgos si existen, y publicar la rama con su PR.
- **L22.** Tercer corte de rebanada: `1dae7bb` y este cierre (561 líneas autoradas acumuladas). Lo que pida la nueva solicitud abre rebanada nueva.

## Para retomar en otra sesión

Leer en este orden: `carta-platos-reportes-v2.md` (specs, tasks y log), `carta-platos-reportes-dsl.md` (contrato de construcción y convenciones de Figma) y las cuatro evidencias: `wireframes-v2.md`, `kit-v2.md`, `alta-fidelidad-v2.md`, `cableado-v2.md`. El archivo Figma es `Hyig90ji56hAW0vmwhYuD5`: la v2 vive en `05 Wireframes v2` (`2080:2`) y en las regiones E (`2096:1110`), F y G de `03 Prototipo`; las regiones A, B y C son de v1 y no se tocan sin un hallazgo que lo justifique.
