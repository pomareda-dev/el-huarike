# Wireframes · registro de cliente y administración de usuarios

Archivo Figma `Hyig90ji56hAW0vmwhYuD5` · página `01 Wireframes` (`7:4`). Fase: wireframe (grises). Prototipo y alta fidelidad fuera de alcance hasta que el usuario los reordene (S4).

## Specs

- **S1.** "El logín es único para Cliente y Administrador, por lo tanto el login lo he dejado dentro del layer "02 · Wireframe cliente", pero hace falta una página de registro de cliente."
- **S2.** "Al panel de administración agrégale una página adicional de "Usuarios" donde se pueda administrar a los clientes que se registran, y donde se pueda asignar el rol de Administrador a las cuentas creadas."
- **S3.** "Recuerda que tienes que agregar a todos los sidebar un item más para la página de "Usuarios"."
- **S4.** "La parte de prototipos no la toques aún porque también la voy a ordenar y editar luego, primero quiero dejar bien definido el wireframe."
- **S5.** "Crea una nueva rama para hacer las correcciones y mejoras al contenido de Figma, Wireframes y Prototipos. Te iré pidiendo correcciones poco a poco mientras reviso el diseño."
- **S6.** "La tab bar de mobile se queda con el "Más"."
- **S7.** "Agrega las páginas públicas, donde los botones "Reservar" deben llevar al login único."
- **S8.** "Agrega las vistas de creación de cuenta, y la vista de admin de los usuarios."
- **S9.** "Corrige las interacciones que estén fallando para luego yo revisarlo manualmente."

## Tasks

| ID | Spec | Tarea | Ruta | Estado |
|---|---|---|---|---|
| T0 | S1 | Inspeccionar el login actual y reportar si conserva selector de rol | MCP Figma | hecho |
| T1 | S1 | `cliente-registro-desktop` + estado de error en `02 · Wireframe cliente` | MCP Figma | hecho |
| T2 | S1 | `cliente-registro-mobile` + estado de error | MCP Figma | hecho |
| T3 | S2 | `admin-usuarios-desktop`: listado, búsqueda, filtros, rol y estado | MCP Figma | hecho |
| T4 | S2 | `admin-usuarios-mobile` | MCP Figma | hecho |
| T5 | S3 | Ítem `Usuarios` en los 21 sidebar de administración | MCP Figma | hecho |
| T6 | S4 | Verificar que `03 Prototipo` queda intacta | MCP Figma | hecho |
| T7 | S3 | Quinto ítem `Usuarios` en las tab bars mobile de administración | MCP Figma | descartada (decisión del usuario: la tab bar se queda con `Más`, L15) |
| T8 | S2 | Estados faltantes de `Usuarios`: vacío por búsqueda y error de carga | MCP Figma | diferida (no se autorizó edición en Figma en esta ronda, L16) |

## Evidencia

- **Registro desktop**: `celda · cliente-registro-desktop` (`2143:2`) → `cliente-registro-desktop` (`2143:5`), tarjeta `2143:50` de 420 × 533. Estado de error: `celda · cliente-registro-desktop-error` (`2143:77`) → screen `2143:80`, tarjeta `2143:98` de 420 × 707.
- **Registro mobile**: `celda · cliente-registro-mobile` (`2143:198`) → screen `2143:200`; error `celda · cliente-registro-mobile-error` (`2143:233`) → screen `2143:235`. Contenido 569 y 735 px sobre 812 disponibles: sin desborde.
- **Usuarios desktop**: `celda · admin-usuarios-desktop` (`2144:2`) → screen `2144:5`, área principal `2144:48`. 7 filas, tabla de 480 px, paginación `1–7 de 48`.
- **Usuarios mobile**: `celda · admin-usuarios-mobile` (`2145:2`) → screen `2145:4`, tab bar `2145:64`; contenido 628 px sobre 692: sin desborde.
- **Sidebar**: 21 sidebar de administración con el ítem `Usuarios` entre `Reportes` y `Configuración`; en `admin-usuarios-desktop` el ítem activo es `Usuarios`.
- **Prototipo intacto**: página `03 Prototipo` (`2048:2`) con 8 hijos, 204 nodos con reacciones, 207 reacciones y 10 beginning points, los mismos valores registrados en `odd/tasks/evidencia/cableado-v2.md`.
- **Layout del lienzo**: fila `pantallas · Autenticación · desktop` (`2132:5707`) con 5 celdas (7680 px); fila `pantallas · Mobile · autenticación y cliente` (`2132:6451`) con 12 celdas (5556 px); fila `pantallas · Mobile · administración` (`2132:4985`) con 7 celdas (3201 px). El grupo `02 · Wireframe cliente` pasó a abrazar su contenido (7872 px, sin clip) y `03 · Wireframe admin` se desplazó a `x = 17454` para no solaparse.

## Log

- **L1.** Pedido del usuario, verbatim: "Crea una nueva rama para hacer las correcciones y mejoras al contenido de Figma, Wireframes y Prototipos. Te iré pidiendo correcciones poco a poco mientras reviso el diseño. He juntado el anterior Wireframe v2 con la página "01 Wireframes" y he hecho algunas correcciones y lo he ordenado y agrupado según su flujo, pero hay que hacer lo siguiente: - El logín es único para Cliente y Administrador, por lo tanto el login lo he dejado dentro del layer "02 · Wireframe cliente", pero hace falta una página de registro de cliente. - Al panel de administración agrégale una página adicional de "Usuarios" donde se pueda administrar a los clientes que se registran, y donde se pueda asignar el rol de Administrador a las cuentas creadas. - Recuerda que tienes que agregar a todos los sidebar un item más para la página de "Usuarios". La parte de prototipos no la toques aún porque también la voy a ordenar y editar luego, primero quiero dejar bien definido el wireframe. Si tienes preguntas puedes hacermelas."
- **L2.** Rama creada: `feature/wireframes-login-registro-usuarios` desde `main` (`2806b98`).
- **L3.** Diagnóstico inicial corregido: el MCP de Figma no aparece en `pi mcp list`, pero sí está disponible como proxy `mcp__pi_figma_remote__figma` provisto por el paquete `pi-figma-remote`. Verificado con `whoami` (cuenta `Alexander`, team student/Full) y lectura de metadatos del archivo.
- **L4.** Inspección de `01 Wireframes`: tres grupos de flujo (`01 · Wireframe público` `2132:6990`, `02 · Wireframe cliente` `2132:5704`, `03 · Wireframe admin` `2132:1810`), celdas con etiqueta + pantalla y sin tarjetas de especificación (la reorganización del usuario las quitó). Convenciones vigentes: estilos `wire/*`, rampa `G`, sidebar de 240 con pad 24/16 y gap 4, ítems de 208 × 44 con icono 20 y texto 14.
- **L5.** Respuesta del usuario sobre el login: "Mostrarme antes de decidir". Inspección de `comun-login-desktop`: no tiene selector de rol, su subtítulo ya dice "Acceso para administradores y clientes del restaurante" y ofrece "¿No tienes cuenta? · Crear cuenta". El login queda sin cambios y ese enlace es el que ahora tiene destino real.
- **L6.** Respuesta del usuario sobre el registro: "Nombre, correo y contraseña". Sin teléfono, sin DNI y sin confirmación de contraseña. Se agregaron además los estados de error (desktop y mobile) para igualar la convención de la fila de autenticación, que ya trae `-error` y `-cargando`.
- **L7.** Respuesta del usuario sobre la página `Usuarios`: "Lo anterior más activar y desactivar cuentas", es decir listar, buscar/filtrar, asignar rol y activar o desactivar. Sin detalle ni edición de datos.
- **L8.** Decisiones de diseño tomadas por el asistente, revisables: `Usuarios` se ubica en el sidebar entre `Reportes` y `Configuración`; la fila de `Usuarios · desktop` se inserta antes de las filas mobile del grupo de administración; la tabla muestra Usuario, Correo, Rol, Estado, Registro y Acciones, con badges de rol (`Administrador` sólido / `Cliente` neutro) y de estado (`Activa` / `Inactiva` con borde discontinuo).
- **L9.** Bug corregido: al insertar la fila nueva el grupo `03 · Wireframe admin` tenía alto fijo (11500) y `clipsContent` activo, así que el contenido habría quedado recortado; se pasó `primaryAxisSizingMode` a `AUTO` (11542).
- **L10.** Bug corregido: el grupo `02 · Wireframe cliente` tenía ancho fijo (4758) con clip activo y las filas nuevas medían 7680 y 5556, por lo que las celdas nuevas quedaban fuera del grupo. Se pasó `counterAxisSizingMode` a `AUTO` (7872), se desactivó el clip y se desplazó el grupo de administración de `x = 15545` a `x = 17454` para no solaparse.
- **L11.** Bug corregido: el ítem activo del sidebar y de la tab bar se hereda del clon, así que en `admin-usuarios-desktop` el activo seguía siendo `Reservas` y en `admin-usuarios-mobile` seguía siendo `Reservas`. Se movió el activo a `Usuarios` (sidebar) y a `Más` (tab bar, porque la pantalla se alcanza desde `Más` mientras la tab bar no tenga un quinto ítem).
- **L12.** Decisión pendiente del usuario: la tab bar mobile de administración tiene 4 ítems (`Reservas`, `Calendario`, `Mesas`, `Más`). No se agregó un quinto ítem `Usuarios` para no alterar 9 pantallas mobile existentes sin confirmación (T7).
- **L13.** Verificación visual por captura: `cliente-registro-desktop`, `cliente-registro-desktop-error`, `cliente-registro-mobile-error`, `admin-usuarios-desktop` y `admin-usuarios-mobile`. Sin texto recortado, sin columnas en cero, sin desborde de frame y con el ítem activo correcto.
- **L14.** Pedido del usuario, verbatim: "Revisa la conexión con Figma y si no hay conexión vuelve a conectarlo con pi-figma-remote. Luego actualiza el repositorio con los cambios que yo he hecho en el Wiraframe y Prototipo de Figma ya que eso será lo que voy a presentar en el examen parcial. Finaliza las tareas para cerrar esta branch y proceder a la generación del código en React en una nueva rama. Si tienes preguntas puedes hacer las que sean necesarias."
- **L15.** Respuesta del usuario sobre T7: "Dejar 'Más' como está y cerrar T7 sin cambios". La tab bar mobile de administración conserva sus 4 ítems y la página `Usuarios` sigue alcanzándose desde `Más`.
- **L16.** Respuesta del usuario sobre el alcance en Figma: "Nada más en Figma; solo documentá". No se edita el archivo; T8 queda diferida y documentada como hueco conocido.
- **L17.** Incidente de conexión: el token OAuth del MCP de Figma había vencido y el adapter servía un pedido de autorización cacheado con un `state` ya inválido (`pi-mcp-adapter/mcp-auth-flow.ts:512-516` devuelve `existingPendingAuth.authorizationUrl` sin regenerarlo). El síntoma fue "Invalid or expired state parameter" en el navegador. Se descartó el pendiente forzando un `auth-complete` con `iss` incorrecto y se reautorizó: `whoami` devuelve `Alexander` (`iv42302032@idat.pe`), plan `student` con asiento `Full`.
- **L18.** Decisión del asistente, revisable: se documenta como archivo de presentación `Hyig90ji56hAW0vmwhYuD5` (5 páginas, ids `2132:*` / `2166:*`, que son los que ya usan las evidencias de este documento) y no `nWFc4HQymabI4U34OmxCKz` (2 páginas, ids `132:*` / `147:*`).

## Prototipo (`03 Prototipo`, `2048:2`)

### Evidencia de esta ronda

- **`cliente-registro-desktop`** (`2151:1802`): clon del login único hi-fi, tarjeta de 420 × 702 con nombre, correo, contraseña, `Crear cuenta`, `Continuar con Google` y pie `¿Ya tienes una cuenta? · Ingresar`. `Crear cuenta` → `2056:2941`; `Ingresar` → `2056:1686`.
- **`cliente-registro-mobile`** (`2151:1862`): mismo flujo en 375 × 812; `Crear cuenta` → `2056:521`; `Ya tengo cuenta` → `2056:438`.
- **`admin-usuarios-desktop`** (`2152:1847`): tabla de 6 cuentas en columnas ALTA · USUARIO · ROL · CORREO · ESTADO · ACCIONES, filtros de búsqueda y rol, chips Activas/Inactivas/Administradores, badges `Activa` (éxito) e `Inactiva` (neutral), acciones `Hacer admin` / `Desactivar` por fila, pie `48 cuentas · 3 administradores · 6 inactivas`. Sidebar con `Usuarios` activo entre `Mesas` y `Configuración`.
- **Login único cableado**: 8 reacciones que apuntaban a `admin-login-desktop` (`2056:291`) fueron repuntadas a `cliente-login-desktop` (`2056:1686`): los bloques de usuario de las 7 pantallas de administración y el propio sidebar de Usuarios.
- **Crear cuenta cableado**: el pie del login desktop (`2056:1686`) y el botón secundario del login mobile (`2056:438`) navegan al registro correspondiente.
- **Nav de administración**: ítem `Usuarios` agregado a los 7 sidebar v1 y enlaces por etiqueta en 30+ ítems de nav y CTA; `Más` de las tab bars mobile de administración → `admin-reportes-mobile` (`2102:1902`).
- **Beginning points**: 14 flujos nombrados (login único, registro, disponibilidad, admin reservas, admin usuarios, carta editable, mobile equivalente y los estados demo).
- **Alcance verificado**: 40 de 41 pantallas alcanzables. La única inalcanzable es `admin-login-desktop` (`2056:291`), el login legacy que quedó fuera de flujo por el login único.

### Defectos y correcciones

1. **Medición de alcance inválida**: mi primera auditoría resolvía la pantalla dueña de cada reacción subiendo hasta el primer `FRAME`, que es el contenedor interno (sidebar, tabla), no la pantalla. Reportaba 29 inalcanzables; con la resolución correcta (subir hasta el hijo directo de la `SECTION`) son 6, y tras cablear queda 1.
2. **Subtítulo del registro recortado**: el texto heredado medía 406 px dentro de una tarjeta de 420 con padding; se redimensionó a 356 con `textAutoResize = 'HEIGHT'`.
3. **Encabezado de tabla duplicado**: al agregar `ACCIONES` se sumó al frame existente de la columna; se vació el frame y se clonó el estilo del encabezado.
4. **Botones de acción recortados**: `Quitar admin` y `Desactivar` no entraban en las columnas heredadas; se reasignaron anchos (96/280/108/190/130/284) y se pasó el texto interno a `WIDTH_AND_HEIGHT` con `HUG` en la instancia.
5. **Estado activo heredado**: el clon de la lista dejaba `Reservas` activo en el sidebar de Usuarios; se movió el activo a `Usuarios` clonando el ítem activo y se rehizo `Reservas` desde un ítem inactivo.
6. **Badge de cuenta inactiva en rojo**: `Inactiva` usaba tono `error`; pasó a `neutral` para no leerse como falla del sistema.

### Pendiente del prototipo

- **Páginas públicas** (S7): no existen en alta fidelidad; sólo están como wireframe gris en `01 · Wireframe público`. Bloqueado por decisión del usuario.
- **`admin-usuarios-mobile`**: falta la pantalla mobile equivalente.
- **Componente `Sidebar` de `02 UI Kit`** (`2056:914`, variantes `activo=reservas|calendario|mesas|configuracion|carta|reportes`): no tiene ítem ni variante `usuarios`, por eso las pantallas v2 muestran 6 ítems sin `Usuarios`.
- **`admin-login-desktop`** (`2056:291`): retirado del flujo por el login único; queda la decisión de eliminarlo o archivarlo.

## Log (continuación)

- **L14.** Decisión del usuario: "La tab bar de mobile se queda con el "Más"." Se descarta T7 y `Usuarios` se alcanza desde `Más`.
- **L15.** Pedido del usuario, verbatim: "Ahora seguimos corrigiendo el prototipo: - Agrega las páginas públicas, donde los botones "Reservar" deben llevar al login único - Agrega las vistas de creación de cuenta, y la vista de admin de los usuarios - Corrige las interacciones que estén fallando para luego yo revisarlo manualmente".
- **L16.** Auditoría inicial: 204 nodos con reacciones, 183 acciones `NODE`, 0 destinos inexistentes, 0 auto-navegaciones. Las fallas reales no eran enlaces rotos sino navegación ausente: los sidebar del alta fidelidad no tenían reacciones en sus ítems, `Crear cuenta` no tenía destino y existían dos logins distintos (`admin-login-desktop` con copy de recepción y `cliente-login-desktop` con copy de cliente).
- **L17.** El login único ya resuelve el rol con una acción `CONDITIONAL` sobre el botón `Ingresar`: setea la variable de rol y navega a `2056:2941`. No se tocó esa lógica.
- **L18.** Decisión tomada sin consultar por ser consecuencia directa de S1: todo enlace que apuntaba al login legacy se repunta al login único, incluido el bloque de usuario de las pantallas de administración.

### Segunda ronda del prototipo

- **Portada pública hi-fi** `publico-inicio-desktop` (`2160:1990`), en la sección nueva `H · Público` (`2160:1989`), 1440 × 1596 con seis bloques: topbar 40, header 88, hero 560, estado del día 72, historia 464 y footer 372. Paleta tomada de las variables de marca (`primario #0B2E4F`, `acento #E9B10B`, `accion #1668A8`, `fondo #F7F9FB`, `texto #0A1A26`, `texto-secundario #52646F`, `borde #D7DEE4`, `exito #1B6B3A`) y estilos `display/hero`, `display/titulo-seccion`, `ui/*`.
- **Reservar cableado** (S7): `botón Reservar` (header), `botón Reservar mesa` (hero) y `botón Ver horarios` (estado del día) navegan al login único `2056:1686`.
- **Beginning point** `00 · Público · inicio desktop` agregado; la página queda con 15 flujos.
- **Componente `Sidebar` actualizado** (`2056:914`): las seis variantes recibieron el ítem `Usuarios` antes de `Configuración` y se creó la variante `activo=usuarios` (`2159:2136`), que clona `activo=carta` y mueve el estado activo. Variantes: 240 × 338 (cinco ítems) y 240 × 434 (siete ítems).
- **Alcance**: 40 de 40 pantallas alcanzables, 0 destinos inexistentes.
- **Login legacy eliminado**: `admin-login-desktop` (`2056:291`) borrado tras verificar 0 enlaces entrantes, con autorización del usuario.

#### Defectos y correcciones de esta ronda

1. **Reacciones dentro de componentes no admiten destinos de otra página**: `set_reactions` rechaza `NAVIGATE` si el destino vive en otra página ("destinations must be a different top-level frame on the same page"). El `Sidebar` del kit se actualizó sin reacciones y el cableado se hizo por instancia en `03 Prototipo` (46 enlaces, 0 fallos).
2. **`transition` inválido**: `{type: 'DISSOLVE'}` y la omisión del campo son rechazadas por el esquema; la forma válida es `{type: 'SMART_ANIMATE', easing: {type: 'CUSTOM_CUBIC_BEZIER', easingFunctionCubicBezier: {...}}, duration: 0.24}`.
3. **Frames colapsados a 100 px**: los contenedores creados con `resize(ancho, 0)` y luego `primaryAxisSizingMode = 'AUTO'` quedaron en 100 de ancho y recortaban el texto del hero, la historia y el footer. Se corrigió con `resize(ancho, alto)` seguido de `primaryAxisSizingMode = 'AUTO'` y `counterAxisSizingMode = 'FIXED'`. Queda como regla: nunca crear un frame de contenido con alto 0.

#### Pendiente

- `publico-carta-desktop` y las versiones mobile de portada y carta (S7, segunda pasada).
- `admin-usuarios-mobile`.
- Reemplazar los bloques de foto por imágenes reales cuando estén disponibles.

### Tercera ronda del prototipo

- **`publico-carta-desktop`** (`2164:1989`, 1440 × 1715): clonado el shell de la portada y reemplazados los bloques centrales por encabezado con breadcrumb y `Descargar carta (PDF)`, barra de categorías con ocho chips, filtros con buscador y cuatro chips, grilla de 6 platos en dos columnas con foto, descripción, precio y `Ver detalle`, y nota legal.
- **`publico-inicio-mobile`** (`2165:1989`, 375 × 3788): doce bloques apilados — topbar, header con `Reservar`, hero con foto, estado del día, historia, especialidades, reserva en 3 pasos, promociones, reseñas, ubicación y horarios, banda CTA y footer.
- **`publico-carta-mobile`** (`2166:1989`, 375 × 2424): encabezado, buscador, categorías en dos filas con wrap, filtros, seis platos con foto y precio, especialidades, alergias, banda de reserva, nota legal y footer.
- **`admin-usuarios-mobile`** (`2166:2132`): buscador, resumen `48 cuentas · 3 administradores`, cuatro cuentas con badge de rol, badge de estado y acción alineada a la derecha, contador, y tab bar con `Más` activo.
- **Cableado de las páginas públicas**: `Reservar` del header, `Reservar mesa` del hero y de la banda navegan al login único (`2056:1686` desktop, `2056:438` mobile); `Ver la carta` lleva a `publico-carta-desktop` y `publico-carta-mobile`.
- **Alcance**: 44 de 44 pantallas alcanzables, 19 beginning points.

#### Defectos y correcciones de esta ronda

1. **Espaciadores de 100 × 100**: un frame `spacer` creado sin `resize` conserva el tamaño por defecto y estira su barra (topbar 12 → 30 y header 22 → 66 en el home mobile). Regla: todo spacer se crea con `resize(10, 0)` y luego `layoutSizingHorizontal = 'FILL'`.
2. **Secciones colapsadas**: crear el frame con `resize(ancho, 1)` y confiar en `primaryAxisSizingMode = 'AUTO'` antes de tener hijos deja alturas falsas (los platos de la carta mobile medían 40). Se corrige con una pasada final de `layoutSizingVertical = 'HUG'` sobre todos los frames cuyo padre tiene auto layout.
3. **Filas de chips sin wrap**: cuatro chips de 375 px se recortaban en el borde. Se resolvió con `layoutWrap = 'WRAP'` y `counterAxisSizingMode = 'AUTO'`.
4. **Spacer `FILL` antes de un badge**: se comía el badge de rol y la acción en las filas mobile. Se quitó el spacer y se usó `primaryAxisAlignItems = 'SPACE_BETWEEN'` con el nombre en `FILL`.
5. **Destino rechazado en nodos de texto anidados**: Figma rechazó asignar `NAVIGATE` sobre los textos del nav y sobre `Descargar carta (PDF)` cuando el destino coincide con la propia pantalla. Los enlaces de nav entre páginas públicas quedaron sin reacción; el pedido (S7) se cumple por los botones `Reservar`.

#### Estado del prototipo

| Pantalla pública | Nodo | Medida |
| --- | --- | --- |
| `publico-inicio-desktop` | `2160:1990` | 1440 × 1596 |
| `publico-carta-desktop` | `2164:1989` | 1440 × 1715 |
| `publico-inicio-mobile` | `2165:1989` | 375 × 3788 |
| `publico-carta-mobile` | `2166:1989` | 375 × 2424 |

Quedan como pendientes menores: reemplazar los bloques de foto por imágenes reales, los enlaces del nav público entre páginas y las páginas `Promociones`, `Nosotros` y `Contacto`, que hoy sólo existen como wireframe.

### Cuarta ronda: Promociones, Nosotros y Contacto

| Pantalla | Nodo | Medida |
| --- | --- | --- |
| `publico-promociones-desktop` | `2170:2002` | 1440 × 1925 |
| `publico-nosotros-desktop` | `2170:2240` | 1440 × 1629 |
| `publico-contacto-desktop` | `2170:2447` | 1440 × 1649 |
| `publico-promociones-mobile` | `2173:2002` | 375 × 1876 |
| `publico-nosotros-mobile` | `2173:2090` | 375 × 1930 |
| `publico-contacto-mobile` | `2173:2163` | 375 × 1554 |

Las tres desktop se construyeron clonando el shell de `publico-carta-desktop` (topbar, header, encabezado y footer) y reemplazando el cuerpo; las tres mobile arman el mismo shell desde cero con helper propio. Contenido: promoción destacada con vigencia, código y bullets más cuatro promos con precio; historia con foto, línea de tiempo de cuatro hitos, tres valores y equipo; formulario de contacto con cinco campos, tres bloques de información, mapa y libro de reclamaciones.

**Cableado**: 15 reacciones nuevas de `Reservar` / `Reservar con esta promo` / `Reservar mesa` hacia el login único (`2056:1686` desktop, `2056:438` mobile). Beginning points propios para las seis páginas. **47 de 47 pantallas alcanzables**, 25 beginning points.

**Defectos corregidos**: el CTA heredado del shell (`Descargar carta (PDF)`) se reemplazó en Promociones y se ocultó en Nosotros y Contacto; el ítem de nav activo se movió a la página correspondiente en cada clon; los inputs del formulario de contacto tenían alto colapsado y pasaron a 44 px (96 el área de mensaje). El enum de alineación cruzada es `MIN`, no `TOP`, y `figma.getNodeById` exige el id como string, no un objeto.

## Estado del prototipo

- 47 pantallas distintas, organizadas en seis secciones de flujo más dos overlays.
- Público completo: portada, carta, promociones, nosotros y contacto, en desktop y mobile.
- Flujos de cliente y administración con login único, registro y administración de usuarios.
- El número de beginning points y el de reacciones **no se re-verificaron el 2026-11-01**; la cifra anterior (25) queda como referencia histórica, no como dato vigente.

## Estado verificado del archivo (2026-11-01)

Verificado con el MCP `pi-figma-remote` sobre la cuenta `Alexander` (`iv42302032@idat.pe`, plan `student`, asiento `Full`).

### Dos archivos con contenido equivalente

| | Archivo A | Archivo B |
|---|---|---|
| key | `nWFc4HQymabI4U34OmxCKz` | `Hyig90ji56hAW0vmwhYuD5` |
| nombre | `El-Huarike-Wireframe` | archivo de trabajo v2 |
| páginas | `01 Wireframes` (`7:4`), `02 Prototipo` (`7:5`) | `00 Fundaciones` (`0:1`), `01 Wireframes` (`7:4`), `02 UI Kit` (`7:5`), `03 Prototipo` (`2048:2`), `04 Pruebas` (`2048:3`) |
| wireframes | 3 grupos, 66 celdas | estructura idéntica |
| prototipo | 6 secciones A-F + 2 overlays, 47 pantallas | estructura idéntica |

Se compararon celda por celda y pantalla por pantalla: la estructura es idéntica. Sólo cambian los ids (`132:*` / `147:*` en A frente a `2132:*` / `2166:*` en B) y las coordenadas de las secciones.

**Decisión (L18):** se documenta el archivo B como el de presentación; el archivo A queda registrado como duplicado equivalente.

### `01 Wireframes` (`7:4`) — 3 grupos, 20 + 8 + 4 filas, 66 celdas

**`03 · Wireframe admin` (`2132:1810`) — 20 filas, 33 celdas**

| Fila de pantallas | Celdas |
|---|---|
| `pantallas · Reservas · desktop` | `admin-reservas-lista-desktop`, `-cargando`, `-vacio`, `-error`, `-alta-demanda` |
| `pantallas · Nueva reserva · desktop` | `admin-reserva-nueva-desktop`, `-error`, `-duplicado` |
| `pantallas · Detalle de reserva · desktop` | `admin-reserva-detalle-desktop`, `-cancelando` |
| `pantallas · Calendario · desktop` | `admin-calendario-desktop`, `-cargando`, `-alta-demanda` |
| `pantallas · Gestión de mesas · desktop` | `admin-mesas-desktop`, `-vacio`, `-error` |
| `pantallas · Gestión de mesas · desktop` (segundo frame con el mismo nombre; contiene la fila Carta) | `admin-carta-desktop`, `admin-plato-editar-desktop`, `admin-categoria-desktop` |
| `pantallas · Reportes · desktop` | `admin-reportes-desktop` |
| `pantallas · Usuarios · desktop` | `admin-usuarios-desktop` |
| `pantallas · Mobile · administración` | `admin-reservas-lista-mobile`, `-cargando`, `-vacio`, `admin-calendario-mobile`, `admin-carta-mobile`, `admin-reportes-mobile`, `admin-usuarios-mobile` |
| `pantallas · Mobile · alta de reserva, detalle y mesas` | `admin-reserva-nueva-mobile`, `admin-reserva-detalle-mobile`, `admin-mesas-mobile`, `admin-mesas-mobile-vacio`, `comun-estados-mobile` |

**`02 · Wireframe cliente` (`2132:5704`) — 8 filas, 23 celdas**

| Fila de pantallas | Celdas |
|---|---|
| `pantallas · Autenticación · desktop` | `comun-login-desktop`, `-error`, `-cargando`, `cliente-registro-desktop`, `-error` |
| `pantallas · Disponibilidad del cliente · desktop` | `cliente-disponibilidad-desktop`, `-vacio`, `-alta-demanda` |
| `pantallas · Patrones de estado y confirmación · desktop` | `cliente-seleccion-platos-desktop`, `comun-confirmacion-desktop`, `comun-estados-desktop` |
| `pantallas · Mobile · autenticación y cliente` | `comun-login-mobile`, `-error`, `cliente-disponibilidad-mobile`, `-cargando`, `-vacio`, `-alta-demanda`, `cliente-seleccion-platos-mobile`, `cliente-reserva-nueva-mobile`, `-error`, `comun-confirmacion-mobile`, `cliente-registro-mobile`, `-error` |

**`01 · Wireframe público` (`2132:6990`) — 4 filas, 10 celdas**

| Fila de pantallas | Celdas |
|---|---|
| `pantallas · Sitio público · desktop · 1` | `publico-inicio-desktop`, `publico-carta-desktop`, `publico-promociones-desktop`, `publico-nosotros-desktop`, `publico-contacto-desktop` |
| `pantallas · Sitio público · mobile` | las mismas cinco en mobile |

### `03 Prototipo` (`2048:2`) — 6 secciones + 2 overlays, 47 pantallas

| Sección | Nodo | Entradas |
|---|---|---|
| `A - Público desktop` | `2184:1999` | `publico-inicio-desktop`, `publico-carta-desktop`, `publico-promociones-desktop`, `publico-nosotros-desktop`, `publico-contacto-desktop` |
| `B - Público mobile` | `2160:1989` | las mismas cinco en mobile |
| `C - Cliente desktop` | `2062:653` | `celda-01-cliente-login`, `celda-02-cliente-register`, `celda-03-cliente-disponibilidad`, `celda-04-cliente-seleccion-platos-desktop`, `celda-05-cliente-seleccion-platos-vacio-desktop`, `celda-06-cliente-reserva-nueva`, `celda-07-cliente-confirmacion`, `celda-08-cliente-mis-reservas`, `celda-06-cliente-alta-demanda` |
| `D - Admin desktop` | `2062:660` | `admin-reservas-lista-desktop`, `admin-reserva-nueva-desktop`, `admin-reserva-detalle-desktop`, `admin-calendario-desktop`, `admin-calendario-noviembre-desktop`, `admin-mesas-desktop`, `admin-carta-desktop`, `admin-carta-vacia-desktop`, `admin-plato-editar-desktop`, `admin-categoria-desktop`, `admin-reportes-desktop`, `admin-usuarios-desktop`, y una celda `celda/admin-estado-vacio-desktop + admin-estado-error-desktop` |
| `E - Cliente mobile` | `2062:668` | `celda-cliente-login-mobile`, `cliente-registro-mobile`, `celda-cliente-disponibilidad-mobile`, `celda · cliente-seleccion-platos-mobile`, `celda-cliente-reserva-nueva-mobile`, `celda-cliente-confirmacion-mobile`, `celda-cliente-mis-reservas-mobile` |
| `F - Admin mobile` | `2226:3120` | `admin-reservas-lista-mobile`, `celda-admin-calendario-mobile`, `celda-admin-mesas-mobile`, `celda · admin-carta-mobile`, `celda · admin-reportes-mobile`, `admin-usuarios-mobile`, `celda-admin-estado-vacio-mobile` |
| `overlay-modal-cancelar` | `2059:813` | instancia `Modal` |
| `overlay-toast-exito` | `2059:802` | overlay de éxito |

Nombres de pantalla distintos en la página: **47**.

## Hallazgos pendientes

Ninguno de estos puntos se corrigió en esta ronda (L16: no se autorizó editar Figma).

1. **Archivo duplicado**: dos archivos con wireframes y prototipo equivalentes (`nWFc4HQymabI4U34OmxCKz` y `Hyig90ji56hAW0vmwhYuD5`). La ambigüedad no está resuelta en Figma; conviene dejar uno solo antes de entregar.
2. **Nombre duplicado en `01 Wireframes`**: existen dos frames llamados `pantallas · Gestión de mesas · desktop`. El segundo contiene la fila Carta (`admin-carta-desktop`, `admin-plato-editar-desktop`, `admin-categoria-desktop`) y debería llamarse `pantallas · Carta · desktop`.
3. **Numeración duplicada en el prototipo**: la sección `C - Cliente desktop` tiene dos entradas numeradas `celda-06`: `celda-06-cliente-reserva-nueva` y `celda-06-cliente-alta-demanda`.
4. **`Usuarios` sin variantes de estado**: es la única pantalla del admin sin `-vacio` ni `-error`, en desktop y en mobile, mientras el resto de las pantallas del panel sí las tiene. Es el hueco que queda de T8.
