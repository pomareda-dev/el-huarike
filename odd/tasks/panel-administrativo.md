# Panel administrativo El Huarike — implementación React

Rama `feature/panel-administrativo`, creada desde `main` el 2026-11-02. Implementa el panel del prototipo de Figma `Hyig90ji56hAW0vmwhYuD5` (`D - Admin desktop` y `F - Admin mobile`) con login único por rol. Alcance cerrado con el usuario antes de escribir código.

## Specs

- **S1.** Pedido original: "Ahora toca implementar el panel administrativo de El Huarike siguiendo el diseño del prototipo de Figma. Es un login único para el dashboard de reservas y el panel de administrador, la diferencia es el rol del usuario. Si tienes preguntas puedes hacermelas. Crea una nueva rama para hacer esta implementación y haz los commits necesarios."
- **S2.** Alcance elegido: **"Panel completo (6 secciones)"** — Reservas, Calendario, Mesas, Carta (categorías + editar plato), Reportes y Usuarios.
- **S3.** Mesas: **"Las 12 mesas reales de la app"** (Salón/Terraza, 38 asientos de `src/lib/reservas.js`). El panel usa la misma fuente que el flujo del cliente; una mesa inactiva deja de ofrecerse en `/reservar`.
- **S4.** Carta: **"Editable y conectada"** — crear, editar y cambiar disponibilidad; la carta pública `/carta` y la preorden del cliente reflejan el cambio, incluido el estado «Agotado».
- **S5.** Mobile: **"Desktop + mobile como el Figma"** — shell mobile con header y tab bar; Reservas, Calendario, Mesas y «Más» (Carta, Reportes, Usuarios, salir).
- **S6.** Login único: `/login` valida la cuenta guardada; al entrar, el rol decide el destino (`admin` → `/panel`, `cliente` → `/reservar` o la ruta pedida). Las rutas `/panel/*` quedan protegidas por rol; sin sesión vuelven a `/login` y un cliente vuelve a `/reservar`.
- **S7.** Fuente de diseño: frames `admin-reservas-lista-desktop` (`2062:662`), `admin-calendario-desktop` (`2062:663`), `admin-reserva-nueva-desktop` (`2062:664`), `admin-reserva-detalle-desktop` (`2062:665`), `admin-mesas-desktop` (`2062:666`), `admin-carta-desktop` (`2096:1111`), `admin-categoria-desktop` (`2098:1321`), `admin-plato-editar-desktop` (`2098:997`), `admin-reportes-desktop` (`2099:1105`), `admin-usuarios-desktop` (`2152:1847`), estados vacío/error (`2062:667`), overlays (`2059:802`, `2059:813`) y las pantallas `F - Admin mobile` (`2226:3120`). Tokens y tipografía salen de `src/styles/tokens.css`; no se inventan hexadecimales.
- **S8.** Entrega: rama nueva (hecha) y commits por unidad de trabajo. Push, PR y merge quedan a decisión del usuario.
- **S9.** Copy del panel en español peruano neutro, el de los frames. Las desviaciones necesarias (sin frame de Configuración, sin backend) se documentan en este archivo y en el README, no se inventan pantallas.

## Decisiones de la demo (no pedidas explícitamente, necesarias para demostrar)

- **D1.** Cuenta de administrador de demostración: `ana.quispe@elhuarike.pe` / `panel2026`. Se crea la primera vez que alguien la usa desde `/login`, solo si las credenciales coinciden con las de demostración. No se siembra en cada arranque para no contaminar cuentas reales ni tests.
- **D2.** Al crear la cuenta de demostración se siembra un día de reservas de ejemplo (`demoPanel`, folios `HRK-9001…`), con estados y mesas variadas. Se regenera solo si cambia el día, para que «Reservas de hoy» y Reportes nunca arranquen vacíos en la sustentación. Las reservas reales no se tocan.
- **D3.** Sin backend, los cambios del panel viven en `localStorage` con las claves existentes más `elhuarike.mesas.v1` y `elhuarike.carta.v1`. El README lo declara.
- **D4.** «Configuración» aparece en el sidebar del Figma pero no tiene frame ni requisito: no se implementa y no se muestra en el menú. Se registra como desviación.

## Contratos de datos

- **`mesas`** (`elhuarike.mesas.v1`): `{ version, mesas: [{ id, numero, zona, capacidad, activa }] }`, sembrado desde `MESAS`. Acciones: agregar, actualizar (zona/capacidad), activar/desactivar. `mesasLibres`, `estadoSlot`, `slotsDisponibles`, `construirReserva` y las vistas del cliente reciben la lista del store (respaldo: `MESAS`).
- **`carta`** (`elhuarike.carta.v1`): `{ version, categorias: [{ id, nombre, activa, platos: [{ id, nombre, descripcion, precio, foto, etiquetas, disponible }] }] }`, sembrado desde `CATEGORIAS_CARTA`. Acciones: actualizar/agregar/duplicar plato, agregar/renombrar/reordenar/activar categoría. `/carta` y `/reservar/platos` leen del store.
- **`cuenta`**: se suman `activa` (por defecto `true`), `cuenta/rol`, `cuenta/estado`, `cuenta/admin-demo`; el login rechaza cuentas inactivas y no permite desactivar la propia cuenta ni quedarse sin administradores activos.
- **`reservas`**: se suman `reserva/actualizar` (estado, datos, reprogramación) con `historial` de cambios, `reservas/demo-panel`. Estados nuevos: `no-show` («No asistió»).
- **`lib/panel.js`**: helpers puros de filtros, paginación, ocupación por turno, calendario (mes y semana), métricas del día, resumen de usuarios, validaciones y CSV. Toda la lógica con tests.

## Tasks

| ID | Spec | Tarea | Ruta / commit |
| --- | --- | --- | --- |
| T1 | S2,S3,S4,S6 | Fundaciones: stores de mesas y carta, rol/estado de cuenta, acciones de reserva, `lib/panel.js`, guard por rol, login por rol, shell del panel (sidebar, topbar, tab bar) y reemplazo del CSS del SB Admin | hecho — `276702b` |
| T2 | S1,S2,S7 | Reservas: lista del día, buscador, filtro de turno y estado, chips, tabla, paginación, estado vacío y acciones Ver/Editar | hecho — `6a0151c` |
| T3 | S1,S7 | Reserva nueva y detalle: formulario con validación en vivo, verificación de conflictos, resumen, cambio de estado, reprogramar, cancelar con modal y toast | hecho — `bf9cedf` |
| T4 | S2,S7 | Calendario: grilla del mes con ocupación por turno, vista semana, día seleccionado con franjas, navegación de mes y skeleton | hecho — `fde1a5a` |
| T5 | S2,S3 | Mesas: grilla por zona, resumen, switch «Recibe reservas», ocupación del día, agregar y editar mesa; el flujo del cliente respeta las mesas inactivas | hecho — `7c98acc` |
| T6 | S2,S4 | Carta: lista por categoría con buscador y filtros, switches de disponibilidad, categorías (crear, renombrar, reordenar, desactivar), formulario de plato, conexión con `/carta` y `/reservar/platos` | hecho — `3300b25` + `0cf6104` |
| T7 | S2,S7 | Reportes: 4 KPI del día, gráfico de ocupación por turno, reservas del día, selector de fecha, exportar y estado vacío | hecho — `26d2a09` |
| T8 | S2,S7 | Usuarios: búsqueda, filtro de rol y estado, tabla con alta, acciones Hacer/Quitar admin y Activar/Desactivar, guardas y exportar | hecho — `fe36b0c` |
| T9 | S5 | Mobile: tab bar, hoja «Más», cabeceras compactas y vistas de reservas, calendario, mesas, carta, reportes y usuarios a 375 px | hecho — `6713428` |
| T10 | S1,S8 | Cierre: README (rutas, credenciales de demostración, límites), suite completa, lint y build; evidencia y cierre de la feature | hecho — cierre documental |

## Log

- **L1.** Pedido del usuario, verbatim en S1.
- **L2.** Decisiones de alcance del usuario: S2 panel completo, S3 las 12 mesas reales, S4 carta editable y conectada, S5 desktop + mobile.
- **L3.** Se crea `feature/panel-administrativo` desde `main` antes de escribir código. Se guardan en `odd/tasks/evidencia/panel/` las capturas de los frames que se implementan, como evidencia de C1/C2 y referencia de fidelidad para los workers.
- **L4.** No hay frame de «Configuración» ni de login de administrador: el prototipo usa el login único del cliente (`cliente-login-desktop`) y el rol decide el destino. Se implementa así, sin inventar pantallas (D4).
- **L5.** La cuenta de demostración no se siembra en el provider: se crea solo al usar sus credenciales, para no alterar cuentas reales ni los fixtures de los tests existentes (D1-D2).

- **L6.** `bcb6eb5` — alcance y referencia de diseño: este documento, `panel-administrativo-diseno.md` y 19 capturas en `odd/tasks/evidencia/panel/`. El mismo commit retira el boilerplate del SB Admin (`Panelbarra`, `Panelmenu`, `Panel.jsx`, `Listarmesa.jsx`, `styles.css`), que se reemplaza por completo.
- **L7.** `276702b` — T1 fundaciones: stores de mesas y carta, rol/estado de cuenta, cuenta de demostración, acciones de reserva con historial, `lib/panel.js`, guard por rol, login único por rol, shell (sidebar/topbar/tab bar), CSS del panel y conexión de mesas/carta con el flujo del cliente. 191 tests, lint y build en verde. Corte de rebanada: 5478 líneas autoradas acumuladas en 2 commits; la fundación no se puede separar sin romper los contratos que consumen las vistas, y desde T2 cada unidad se commitea en rebanadas de ~400–600 líneas.
- **L10.** Corte de rebanada: 6341 líneas autoradas acumuladas en tres commits (documentación + evidencia, fundaciones y calendario). El calendario abre la rebanada nueva; las secciones siguientes se commitean de a una y la deuda de revisión queda registrada en el cierre.
- **L11.** T2 reservas implementado inline: filtros (texto, turno, estado), tabla que se vuelve tarjeta en mobile, paginación de 6, estado vacío con limpieza, enlaces a detalle/edición, toast de alta y fecha inicial desde el calendario. 6 tests. Commit `feat(panel): implementar lista de reservas`.
- **L12.** T3 alta/edición y detalle implementados inline: formulario con validación, mesas compatibles sin choque real, resumen en vivo, creación/edición con historial, cambio de estado, no-show, modal de cancelación y toast. 10 tests. Commit `feat(panel): implementar alta y detalle de reservas`.
- **L13.** T5 mesas implementado inline: grilla con zona, resumen real, estado del día de cada mesa, switch «Recibe reservas», alta y edición con validación. La mesa inactiva deja de ofrecerse en `/reservar` por el filtro `activa !== false` ya conectado. 6 tests. Commit `feat(panel): implementar gestion de mesas`.
- **L14.** T6a carta implementada inline: lista agrupada por categoría, buscador por plato o categoría, filtros de disponibilidad, switch por plato, duplicar, editar, paginación de 10 y estado vacío. El store de carta ya alimenta `/carta` y `/reservar/platos`. 6 tests. Commit `feat(panel): implementar carta editable`.
- **L15.** T6b implementado inline: categorías (crear, renombrar, ordenar, activar/desactivar con nota de orden) y formulario de plato (precarga, validación, cambio de categoría con `plato/mover`, vista previa y reglas). 9 tests. Commit `feat(panel): implementar categorias y formulario de plato`.
- **L16.** T7 reportes implementado inline: cuatro KPI (reservas con delta, comensales, ocupación por turno, no-show con alerta), gráfico de barras, listado del día con confirmar/reprogramar/detalle, selector de fecha, exportación CSV y estado vacío. 5 tests. Commit `feat(panel): implementar reportes del dia`.
- **L17.** T8 usuarios implementado inline: búsqueda, filtro de rol y estado, tabla con alta, acciones de rol y activación con guardas visibles (propia cuenta y último administrador), paginación y exportación CSV. 7 tests. Commit `feat(panel): implementar usuarios y roles`.
- **L18.** T9 mobile implementado con CSS responsive en todas las secciones, tab bar de 4 ítems y hoja «Más» (Carta, Reportes, Usuarios, cerrar sesión). 3 tests del shell (sidebar activo, header mobile, hoja y cierre de sesión). Commit `feat(panel): cubrir el shell mobile y la hoja mas`.

- **L19.** T10 cierre: README actualizado (rutas, cuenta de demostración, claves nuevas, reglas, límites, estructura y tests), suite completa en verde (251 tests), lint sin errores y `npm run build` correcto. El build avisa de un chunk de 532 kB; es un aviso de tamaño, no un error, y no se toca en esta feature.
- **L20.** Alcance entregado contra S2-S6: las seis secciones del prototipo (Reservas, Calendario, Mesas, Carta con categorías y edición, Reportes, Usuarios), desktop y mobile, login único por rol y guard por rol. Desviaciones registradas: «Configuración» fuera (D4), sin subida de fotos, sin estado de error de carga (no hay backend), «Libre por hoy» en lugar de «Libre toda la noche» cuando no hay turno activo y límite de 6 personas por mesa (las 12 mesas reales no dan para 8).
- **L21.** Estado de revisión: 11 commits, 10 900 líneas autoradas acumuladas. La fundación (T1) y la documentación inicial superan por sí solas la rebanada de ~400 líneas; no se podían separar sin romper los contratos que consumen todas las vistas. Las secciones T2-T9 quedaron en commits independientes de 300–700 líneas para que la revisión pueda hacerse por unidad. Push, PR y merge quedan a decisión del usuario.
- **L22.** La delegación a workers no fue utilizable en esta sesión (cinco intentos, todos fallidos al arrancar sin escribir archivos). Se implementó todo inline y se registra como límite del entorno, no como decisión de diseño.
- **L23.** Endurecimiento posterior a la verificación: `hidratarCuentas` ya no restaura la sesión de una cuenta inactiva y `cuenta/admin-demo` no asciende ni inicia sesión con una cuenta existente que no sea admin. Dos tests nuevos (251 en total). Commit `fix(panel): no restaurar sesiones inactivas ni ascender cuentas demo`.- **L24.** Verificación visual con Chrome headless sobre el build de desarrollo, con una sesión de administrador y un día de reservas de ejemplo: se capturaron las 10 vistas de escritorio y 4 de mobile en `odd/tasks/evidencia/panel/implementacion/`. Se corrigieron en la pasada: badges en caja baja como el prototipo, rol del sidebar en una línea, fecha del topbar sin coma, KPI de Reportes en 2×2 en mobile, filas de Reportes sin superposición, badge de estado junto al título del detalle, contacto etiqueta/valor y eliminación de la etiqueta duplicada de estado en la acción. Commit `style(panel): alinear badges y reportes mobile con el prototipo`.
- **L25.** La verificación independiente de guards y roles devolvió **PASS** en los siete puntos (rol en rutas, cuenta inactiva, último administrador, reactividad de sesión, hidratación, cuenta demo y CSV sin secretos). No encontró hallazgos de seguridad; el único fallo que reportó fue un timeout de `reserva-form.test.jsx` bajo carga concurrente, que se reprodujo en 2 s sin carga y vuelve a pasar en la suite completa. Ese timeout coincide con la corrección de hidratación ya incluida en `0b06bd4`.
