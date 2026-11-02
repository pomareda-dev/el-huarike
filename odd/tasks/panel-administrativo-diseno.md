# Panel administrativo — referencia de diseño y contratos de implementación

Hoja de ejecución de `panel-administrativo.md`. Frames de Figma `Hyig90ji56hAW0vmwhYuD5` y capturas en `odd/tasks/evidencia/panel/`. No se inventan colores ni pantallas: lo que no esté acá se consulta antes.

## 1. Shell

Medidas del frame `admin-reservas-lista-desktop` (`2056:1138`, 1440 × 976):

| Zona | Medida | Reglas |
| --- | --- | --- |
| Sidebar | 240 fijo | Fondo `--color-primary`; logo blanco (`huarike_logo_white.png`) 183 × 23 en x=16, y=20; rótulo «Panel de reservas» 13 px en `--color-surface` al 70 %; nav desde y=97 |
| Ítem de nav | 208 × 44, pitch 48 | Icono 20 en x=12; etiqueta 15 px en x=44; activo: fondo `--color-primary-hover`, radio 10, texto blanco; inactivo: blanco al 82 %, hover fondo `rgba(255,255,255,.08)` |
| Usuario del sidebar | 208 × 42, abajo | Avatar 36 (iniciales 12 px, fondo `rgba(255,255,255,.14)`); nombre 15; rol 13 al 70 %; el bloque es un botón que cierra la sesión |
| Topbar | 1200 × 72 | «Panel administrador» en x=32 (label 12, mayúsculas, tracking); a la derecha fecha `Jueves 24 de octubre · 20:14` (13, muted) y `Badge` acento «Turno cena»; borde inferior `--color-border` |
| Contenido | padding 32 | Fondo `--color-canvas`; ancho útil 1136 |
| Encabezado de vista | alto 76 | Título `display/titulo-pagina` 40/48 (Fraunces 600); badge acento al lado; subtítulo 15 muted; acción primaria a la derecha |
| Card | radio 14 | `--color-surface`, borde `--color-border`, `--shadow-1`; padding 16–24 |
| Tabla | header 52, filas 64 | Header: `--color-surface-alt`, labels 12 mayúsculas muted; filas con borde `--color-border`; acciones como botones fantasma de 44 |
| Targets | ≥ 44 | Todo control táctil y de teclado mide 44 como mínimo; foco visible con el anillo del tema |

Nav (en orden, iconos del `Icon`): Reservas (`calendar`), Calendario (`grid`), Mesas (`mesa`), Carta (`grid`), Reportes (`info`), Usuarios (`info`). «Configuración» del Figma no se muestra (D4). Ruta activa por prefijo de `pathname`.

Mobile (frames 375 × 812): header 56 con título y acción contextual; tab bar 64 con Reservas, Calendario, Mesas y Más (`grid`); «Más» abre una hoja con Carta, Reportes, Usuarios y Cerrar sesión. El contenido va con padding 16 y targets de 44. El sidebar se oculta y no hay hamburguesa.

Topbar: fecha local en español (`Intl.DateTimeFormat("es-PE")`), turno según la hora (almuerzo 12–16, cena 19–23, si no «Cerrado»). Se actualiza cada minuto.

## 2. Componentes compartidos (`src/components/panel/`)

- **`Switch`**: `role="switch"`, `aria-checked`, etiqueta visible al lado («Recibe reservas», «Disponible en la carta»). Riel 52 × 32, radio 16; encendido `--color-success`, apagado `--color-border-strong`; perilla 24. Nunca comunica el estado solo por color: la etiqueta cambia de texto («No recibe reservas», «Agotado»).
- **`KpiCard`**: etiqueta 12 mayúsculas, cifra `display/cifra` (Fraunces 34), detalle 13 muted; `tono="alerta"` cambia borde a `--color-danger` y suma `Badge` alerta «Revisar».
- **`BarChart`**: dos barras (almuerzo `--color-action`, cena `--color-primary`), valor sobre cada barra y etiqueta debajo; línea base `--color-border`, referencia 100 % `--color-border-strong`; `vacio` dibuja barras de 4 px y el texto «Sin reservas para esta fecha». Cada barra lleva su cifra: no depende del color.
- **`PanelEncabezado`**: título + badge + subtítulo + acciones; en mobile reduce el título a 24.
- **`Paginacion`**: «Página 1 de 4», Anterior/Siguiente de 44; deshabilitados con `disabled` real.
- **`EstadoReserva`**: `Badge` con la etiqueta y el tono del estado; «Por confirmar»/«Pendiente» usan `warning` (ámbar), «En espera» neutral, «Cancelada»/«No asistió» danger, «Confirmada» success, «Finalizada» neutral.
- **`ModalPanel`** y **`ToastPanel`**: `react-bootstrap` Modal/Toast con clases de marca; modal 560 × 340, botón destructivo `--color-danger`; toast 420 × 90 abajo a la derecha, autocierre a los 3 s.
- **`HojaMas`** (mobile): hoja inferior con Carta, Reportes, Usuarios y Cerrar sesión.

## 3. Reservas (`admin-reservas-lista-desktop`, `2056:1138`)

- Encabezado: «Reservas de hoy» + badge acento con el total («24 reservas»); subtítulo `Jueves 24 de octubre de 2024 · turno cena` (fecha y turno activos). Botón primario «Nueva reserva» → `/panel/reservas/nueva`.
- Filtros en card: `Input` «Buscar reserva» con ayuda «Nombre, teléfono o mesa»; `Select` «Turno» (Todos / Almuerzo / Cena) con ayuda «Turno cena · 26 reservas» (cuenta real); fila «Estado» con `Chip` Todas / Confirmada / Pendiente / Cancelada (activo = primario). El filtro «Pendiente» abarca `por-confirmar` y `lista-espera`.
- Tabla: columnas HORA, CLIENTE, PERSONAS (icono `users` + número), MESA (`Mesa 4 · Salón` o «Sin mesa»), ESTADO (badge), ACCIONES (fantasma «Ver» → detalle, «Editar» → formulario de edición). Pie: «24 reservas · 86 personas» a la izquierda; «Página 1 de 4», Anterior/Siguiente a la derecha. 6 filas por página.
- Estado vacío (`admin-estado-vacio-desktop`): card 640 centrada, icono calendario 72, «Sin reservas para este filtro», texto con el turno y el estado elegidos, botones «Limpiar filtros» (secundario) y «Nueva reserva» (primario).
- Acciones: «Ver» navega a `/panel/reservas/:folio`; «Editar» a `/panel/reservas/:folio/editar`. Al cancelar o cambiar estado desde el detalle se vuelve a la lista con el toast.

## 4. Reserva nueva (`admin-reserva-nueva-desktop`, `2062:664`)

- Migas «Reservas / Nueva reserva»; título «Nueva reserva»; subtítulo «Verifica el horario antes de confirmar». Formulario en card de 664 + resumen lateral de 324.
- Campos: Cliente · «Nombre completo» (ayuda «Aparece en la confirmación al cliente»); «Teléfono» (ayuda «9 dígitos, con código de país»); Reserva · «Fecha» (`type="date"`, ayuda con el día y turno); «Hora» (`Select` de franjas del día, ayuda «N mesas libres a esta hora»); «Personas» (`Chip` 1–6, ayuda «Máximo 6 personas por mesa» — las 12 mesas reales no dan para 8); «Mesa» (`Select` de mesas compatibles, ayuda «Capacidad suficiente para N personas»); «Notas» (`textarea`, opcional). Pie: «Los campos son obligatorios salvo los indicados como opcionales.»
- Resumen lateral: Cliente, Fecha (`Jueves 24 de octubre`), Hora, Personas, Mesa (`Mesa 4 · Salón`), Turno, separador, «Duración estimada 90 min», badge «Sin conflictos» (success) o el conflicto en danger; nota informativa «Verificamos mesa, capacidad y horario antes de confirmar.»; primario «Confirmar reserva»; fantasma «Cancelar» → vuelve a la lista.
- Validación en vivo: nombre ≥ 3, teléfono peruano de 9 dígitos, fecha válida de hoy en adelante, hora existente, personas 1–6, mesa con capacidad y sin conflicto de 90 min (`hayConflicto`). El primer error recibe el foco. El resumen se actualiza al elegir.
- Al confirmar: crea la reserva con `estado: "confirmada"`, historial «Reserva creada por {nombre del admin}», y vuelve a la lista con toast «Reserva creada».
- Edición: misma pantalla en `/panel/reservas/:folio/editar`, precargada, título «Editar reserva»; guarda con `actualizarReserva` y agrega historial «Reserva editada».

## 5. Reserva detalle (`admin-reserva-detalle-desktop`, `2062:665`)

- Migas «Reservas / Reserva HRK-1042»; título `Reserva HRK-1042` + badge de estado; subtítulo «Creada el 22 oct a las 10:14 por Ana Quispe». Acciones: «Editar» (secundario) y «Cancelar reserva» (peligro, abre el modal).
- Card principal: «Folio de reserva» grande; grilla de datos (Cliente, Teléfono, Correo, Personas, Fecha, Hora + «· 90 min», Mesa, Turno); Notas; «Historial de cambios» con viñeta de color por tipo y fecha/hora. Sin notas: «Sin notas».
- Lateral: «Contacto» (Teléfono, Correo, Canal preferido «WhatsApp»), botones «Enviar WhatsApp» (`wa.me` con el teléfono) y «Llamar al cliente» (`tel:`); card «Política de cancelación» con «Sin costo hasta 2 horas antes. La mesa se libera a los 15 minutos de tolerancia.», botón peligro «Cancelar reserva», nota «El cliente recibe el aviso por WhatsApp.».
- Cambio de estado: si `por-confirmar` o `lista-espera`, botón primario «Confirmar reserva»; si `confirmada`, «Marcar no asistió» (secundario). Ambas agregan historial. `finalizada` y `cancelada` no ofrecen acciones de estado.
- Modal cancelar (`overlay-modal-cancelar`, 560 × 340): título «¿Cancelar esta reserva?», texto con folio, cliente y hora; nota «La mesa se libera y el cliente recibe el aviso. Esta acción no se puede deshacer.»; secundario «Volver» y peligro «Sí, cancelar reserva». Al confirmar: estado `cancelada`, historial y toast «Reserva cancelada».

## 6. Calendario (`admin-calendario-desktop`, `2062:663`)

- Título «Calendario» y subtítulo «Octubre 2024 · 78 % de ocupación promedio» (mes visible y promedio real). Acciones: grupo segmentado Mes/Semana (activo = primario), «Hoy» (secundario) y «Nueva reserva» (primario).
- Card de mes (ancho ~700): cabecera «‹ Octubre 2024 ›» con flechas de 44; «78 % de ocupación media» a la derecha; días L M X J V S D; 6 semanas de celdas de 44 de alto. Cada celda: número, «ocupadas/total» de mesas en el día, y dos mini barras «Alm» y «Cena» con el ancho según ocupación. Día de otro mes: fondo `--color-surface-alt` y número muted. Día seleccionado: borde 2 `--color-primary` y fondo blanco. Día cerrado (pasado o sin datos) no se puede seleccionar.
- Leyenda: cuadrado blanco «Libre», `--color-primary` «Ocupado», acento «Alta demanda», gris «Cerrado».
- Card lateral 324 «Día seleccionado»: «Jueves 24 de octubre», «18 reservas · 74 personas»; lista de franjas del turno con hora y badge Libre / Ocupado / Alta demanda; nota «3 mesas libres en la franja de 20:30»; primario «Reservar en 20:30» (abre `/panel/reservas/nueva` con fecha y hora precargadas); fantasma «Ver todas las reservas» → lista filtrada por la fecha.
- Semana: 7 columnas de días con el mismo contenido resumido y la lista de franjas del día seleccionado. «Hoy» selecciona hoy y vuelve al mes actual. Cambiar de mes muestra un skeleton de 300 ms (M5) y luego la grilla.
- Ocupación: tabla-franja ocupada / (mesas activas × franjas del turno), sumando la simulación determinista del cliente (`mesaSimuladaOcupada`) y las reservas reales. Las reservas reales tienen prioridad para no contar dos veces la misma mesa.

## 7. Mesas (`admin-mesas-desktop`, `2062:666`)

- Título «Mesas»; subtítulo «12 mesas · 38 asientos · N inactivas» (real). Botón primario «Agregar mesa».
- Filtros: «Zona» con chips Todas / Salón / Terraza (sin Barra: S3) y contador «N de M mesas».
- Grilla de 4 columnas (1 en mobile): card con «Mesa 4» + badge Activa/Inactiva; «Salón · 4 asientos»; estado del día con icono de reloj: «Ocupada ahora · libre 21:30», «Próxima reserva 20:00» o «Libre toda la noche»; fila «Recibe reservas» + `Switch` + texto del estado.
- «Agregar mesa» abre un modal (o formulario inline) con zona (Salón/Terraza), capacidad 1–8 y activa; el número es el siguiente libre. «Editar» dentro de la card permite cambiar zona y capacidad. Una mesa inactiva deja de ofrecerse en `/reservar` y sus reservas existentes se conservan.

## 8. Carta (`admin-carta-desktop`, `2096:1111`)

- Título «Carta»; subtítulo «N platos en M categorías · X disponibles · Y agotados». Acciones: «Gestionar categorías» (secundario) y «Nuevo plato» (primario).
- Filtros: «Buscar» 320; chips Todos / Disponibles / Agotados.
- Lista agrupada por categoría: header de grupo (nombre 18 + «N platos»), filas de 88: foto 56 × 56 (`Photo`), nombre, descripción en una línea, precio `S/ 45`, badge Disponible/Agotado, «Editar» (secundario) y «···» con «Duplicar» y «Desactivar/Activar». Los agotados siguen visibles (regla del prototipo).
- Pie: «1–10 de 24» con paginación de 10.
- Categorías (`admin-categoria-desktop`): título «Categorías», «Nueva categoría»; lista con asa de orden (subir/bajar con flechas accesibles), nombre, conteo, «Renombrar» y «Desactivar»; tarjeta lateral «Nueva categoría» con `Input` + «Crear». Nota: «El orden de las categorías es el orden en que aparecen en la carta y en la selección de platos.»
- Plato (`admin-plato-editar-desktop`): migas «Carta / Editar plato», «Volver»; formulario 640 (nombre, categoría `Select`, precio con prefijo «S/», descripción multilínea, «Disponible en la carta» + `Switch`, ayuda «Si lo apagas, el plato sigue visible como agotado») y columna 360 con placeholder de foto + «Cambiar foto», card «Vista previa en la carta» y card «Reglas» (precio con IGV incluido, la foto es opcional, el plato agotado no se borra). Pie: «Cancelar» y «Guardar cambios». Validación al enviar: nombre obligatorio, precio numérico > 0; foco en el primer error.
- `/carta` del sitio muestra «Agotado» y deshabilita la acción; `/reservar/platos` no ofrece platos agotados. Las categorías inactivas no se muestran en el sitio.

## 9. Reportes (`admin-reportes-desktop`, `2099:1105`)

- Título «Reportes»; subtítulo `Jueves 24/10/2024 · día completo`; selector de fecha y «Exportar» (CSV del día).
- Cuatro KPI: Reservas de hoy (delta vs. ayer), Comensales esperados (suma de personas activas), Ocupación por turno (Almuerzo % / Cena %), No-show y cancelaciones (`N de M`, subtítulo `X % del día`, tono alerta con «Revisar»).
- Card «Ocupación por turno» con `BarChart` y leyenda «Capacidad: {mesas activas × franjas} por turno».
- Card «Reservas del día»: filas con hora, cliente, teléfono, personas, mesa, estado, «Detalle» y acción contextual («Reprogramar» o «Confirmar»); «Ver todas» → lista filtrada. Estado vacío: las cards quedan en cero y el listado muestra «No hay reservas registradas» + «Prueba con otra fecha».

## 10. Usuarios (`admin-usuarios-desktop`, `2152:1847`)

- Título «Usuarios»; subtítulo «N cuentas registradas · A administradores · I inactivas»; «Exportar lista» (CSV).
- Filtros: «Buscar cuenta» (nombre o correo), «Rol» (Todos / Administradores / Clientes), chips Todas / Activas / Inactivas / Administradores.
- Tabla: ALTA (`dd/mm/aa`), USUARIO, ROL (Admin/Cliente), CORREO, ESTADO (badge Activa/Inactiva), ACCIONES: «Hacer admin»/«Quitar admin» y «Desactivar»/«Activar». Pie: resumen + paginación de 6.
- Guardas: no se puede desactivar la propia cuenta ni quitarse el rol admin a sí mismo; no se puede dejar el sistema sin ningún administrador activo. La cuenta inactiva no puede iniciar sesión («Tu cuenta está desactivada. Pide a un administrador que la reactive.»).
- Cambiar rol o estado agrega un toast de confirmación; no cambia el resto de los datos.

## 11. Estados, accesibilidad y pruebas

- Sin backend no existe el estado «No pudimos cargar las reservas»: no se inventa un fallo. Sí existen vacío, validación, guardado y skeleton (calendario) como en el prototipo.
- Todo error de formulario usa `role="alert"` y `aria-describedby`, con el foco en el primer campo inválido. Los switches llevan `role="switch"` + `aria-checked`. Las tablas tienen `caption` o `aria-label`. Los estados nunca se comunican solo por color: badge con texto y, en las barras, la cifra.
- Tests (Vitest + RTL) por regla observable: rol en el login y guard, filtros/paginación/estado vacío, alta con conflicto y sin conflicto, cancelación con modal y toast, ocupación por turno y KPIs, switch de mesa y su efecto en `mesasLibres`, edición de plato y reflejo en `/carta` y `/reservar/platos`, guardas de usuarios. Cada test verifica el efecto observable (texto, estado persistido, navegación), no la implementación.
