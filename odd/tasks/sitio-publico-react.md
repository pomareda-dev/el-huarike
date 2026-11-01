# Sitio público El Huarike en React (entregable 3, C5)

Rama `feature/sitio-publico-react`. Implementa las 5 páginas públicas del wireframe (`01 Wireframes` de Figma) con Bootstrap 5 + react-bootstrap, respetando los tokens y estilos de texto del prototipo de alta fidelidad (`marca`, `estado`, `display/*`, `ui/*`, `elevacion/*`). Sin backend: la interactividad se resuelve con `useState`/`useEffect`, Context + `useReducer` y `localStorage`.

## Specs

- **S1.** Pedido, verbatim:

  > Ahora si toca implementar el sitio público de El Huarike con React. Empezaremos por las páginas públicas que están en el Prototipo de Figma:
  > - Inicio
  > - Carta
  > - Promociones
  > - Nosotros
  > - Contacto
  > Se tiene que usar bootstrap y react-bootstrap respetando el design system que se utilizó para el prototipo de Figma.
  > Esta web no va a llevar un backend porque la evaluación de la rública no lo solicita, solo es una demostración de Frontend, sin embargo creo que para la interactividad es necesario utilizar alguna alternativa, ayudame a decidir la ideal según lo que señala o permite la rúbrica @docs/rubrica-parcial-interfaces-2.md , por ejemplo un gestor de estados como Zustand, o un LocalStorage me imagino.
  > Las imagenes las voy a agregar aparte, solo necesito que me dejes indicado qué imagen se debe de mostrar.
  > Si tienes más preguntas puedes hacemelas.

- **S2.** Stack obligatorio: **Bootstrap 5 + react-bootstrap** para la estructura y los controles, con el **design system del prototipo de Figma** como fuente de color, tipografía, espaciado, radios y elevación.
- **S3.** Sin backend: la evaluación no lo pide. La persistencia y el estado son de demostración de frontend.
- **S4.** Estado e interactividad, decidido por el usuario: **Context + useReducer + localStorage**. Razón registrada: `localStorage` está nombrado textualmente por la rúbrica (C5, "Persistencia con localStorage o API mock con datos semilla reproducibles") y Zustand no aparece en ningún criterio; cero dependencias nuevas para el runtime.
- **S5.** CTA «Reservar», decidido por el usuario: **lleva a la ruta `/login` que ya existe**. El flujo de reservas en React no forma parte de esta rama.
- **S6.** Calidad, decidido por el usuario: **Vitest + React Testing Library sin CI**. Tests a mano con `npm test`, documentados en el README.
- **S7.** Imágenes: el usuario las agrega después. El código debe **indicar exactamente qué imagen va en cada lugar** y verse completo mientras no existan (placeholder art-dirigido, igual que el prototipo).
- **S8.** Alcance: las 5 páginas públicas del wireframe (`/`, `/carta`, `/promociones`, `/nosotros`, `/contacto`), desktop 1440 y mobile 375. `/login` y el panel quedan fuera de alcance y no se tocan.
- **S9.** `/servicios` desaparece: el wireframe y el prototipo definen Inicio · Carta · Promociones · Nosotros · Contacto (conflicto ya identificado en `prototipo-handoff-react.md` §3).
- **S10.** Copy: el real del sitio (`sitio-publico-wireframes.md` §S7) más datos de prueba plausibles, en español peruano neutro ("Elige", "Confirma"), sin voseo.

## Design system (leído del Figma `Hyig90ji56hAW0vmwhYuD5`)

Variables `marca`: `primario #0B2E4F`, `primario-hover #123C63`, `accion #1668A8`, `accion-hover #12568C`, `accion-suave #E8F0F7`, `acento #E9B10B`, `acento-suave #FDF0C8`, `fondo #F7F9FB`, `superficie #FFFFFF`, `superficie-alterna #F1F5F8`, `texto #0A1A26`, `texto-secundario #52646F`, `borde #D7DEE4`, `borde-fuerte #76858F`, `foco #1668A8`.
Variables `estado`: `exito #1B6B3A` / `#E4F3E9`, `error #B3261E` / `#FBE9E7`, `alerta #8A5A00` / `#FFF4D6`, `info #1668A8` / `#E8F0F7`.
Escala de espaciado: 8 · 16 · 24 · 32 · 40 · 48 · 64 · 80. Radios: 0 · 4 · 8 · 12 · 16 · 999. Bordes: 1 · 2.
Estilos de texto: `display/hero` 56/62 −1.5 % · `display/titulo-pagina` 40/48 −1 % · `display/titulo-seccion` 28/36 −0.5 % · `display/cifra` 34/40 · `ui/titulo-card` 18/24 · `ui/subtitulo` 16/22 · `ui/cuerpo` 15/22 · `ui/cuerpo-fuerte` 15/22 · `ui/etiqueta` 12/16 4 % · `ui/caption` 13/18 · `ui/boton` 15/20 · `ui/dato` 24/32 −0.5 %.
Elevaciones: `1` `0 1px 3px /.08 + 0 1px 2px /.06` · `2` `0 4px 12px /.10 + 0 1px 3px /.06` · `3` `0 12px 28px /.14 + 0 2px 6px /.08` · `overlay` `0 24px 64px /.28 + 0 4px 12px /.12`, todas con tinta `#0A1A26`.
Componentes: `Button` 44 de alto, radio 10, padding 12/24; `Badge` 28, radio 999, padding 5/10; `Chip` 42, radio 999, padding 9/16 (en mobile sube a 44 por target táctil); cards radio 14.
Reglas duras: **el amarillo nunca lleva texto blanco**; ningún estado se comunica solo con color; foco visible; targets ≥ 44 en mobile.

## Tasks

| ID | Spec | Tarea | Ruta | Commit |
| --- | --- | --- | --- | --- |
| T1 | S2 | Tokens, tema de Bootstrap y base tipográfica (`styles/tokens.css`, `styles/public.css`, `index.html`) | inline | `0933654` |
| T2 | S4,S6 | Estado y persistencia: `services/storage.js`, `store/siteReducer.js`, `store/SiteProvider.jsx`, `lib/horario.js` + Vitest configurado | inline | `d7e7bf2` |
| T3 | S2 | Componentes UI del design system: `Icon`, `Button`, `Badge`, `Chip`, `Photo`, `SectionHeading`, `EmptyState`, `Rating`, `ToastBrand` | inline | `fb0e121` |
| T4 | S1,S9 | Shell público: `Topbar`, `Header` (offcanvas mobile), `Footer` (acordeones mobile), `PublicLayout`, `NotFound`, rutas de `App.jsx` | inline | `5f9799e` |
| T5 | S1,S7 | Página Inicio | inline | `9890dd0` |
| T6 | S1,S7 | Página Carta | inline | `6089656` |
| T7 | S1,S7 | Página Promociones | inline | `8e0b6e2` |
| T8 | S1,S7 | Página Nosotros | inline | `d9c0503` |
| T9 | S1,S7 | Página Contacto | inline | `05479c5` |
| T10 | S6 | 56 tests de las reglas observables (store, storage, horarios, cinco vistas y shell) | inline | con T2 y T5-T9 |
| T11 | S7 | `docs/imagenes-sitio-publico.md`: inventario exacto de imágenes | inline | `docs` |

## Log

- **L1.** Pedido del usuario, verbatim en S1.
- **L2.** Exploración: el repo tiene Vite + React 19 + React Router 7 + Bootstrap 5 + react-bootstrap instalados y las vistas públicas siguen siendo la plantilla del curso (`/servicios`, tarjetas de precios, newsletter). El Figma tiene las 5 páginas públicas **solo en wireframe gris**; la alta fidelidad cubre la app de reservas. Se leyó el design system real por MCP (variables, estilos de texto, elevaciones y geometría de Button/Badge/Chip) en lugar de reusar el resumen del handoff.
- **L3.** Tres decisiones del usuario: estado `Context + useReducer + localStorage`, CTA «Reservar» → `/login`, tests `Vitest` sin CI.
- **L4.** Recomendación registrada sobre el gestor de estado: la rúbrica nombra `localStorage` y no menciona Zustand; sumar una dependencia no agrega puntos y sí riesgo de entrega, así que el store propio es la opción con respaldo textual.
- **L5.** Delegación evaluada y descartada: las cinco páginas comparten los mismos componentes, el mismo archivo de contenido y el mismo CSS, así que partirlas entre workers habría producido cinco estilos distintos. Se implementan inline.
- **L6.** T1 cerrado. Los tokens se leyeron del Figma por MCP en lugar de copiarlos del handoff: así entraron los valores que el resumen no tenía (`primario-hover #123C63`, `accion-suave #E8F0F7`, `acento-suave #FDF0C8`, `superficie-alterna #F1F5F8`, escala de espaciado 8–80, radios 0/4/8/12/16/999 y las cuatro elevaciones con sus dos capas). También se midió la geometría real de `Button` (44 de alto, radio 10, padding 12/24), `Badge` (28, pill) y `Chip` (42, pill — en el sitio sube a 44 por el target táctil).
- **L7.** T2 cerrado con 30 tests unitarios: adaptador de almacenamiento (clave ausente, JSON roto, cuota excedida, almacenamiento bloqueado), reducer (promo, borrador con acotado de personas, historial con tope de 10, saneamiento de lo hidratado) y horarios (`abierto ahora`, próxima apertura, turnos por día, fechas sin pasado). El estado se persiste entero en `elhuarike.sitio.v1`.
- **L8.** T3 cerrado. Defecto propio corregido: el `Button` de react-bootstrap pone `role="button"` en cualquier ancla, así que un `Button as={Link}` no era un enlace para lectores de pantalla ni para los tests. El componente ahora renderiza el elemento directamente cuando recibe `as` y traduce `disabled` a `aria-disabled` con `preventDefault`.
- **L9.** Delegación intentada y no utilizable: las cinco vistas se enviaron a `gentle-ai-worker` en paralelo con el contrato `sitio-publico-react-contrato.md` y, aunque el contrato existía, los cinco workers fallaron con «assistant reported an error» sin escribir un solo archivo. Es el mismo fallo registrado en `carta-platos-reportes-v2.md` L10. No se reintentó: se hicieron inline. El contrato queda como documentación del sistema de componentes.
- **L10.** T4–T9 cerrados. 56 tests en total (store, storage, horarios, Inicio, Carta, Promociones, Contacto y shell), `npm run lint` limpio y `npm run build` sin advertencias.
- **L11.** Desvíos conscientes respecto del wireframe, todos por contradicción entre documentos:
  1. La promo «After office 2×1 en piqueos» (18:00–21:00) del wireframe no cabe en el horario publicado (los almuerzos cierran a las 17:00), así que se reemplazó por «Desayuno criollo S/ 19», que sí ocurre en la franja de desayunos.
  2. El widget de reserva ofrece solo los turnos publicados (desayuno 8:00–12:00, almuerzo 12:00–17:00). El prototipo de la app usa un turno de cena a las 20:00 que no está en la carta de horarios del sitio: queda como pendiente de alinear.
  3. El CTA «Reservar» lleva a `/login`, la ruta que ya existe (S5). El flujo de reservas en React es de la siguiente rama.
  4. `/servicios` se elimina: no existe en el wireframe ni en el prototipo (S9).
- **L12.** Cortes de rebanada: `0933654` + `d7e7bf2` (3 078 líneas, base de estilos y estado), `fb0e121` + `5f9799e` (componentes y shell), y una rebanada por vista más el módulo de contenido. La cifra acumulada supera las 400 líneas por la naturaleza de la feature (cinco páginas construidas desde cero con su sistema de diseño); los commits quedan separados por tarea para que la revisión se pueda hacer por unidad.
- **L13.** Sobre el gestor de estado (la pregunta del pedido): la rúbrica nombra `localStorage` en C5 («Persistencia con `localStorage` o API mock con datos semilla reproducibles») y no menciona Zustand en ningún criterio. La opción elegida no agrega dependencias de runtime, deja `useState`/`useEffect` donde la rúbrica los exige y concentra las acciones en un reducer testeable. Vitest y RTL son dependencias de desarrollo aprobadas por el usuario (S6); no hay CI.
