# Cliente · autenticación y reservas (React + localStorage)

Rama `feature/cliente-autenticacion-y-reservas`, creada desde `main` (`093a3c5`). Implementa en React las pantallas de autenticación y de reserva del cliente del prototipo de Figma `Hyig90ji56hAW0vmwhYuD5` (`03 Prototipo`), sin backend: todo el estado vive en `localStorage`.

## Specs

- **S1.** "Ahora toca hacer las páginas de autenticación (login y registro) y las páginas de reserva del cliente del prototipo de Figma. El panel de administración se hará en otra solicitud."
- **S2.** "Recuerda que este sitio no tiene backend por lo tanto todo va a quedar alojado en el localStorage ya que es solo una demostración para el examen parcial."
- **S3.** "Recuerda seguir los criterios sobresalientes de la rúbrica @docs/rubrica-parcial-interfaces-2.md ."
- **S4.** "Crea una nueva rama para esta solicitud y haz los commits necesarios."
- **S5.** "Si tienes dudas puedes preguntarme."
- **S6.** Preorden de platos: "Sí, como paso opcional del flujo", es decir `cliente-seleccion-platos` se implementa como paso opcional después de elegir mesa, sin bloquear la confirmación.
- **S7.** «Continuar con Google»: "Demostración: entra con cuenta demo". El botón crea o reutiliza una cuenta de demostración y deja la sesión iniciada.
- **S8.** «Mis reservas»: "Sembrar reservas de ejemplo". Al crear una cuenta se cargan 2 reservas próximas y 1 pasada de ejemplo, cancelables.

Pantallas del prototipo cubiertas: `cliente-login-desktop|mobile` (`2056:1686`, `2056:438`), `cliente-registro-desktop|mobile` (`2151:1802`, `2151:1862`), `cliente-disponibilidad-desktop|mobile` (`2056:2941`, `2056:521`), `cliente-seleccion-platos-desktop` (`2101:1566`) y su vacío (`2101:1768`), `cliente-reserva-nueva-desktop|mobile` (`2057:582`, `2056:653`), `cliente-confirmacion-desktop|mobile` (`2057:867`, `2056:2163`), `cliente-mis-reservas-desktop|mobile` (`2058:618`, `2056:2252`), `cliente-alta-demanda-desktop` (`2058:895`) como estado de la disponibilidad.

## Tasks

| ID | Spec | Tarea | Ruta | Estado y commit |
|---|---|---|---|---|
| T1 | S2 | `lib/cuenta.js` y `lib/reservas.js` puros (validación, slots, mesas, conflictos, folios) con tests | `src/lib` | hecho · `7f2247f` |
| T2 | S2, S8 | Stores `cuenta` y `reservas` con persistencia tolerante y semilla de ejemplo | `src/store`, `src/services` | hecho · `a6635a8` |
| T3 | S3 | Contenido y CSS del shell cliente y del split de autenticación | `src/content/cliente.js`, `src/styles/cliente.css` | hecho · `a6635a8`, `ec9582e` |
| T3b | S3 | AuthLayout, ClienteLayout, `RequiereSesion`, `Campo`, `Cabeceras` y `ToastBrand` con acción | `src/layout`, `src/components` | hecho · `bab883a` |
| T4 | S1 | `/login` y `/registro` con validación en vivo y «Continuar con Google» demo | `src/views/cliente/Login.jsx`, `Registro.jsx` | hecho · `162bd2e` |
| T5 | S1, S6 | `/reservar`: filtros, turnos, mesas, resumen, alta demanda | `src/views/cliente/Disponibilidad.jsx` | hecho · `3f69325` |
| T6 | S6 | `/reservar/platos`: buscador, categorías, carrito y subtotal | `src/views/cliente/Preorden.jsx` | hecho · `3f69325` |
| T7 | S1 | `/reservar/datos` y `/reservar/confirmacion/:folio` | `src/views/cliente/ReservaDatos.jsx`, `Confirmacion.jsx` | hecho · `20b444d` |
| T7b | S1 | `/mis-reservas` y `/cuenta` | `src/views/cliente/MisReservas.jsx`, `Cuenta.jsx` | hecho · `a41008c` |
| T8 | S3, S4 | Rutas, guardas de sesión y retiro del login heredado | `src/App.jsx`, `src/main.jsx` | hecho · `3be8d27` |
| T9 | S3 | README y este documento | `README.md`, `odd/tasks/` | hecho · `d23eb7a`, `66b498e` |

## Estado final

Feature **cerrada y verificada** el 2026-11-02 sobre `feature/cliente-autenticacion-y-reservas` (12 commits desde `main` `093a3c5`). El usuario validó el funcionamiento en el navegador (L15).

- **Push y pull request:** decisión y ejecución del usuario. Esta rama no se pusheó ni se abrió PR desde la sesión.
- **Alcance entregado:** login, registro, disponibilidad, preorden opcional, datos, confirmación, mis reservas y cuenta, en escritorio y mobile, sin backend.
- **Fuera de alcance:** panel de administración (S1, otra solicitud).

### Verificación

| Check | Resultado |
|---|---|
| `npm test` | 17 archivos, **141 tests** en verde |
| `npm run lint` | sin errores |
| `npm run build` | build de producción correcto |
| Reglas de negocio | 44 tests nuevos en `lib/cuenta` (16) y `lib/reservas` (28); `lib/horario` conserva sus 14 |
| Persistencia | 17 tests nuevos de los dos reducers (8 cuenta, 9 reservas) sobre hidratación con datos inválidos |
| Vistas | 22 tests de interacción: auth 8, disponibilidad y preorden 6, datos y confirmación 4, mis reservas y cuenta 4 |
| Total | 83 tests nuevos; la suite pasa de 58 a **141** sin tocar los tests existentes |

### Límites conocidos

- **Sin backend, sin seguridad real**: `localStorage` es editable desde el navegador. La contraseña se guarda como huella djb2 para no dejarla en texto plano, pero no protege nada. El README lo declara.
- **`/cuenta` no está en el prototipo**: el cuarto ítem de la tab bar mobile («Cuenta») necesitaba destino; se resolvió con una pantalla mínima de sesión, ayuda y salida (L5).
- **Ocupación simulada**: la ocupación de mesas es determinista por fecha, hora y mesa, no proviene de un servidor. Las reservas reales del navegador siempre tienen prioridad y bloquean la mesa.
- **«Ayuda»** enlaza a `/contacto` del sitio público; el prototipo no diseña esa pantalla.

## Log

- **L1.** Pedido del usuario, verbatim: "Ahora toca hacer las páginas de autenticación (login y registro) y las páginas de reserva del cliente del prototipo de Figma. El panel de administración se hará en otra solicitud. Recuerda que este sitio no tiene backend por lo tanto todo va a quedar alojado en el localStorage ya que es solo una demostración para el examen parcial. Recuerda seguir los criterios sobresalientes de la rúbrica @docs/rubrica-parcial-interfaces-2.md . Crea una nueva rama para esta solicitud y haz los commits necesarios. Si tienes dudas puedes preguntarme."
- **L2.** Rama `feature/cliente-autenticacion-y-reservas` desde `main` (`093a3c5`).
- **L3.** Exploración: el `App.jsx` ya enruta `/login` a un `views/Login.jsx` heredado de la plantilla Bootstrap (formulario en inglés, sin lógica); `/panel` y `/panel/listarmesa` son andamios del panel de administración y quedan fuera de alcance. El prototipo se inspeccionó con el MCP `pi-figma-remote` (cuenta `Alexander`, `iv42302032@idat.pe`): capturas de las seis pantallas de cliente en desktop y mobile más los estados de alta demanda, preorden y preorden vacío.
- **L4.** Decisiones del usuario: preorden como paso opcional (S6), «Continuar con Google» entra con cuenta demo (S7), «Mis reservas» arranca con reservas de ejemplo (S8).
- **L5.** Decisiones tomadas por el asistente, revisables: el login y el registro comparten `AuthLayout` (split 50/50 en desktop, header de 56 px con título en mobile); el área de cliente usa un shell propio (`ClienteLayout`: topbar de 72 en desktop, header de 56 más tab bar de 64 en mobile); «Ayuda» del topbar enlaza a `/contacto` del sitio público para no inventar una pantalla; la contraseña se guarda como huella no reversible de demostración, nunca en texto plano, y se documenta que no es seguridad real.
- **L6.** Riesgo asumido y anotado: al no haber backend, cualquier persona con acceso al navegador puede leer o editar `localStorage`. El alcance es una demostración de examen parcial; el README lo declara.
- **L7.** Defecto de delegación: los tres `gentle-ai-worker` lanzados para las vistas fallaron con «assistant reported an error» y **0 llamadas de herramienta** (turno 1). Es un defecto del runtime de subagentes, no de las tareas. No se reintentó la delegación: el trabajo de las ocho vistas y sus tests se hizo inline, en el orden del contrato `cliente-vistas-contrato.md`.
- **L8.** Corrección de diseño respecto del contrato: los turnos «ocupados» **no** se deshabilitan. Si se deshabilitaran, la lista de espera nunca sería alcanzable en una demo de un solo navegador; ahora se pueden elegir y abren el estado de alta demanda, que es el que ofrece la espera. La nota «las franjas en gris ya no tienen mesas» se mantiene porque el estado sigue siendo visible.
- **L9.** Corrección de diseño: en el estado de alta demanda se oculta el resumen lateral. El prototipo de esa pantalla no tiene columna de resumen y duplicaba el botón principal.
- **L10.** Bug encontrado por un test: `Cuenta` y `MisReservas` se renderizaban un instante con `sesion` nula al cerrar sesión. Se agregó el guardia `if (!sesion) return <Navigate to="/login" replace />`.
- **L11.** Ajuste de negocio: `reservasProximas` y `reservasPasadas` dejan fuera las canceladas; sin eso, una reserva cancelada seguía apareciendo en «Mis reservas». Cubierto por un test en `lib/reservas.test.js`.
- **L12.** Los tests de vista se separaron en `auth`, `disponibilidad`, `datos-confirmacion` y `mis-reservas-cuenta` para que cada commit lleve el comportamiento y su prueba juntos.
- **L13.** Cortes de commits (unidad revisable, línea base 400 líneas autoradas): `7f2247f` lib + storage (1152 líneas, el corte más grande; se aceptó porque es código puro con sus tests y no toca interfaz), `a6635a8` stores + contenido, `ec9582e` CSS del área, `bab883a` layouts y componentes, `162bd2e` login y registro, `3f69325` disponibilidad y preorden, `20b444d` datos y confirmación, `a41008c` mis reservas y cuenta, `3be8d27` rutas y retiro del login heredado. El total de la rama supera las 400 líneas (≈6,5k): es una feature completa de ocho pantallas con su design system, no un cambio único; el README documenta el flujo para que la revisión pueda ir commit por commit.
- **L14.** Verificación final: `npm test` (141 tests), `npm run lint` y `npm run build` en verde sobre `HEAD`. No se verificó visualmente en navegador desde la sesión (el entorno no tiene navegador); la fidelidad se apoya en las capturas del prototipo, los tokens del design system y los tests de comportamiento.
- **L15.** Validación del usuario, verbatim: "Listo si funciona, puedes finalizar esta tarea, yo hará el push y pr respectivos". La verificación en navegador la hizo el usuario y quedó conforme: la feature se cierra y el push y el PR quedan a su cargo.
- **L16.** Cierre: no queda ninguna tarea pendiente en esta rama. La única deuda documentada es la del panel de administración, que pertenece a otra solicitud.
