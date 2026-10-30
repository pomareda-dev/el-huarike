# Wireframes · registro de cliente y administración de usuarios

Archivo Figma `Hyig90ji56hAW0vmwhYuD5` · página `01 Wireframes`. Fase: wireframe (grises) únicamente; prototipos y alta fidelidad quedan fuera de este documento hasta que el usuario los reordene.

## Specs

- **S1.** "El logín es único para Cliente y Administrador, por lo tanto el login lo he dejado dentro del layer "02 · Wireframe cliente", pero hace falta una página de registro de cliente."
- **S2.** "Al panel de administración agrégale una página adicional de "Usuarios" donde se pueda administrar a los clientes que se registran, y donde se pueda asignar el rol de Administrador a las cuentas creadas."
- **S3.** "Recuerda que tienes que agregar a todos los sidebar un item más para la página de "Usuarios"."
- **S4.** "La parte de prototipos no la toques aún porque también la voy a ordenar y editar luego, primero quiero dejar bien definido el wireframe."
- **S5.** "Crea una nueva rama para hacer las correcciones y mejoras al contenido de Figma, Wireframes y Prototipos. Te iré pidiendo correcciones poco a poco mientras reviso el diseño."

## Tasks

| ID | Spec | Tarea | Ruta | Commit | Estado |
|---|---|---|---|---|---|
| T0 | S1 | Inspeccionar el frame de login actual en `02 · Wireframe cliente` y reportar si conserva selector de rol (decisión del usuario pendiente, `L5`) | MCP Figma | pendiente | pendiente |
| T1 | S1 | Frame de wireframe `cliente-registro-desktop` dentro de `02 · Wireframe cliente`, con spec card y anotaciones. Campos: nombre, correo, contraseña (`L6`) | MCP Figma | pendiente | pendiente |
| T2 | S1 | Frame `cliente-registro-mobile` con shell mobile y spec card | MCP Figma | pendiente | pendiente |
| T3 | S2 | Frame `admin-usuarios-desktop` en el grupo de administración: listado de cuentas, búsqueda y filtro, asignación de rol Administrador, activar y desactivar cuentas (`L7`) | MCP Figma | pendiente | pendiente |
| T4 | S2 | Frame `admin-usuarios-mobile` con shell mobile | MCP Figma | pendiente | pendiente |
| T5 | S3 | Ítem `Usuarios` en todos los sidebar y tab bars de administración existentes | MCP Figma | pendiente | pendiente |
| T6 | S4 | Verificar que `03 Prototipo` y alta fidelidad quedan intactas (0 nodos modificados) | MCP Figma | pendiente | pendiente |

## Log

- **L1.** Pedido del usuario, verbatim: "Crea una nueva rama para hacer las correcciones y mejoras al contenido de Figma, Wireframes y Prototipos. Te iré pidiendo correcciones poco a poco mientras reviso el diseño. He juntado el anterior Wireframe v2 con la página "01 Wireframes" y he hecho algunas correcciones y lo he ordenado y agrupado según su flujo, pero hay que hacer lo siguiente: - El logín es único para Cliente y Administrador, por lo tanto el login lo he dejado dentro del layer "02 · Wireframe cliente", pero hace falta una página de registro de cliente. - Al panel de administración agrégale una página adicional de "Usuarios" donde se pueda administrar a los clientes que se registran, y donde se pueda asignar el rol de Administrador a las cuentas creadas. - Recuerda que tienes que agregar a todos los sidebar un item más para la página de "Usuarios". La parte de prototipos no la toques aún porque también la voy a ordenar y editar luego, primero quiero dejar bien definido el wireframe. Si tienes preguntas puedes hacermelas."
- **L2.** Rama creada: `feature/wireframes-login-registro-usuarios` desde `main` (`2806b98`). El trabajo de Figma no produce commits propios; esta rama hospeda el documento y la evidencia.
- **L3.** Bloqueo de herramienta: el MCP de Figma (`pi-figma-remote`, servidor `figma` → `https://mcp.figma.com/mcp`, OAuth) no está registrado en `~/.pi/agent/mcp.json` ni conectado en esta sesión. `pi mcp list` devuelve sólo `codegraph`, `context7` y `engram`. Sin ese MCP no hay forma de leer ni escribir el canvas: la API REST de Figma no crea ni edita nodos. La caché `mcp-cache.json` conserva 42 herramientas del 2026-10-26, así que ya funcionó antes; falta reconectar y autenticar.
- **L4.** Decisiones de producto abiertas, pendientes de respuesta del usuario: (a) campos del formulario de registro de cliente; (b) alcance de acciones de la página `Usuarios` (listar, filtrar, asignar rol, activar/desactivar); (c) si el login actual todavía muestra un selector de rol que deba quitarse ahora que es único.
- **L5.** Respuesta del usuario sobre el login: "Mostrarme antes de decidir". No se modifica el login en esta ronda; primero se inspecciona y se reporta qué contiene (T0).
- **L6.** Respuesta del usuario sobre el registro de cliente: "Nombre, correo y contraseña". Sin teléfono, sin DNI y sin confirmación de contraseña en el wireframe.
- **L7.** Respuesta del usuario sobre la página `Usuarios`: "Lo anterior más activar y desactivar cuentas", es decir listar, buscar/filtrar, asignar rol Administrador y activar o desactivar cuentas. Sin vista de detalle ni edición de datos de contacto en esta ronda.
- **L8.** El usuario se encarga de conectar el MCP de Figma ("Lo hago yo por mi cuenta"). El servidor no está registrado en `~/.pi/agent/mcp.json`: hace falta `pi mcp add figma --url https://mcp.figma.com/mcp` y después `pi mcp login figma`. Nada de Figma se toca hasta que `pi mcp list` muestre el servidor conectado.
