# Wireframes · registro de cliente y administración de usuarios

Archivo Figma `Hyig90ji56hAW0vmwhYuD5` · página `01 Wireframes` (`7:4`). Fase: wireframe (grises). Prototipo y alta fidelidad fuera de alcance hasta que el usuario los reordene (S4).

## Specs

- **S1.** "El logín es único para Cliente y Administrador, por lo tanto el login lo he dejado dentro del layer "02 · Wireframe cliente", pero hace falta una página de registro de cliente."
- **S2.** "Al panel de administración agrégale una página adicional de "Usuarios" donde se pueda administrar a los clientes que se registran, y donde se pueda asignar el rol de Administrador a las cuentas creadas."
- **S3.** "Recuerda que tienes que agregar a todos los sidebar un item más para la página de "Usuarios"."
- **S4.** "La parte de prototipos no la toques aún porque también la voy a ordenar y editar luego, primero quiero dejar bien definido el wireframe."
- **S5.** "Crea una nueva rama para hacer las correcciones y mejoras al contenido de Figma, Wireframes y Prototipos. Te iré pidiendo correcciones poco a poco mientras reviso el diseño."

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
| T7 | S3 | Quinto ítem `Usuarios` en las tab bars mobile de administración | MCP Figma | pendiente (decisión del usuario, L12) |
| T8 | S2 | Estados faltantes de `Usuarios`: vacío por búsqueda y error de carga | MCP Figma | pendiente |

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
