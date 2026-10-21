# Wireframes El Huarike — hoja de ejecución de pantallas

Documento compañero de `wireframes-el-huarike.md`. Acá está el contenido exacto de cada frame pendiente: estructura, copy, estados, anotaciones y tarjeta de especificación. **No hay decisiones abiertas**: al habilitarse el MCP de Figma esto se ejecuta tal cual.

Archivo: `nWFc4HQymabI4U34OmxCKz` · Página: `01 Wireframes` (`7:4`) · lienzo: `doc` (`11:2`, 4800 px de ancho, 3 frames desktop por fila).

---

## 0. Contrato técnico (fijado por las pruebas ya hechas)

### DSL construido (replicar al inicio de cada llamada)

```
T(chars, style, color, width)          texto con estilo wire/*; width activa wrap
AL(dir, spacing)                       auto layout sin fill
hugV(f)                                restaura hug tras resize()
W(f, w)                                resize de ancho + hug
RECT(w,h,{fill,stroke,sw,radius,name}) rectángulo
frame(name,w,h,{fill,stroke,radius})   frame simple
pad(f,t,r,b,l)                         paddings
bottomBorder(f) / rightBorder(f)       borde de un solo lado
icon(size)                             cuadrado gris = placeholder de ícono
spacer()                               frame 4×0 con FILL
btn(label, kind, {w,h,disabled})       kind: primary | secondary | ghost | dashed | disabled
field(label, {w,value,placeholder,select,error,helper,action,disabled,optional})
badge(text, kind)                      kind: neutral | strong | outline
card(name, {dir,pad,spacing,w,fill,stroke,radius})
skel(w,h,{fill,radius})
annotate(frame, text, x, y, w)         anotación absoluta con borde discontinuo
specCard(w, {name,objetivo,rol,estados,decision,reglas})
cell(screen, spec)                     nombre + frame + spec card
canvasRow(label, note)                 fila nueva en el lienzo
topbarAdmin() / sidebar(active) / appShell(name, active) → {f, main}
```

### Reglas que costaron un bug cada una

1. `resize()` sobre un frame con auto layout **fija ambos ejes** y colapsa el contenido. Después de redimensionar, restaurar el eje que debe crecer: `f.primaryAxisSizingMode='AUTO'` en VERTICAL, `f.counterAxisSizingMode='AUTO'` en HORIZONTAL (`hugV`/`W`).
2. Todo hijo que deba ocupar el ancho de su card necesita `layoutSizingHorizontal='FILL'` **después** de `appendChild`. Sin eso, la fila se recorta y los botones desaparecen (fue el bug de la paginación).
3. `node.query()` no acepta nombres con acentos → usar `findOne`/`findAll` con `indexOf`.
4. `layoutGrids` de tipo COLUMNS no acepta `sectionSize`.
5. Una llamada `use_figma` que falla hace **rollback completo**: es seguro reintentar el script entero.
6. Plan Starter: máximo 3 páginas. Ya adaptado a 3 páginas con secciones internas.
7. `figma.getLocalTextStyles()` da los estilos `wire/*` ya creados; no recrearlos.
8. Paleta: `G = {0:'#FFFFFF',50:'#FAFAFA',100:'#F0F0F0',200:'#E0E0E0',300:'#C7C7C7',400:'#A8A8A8',500:'#8A8A8A',600:'#5F5F5F',700:'#3F3F3F',800:'#242424',900:'#111111'}`. Ningún otro color.
9. Frame desktop 1440×1024 con grid 12 col (gutter 24, offset 96). Mobile 375×812 con grid 4 col (gutter 16, offset 16).
10. Verificación: una captura por fila a escala 0.5; buscar texto recortado, solapes y botones vacíos. Corregir de forma puntual, no reconstruir.

### Shell de cliente (desktop), a construir una vez

Topbar 72: logo 32 + "El Huarike" (`wire/titulo-m`) + caption "Reservas"; nav a la derecha del logo: "Disponibilidad", "Mis reservas", "Ayuda" (`wire/cuerpo-fuerte`, activo en `G[900]`); spacer FILL; `btn('Ingresar','secondary')` + avatar 40. Contenido: frame VERTICAL 1120 centrado sobre `G[50]`, padding 32, spacing 24.

### Shell mobile (375×812), a construir una vez

- Header 56: "←" (`wire/cuerpo-fuerte`) + título `wire/titulo-m` + acción de 24 px a la derecha; `bottomBorder`.
- Contenido: VERTICAL padding 16, spacing 16, FILL, `clipsContent`.
- Barra de acción inferior (solo formularios): 88 de alto, `topBorder`, `btn(primary, {w:343})`, caption de respaldo.
- Tab bar 64: 4 ítems (icono 24 + `wire/caption`), activo en `G[900]` con barra superior de 2 px.
  - Cliente: Inicio · Disponibilidad · Mis reservas · Cuenta.
  - Admin: Reservas · Calendario · Mesas · Más.
- Targets ≥ 44: botones 48 de alto, chips 56.

---

## 1. Desktop pendiente (16 frames)

### Sección «Nueva reserva · desktop»

**`admin-reserva-nueva-desktop`** — shell admin (activo Reservas).

- Breadcrumb: "Reservas / Nueva reserva" (`wire/caption`).
- Header: `wire/titulo-xl` "Nueva reserva" + caption "Verifica el horario antes de confirmar"; acciones: `btn('Cancelar','ghost')` + `btn('Confirmar reserva','primary')`.
- Cuerpo en 2 columnas: card formulario 744 + card resumen 368.
- Formulario, secciones con etiqueta en mayúsculas (`wire/etiqueta`):
  - **CLIENTE**: Nombre completo (placeholder "Lucía Ramírez"), Teléfono (placeholder "+51 987 654 321"), Correo `(opcional)`.
  - **RESERVA**: Fecha (valor "24/10/2024", helper "Jueves · turno cena"), Hora (select "20:00", helper "2 mesas libres a esta hora"), Personas (segmented 2 · 4 · 6 · 8 con 4 activo), Mesa (select "Mesa 4 · 4 personas · Salón", helper "Capacidad suficiente para 4 personas").
  - **NOTAS**: textarea placeholder "Alergias, cumpleaños, silla para bebé…".
  - Footer del card: caption "Los campos son obligatorios salvo los marcados como opcionales".
- Resumen lateral: `wire/titulo-m` "Resumen" + filas label/valor (Cliente, Fecha, Hora, Personas, Mesa, Turno) + divider + "Duración estimada 90 min" + `badge('Sin conflictos','neutral')` + `btn('Confirmar reserva','primary',{w:'FILL'})` + `btn('Cancelar','ghost')`.
- Anotaciones: R2 junto a Mesa ("El sistema verifica el horario antes de confirmar"), R1 sobre el resumen ("El resumen muestra el estado del formulario"), R5 sobre Cancelar ("Salir siempre disponible sin perder lo escrito").

**`admin-reserva-nueva-desktop-error`** — igual, con: banner de 2 px de borde arriba del formulario "Revisa 2 campos antes de continuar"; Teléfono con `error:'El teléfono debe tener 9 dígitos'`; Personas con `error:'Selecciona al menos 1 persona'`; resumen con `badge('Revisa los datos','outline')` y `btn('Confirmar reserva','disabled')`. Anotación R6 junto al primer campo.

**`admin-reserva-nueva-desktop-duplicado`** — igual al base, con aviso destacado dentro de RESERVA (card, borde 2, discontinuo):

> **Ya existe una reserva en Mesa 4 a las 20:00**
> Lucía R. · 4 personas · Confirmada
> `btn('Elegir otra mesa','secondary')` `btn('Ver reserva existente','ghost')`
> Sugerencia: Mesa 5 · 20:30 · 4 personas

`btn('Confirmar reserva','disabled')` + caption "Resuelve el conflicto para continuar". Anotación R2 sobre el aviso: "El conflicto se muestra antes de confirmar, no después".

### Sección «Calendario · desktop»

**`admin-calendario-desktop`** — shell admin (activo Calendario).

- Header: "Calendario" + caption "Octubre 2024 · 78% de ocupación promedio"; acciones: `btn('Hoy','secondary')`, segmented "Mes | Semana" (Mes activo), `btn('Nueva reserva','primary')`.
- Leyenda (HORIZONTAL, spacing 16): muestra 16×16 + texto para "Libre", "Ocupado", "Alta demanda", "Cerrado".
- Cuerpo: card grilla 816 + card detalle del día 320.
- Grilla: fila de 7 días (Lun…Dom, `wire/etiqueta`); 5 filas × 7 celdas 112×96: número de día (`wire/cuerpo-fuerte`), caption "8/12 reservas", barra de ocupación de 6 px (ancho proporcional, `G[700]`); día 24 seleccionado con borde 2 `G[900]`; días de otro mes en `G[400]`.
- Detalle del día: `wire/titulo-m` "Jueves 24" + caption "Elige una franja para reservar"; grilla 2 col de chips horarios: 19:00 Libre, 19:30 Ocupado, 20:00 Ocupado, 20:30 Libre, 21:00 Alta demanda, 21:30 Libre; `btn('Reservar en 20:30','primary',{w:'FILL'})`; link "Ver todas las reservas del día".
- Anotaciones: R3 sobre la grilla ("La ocupación se ve sin tener que recordarla"), R2 sobre los chips ocupados ("Franja ocupada: no seleccionable"), R1 sobre la leyenda.

**`admin-calendario-desktop-cargando`** — grilla con 35 celdas skeleton (`skel(96,72)`) + caption con spinner "Cargando ocupación de octubre…"; detalle del día con 4 skeletons de chip. Anotación R1.

**`admin-calendario-desktop-alta-demanda`** — banner 2 px arriba: "Alta demanda de 19:00 a 21:30" + "6 reservas en lista de espera" + `btn('Ver lista de espera','secondary')`; detalle del día con chips 20:00 y 20:30 en estado "Alta demanda" y `btn('Unirse a lista de espera','primary')`; celdas 24, 25 y 31 con `badge('Alta','outline')`.

### Sección «Detalle de reserva · desktop»

**`admin-reserva-detalle-desktop`** — shell admin (activo Reservas).

- Breadcrumb "Reservas / Reserva #1042".
- Header: `wire/titulo-xl` "Reserva #1042" + `badge('Confirmada','neutral')` + caption "Creada el 22 oct a las 10:14 por Ana Quispe"; acciones: `btn('Volver a la lista','ghost')`, `btn('Editar','secondary')`, `btn('Cancelar reserva','dashed')`.
- Card datos 744: filas label/valor en 2 columnas — Cliente, Teléfono, Personas, Fecha "Jue 24 oct 2024", Hora "20:00", Mesa "Mesa 4 · Salón", Turno "Cena", Notas "Cumpleaños, traer postre"; divider; bloque "Historial" con 3 ítems de timeline (creada → confirmada → recordatorio enviado por WhatsApp).
- Card lateral 368 "Acciones": `btn('Reenviar confirmación','primary')`, `btn('Editar','secondary')`, `btn('Cancelar reserva','dashed')`, caption "Política: cancelación sin costo hasta 2 horas antes", caption "La mesa se libera a los 15 minutos de tolerancia".
- Anotaciones: R5 sobre Cancelar ("El usuario puede salir o cancelar desde acá"), R1 sobre el badge de estado.

**`admin-reserva-detalle-desktop-cancelando`** — mismo frame + scrim `RECT(1440,1024,{fill:'#242424'})` con opacity 0.45 y modal centrado 560: `wire/titulo-m` "¿Cancelar la reserva de Lucía Ramírez?", caption "Se liberará Mesa 4 el jueves 24 a las 20:00 y avisaremos al cliente por WhatsApp.", `btn('Volver','ghost')` + `btn('Sí, cancelar','primary')`, caption "Puedes deshacerlo durante 10 segundos". Anotación R5 sobre "Volver" (salida clara de la acción destructiva).

### Sección «Disponibilidad del cliente · desktop»

Shell de cliente.

**`cliente-disponibilidad-desktop`**

- `wire/titulo-xl` "Reserva tu mesa en El Huarike" + caption "Elige fecha, horario y personas. Solo verás lo que está disponible."
- Card de búsqueda (HORIZONTAL, spacing 16): Fecha (valor "Jue 24 oct", acción "Cambiar"), Personas (select "4 personas"), Turno (segmented "Almuerzo | Cena", Cena activo), `btn('Buscar disponibilidad','primary')`.
- Tira de 7 días: chips 88×72 con día ("Jue"), fecha ("24"), caption "Libre" / "Alta demanda"; el día activo con borde 2 `G[900]`.
- Resultado: `wire/titulo-m` "Jueves 24 · Cena" + caption "6 horarios · 3 mesas disponibles"; chips 112×56: 19:00 Libre, 19:30 Ocupado, 20:00 Libre, 20:30 Alta demanda, 21:00 Libre, 21:30 Ocupado.
- Mesas (3 cards horizontales): Mesa 4 · Salón · 4 personas · `badge('Libre','neutral')` → `btn('Reservar','primary')`; Mesa 5 · Terraza · 4 personas · `badge('Alta demanda','outline')` → `btn('Unirme a lista de espera','secondary')`; Mesa 6 · Salón · 6 personas · `badge('No disponible','strong')` con caption "No entra tu grupo de 4 personas" → `btn('No disponible','disabled')`.
- Anotaciones: R3 sobre los chips ("Los horarios ocupados se ven sin preguntar"), R2 sobre Mesa 6 ("Opción inválida deshabilitada con el motivo visible"), R5 sobre "Cambiar fecha".

**`cliente-disponibilidad-desktop-vacio`** — header y búsqueda iguales; en lugar de resultados, card centrada: icono 56, `wire/titulo-m` "No hay mesas para 8 personas el sábado 26", caption "Ese día está completo para grupos grandes. Prueba con otra fecha o con menos personas.", `btn('Ver sábado 27','secondary')` + `btn('Cambiar cantidad de personas','ghost')`. Anotación R6.

**`cliente-disponibilidad-desktop-alta-demanda`** — banner 2 px "Sábado 26 · Alta demanda" + "Solo quedan horarios de 21:00 y 21:30" + `btn('Unirme a lista de espera','primary')`; chips con 19:00, 19:30, 20:00, 20:30 en "Ocupado".

### Sección «Gestión de mesas · desktop»

**`admin-mesas-desktop`** — shell admin (activo Mesas).

- Header: "Mesas" + caption "12 mesas · 38 asientos · 2 inactivas"; acciones: `btn('Exportar','secondary')` + `btn('Agregar mesa','primary')`.
- Filtros (card): Zona (select "Todas"), Estado (select "Todas"), Buscar ("Mesa o capacidad"), `btn('Limpiar filtros','ghost')`.
- Grilla 3 × 2 de cards 368: `wire/titulo-m` "Mesa 4", caption "Salón · 4 asientos", `badge('Activa','neutral')` / `badge('Inactiva','outline')`; franja de ocupación de hoy: 3 filas con hora + estado ("19:00 Ocupado", "20:00 Libre", "21:00 Libre"); footer: "Editar" + switch 44×24 (círculo 20) + caption "Próxima reserva 20:00".
- Anotaciones: R1 sobre el badge, R4 sobre la card ("Mismo patrón de card que reservas"), R2 sobre el switch ("Desactivar pide confirmación si hay reservas futuras").

**`admin-mesas-desktop-vacio`** — filtros visibles; card centrada: "Aún no registraste mesas" + "Agrega la primera mesa para empezar a recibir reservas." + `btn('Agregar primera mesa','primary')`.

**`admin-mesas-desktop-error`** — "No pudimos cargar las mesas" + "Revisa tu conexión. No se perdió ningún cambio." + `btn('Reintentar','primary')` + `btn('Volver al panel','ghost')`.

### Sección «Patrones de estado · desktop»

**`comun-estados-desktop`** — frame 1440×1024 sin shell. Título `wire/titulo-xl` "Estados del sistema" + caption "Estos cuatro patrones se reutilizan en todas las pantallas, en desktop y mobile."

Grilla 2×2 (cards 560×300): Vacío (icono, título, mensaje, dos acciones), Error (icono, causa, reintento), Cargando (skeleton con la forma del contenido), Éxito (toast + resumen). Cada card con su etiqueta de código (`wire/etiqueta`): "VACÍO · R6", "ERROR · R6", "CARGANDO · R1", "ÉXITO · R1, R5".

Copy: vacío "No hay reservas para esta fecha" / "Prueba con otro día o quita los filtros."; error "No pudimos cargar las reservas" / "Revisa tu conexión. Reintenta en unos segundos."; cargando "Cargando reservas de hoy…" con 6 filas skeleton; éxito "Reserva confirmada · Mesa 4 · 20:00" con acción "Deshacer".

### Sección «Confirmación · desktop»

**`comun-confirmacion-desktop`** — frame 1440×1024 sobre `G[50]`, contenido centrado 640:

- Icono 64 (`G[900]`, radio 16) + `wire/titulo-xl` "Reserva confirmada" + caption "Te enviamos los detalles por WhatsApp al +51 987 654 321."
- Card resumen: filas Código "#1042", Fecha "Jueves 24 de octubre", Hora "20:00", Personas "4", Mesa "Mesa 4 · Salón"; acciones `btn('Añadir al calendario','primary')`, `btn('Ver mi reserva','secondary')`, `btn('Hacer otra reserva','ghost')`.
- Toast superpuesto abajo al centro (480×64, `G[900]`, radio 12): "Reserva confirmada · Mesa 4 · 20:00" en `G[0]` + "Deshacer" en `G[200]` + caption "Se cierra en 5 s".
- Anotaciones: R1 sobre el resumen ("La confirmación muestra exactamente lo reservado"), R5 sobre "Deshacer".

---

## 2. Mobile pendiente (18 frames, 375×812)

Fila de 6 frames por línea del lienzo (pitch 455). Para cada pantalla se reutiliza el copy del desktop; abajo solo lo que cambia.

| # | Frame | Estructura mobile |
|---|---|---|
| 1 | `comun-login-mobile` | Logo 48 + "El Huarike" + "Sistema de reservas"; card con Correo, Contraseña, "Recordarme" + "¿Olvidaste tu contraseña?", `btn('Ingresar','primary',{w:343})`, link "Crear cuenta" |
| 2 | `comun-login-mobile-error` | Igual + banner "No pudimos iniciar sesión…" + errores inline + "Ingresar" deshabilitado |
| 3 | `cliente-disponibilidad-mobile` | Header "Reservar mesa"; chip de fecha activo + tira horizontal de 5 días; segmented "Almuerzo/Cena"; chips de horario en grilla 3 col (104×56); 1 card de mesa con `btn('Reservar','primary',{w:'FILL'})`; tab bar cliente (Disponibilidad activo) |
| 4 | `cliente-disponibilidad-mobile-cargando` | Header + skeletons de chips (6) + 2 skeletons de card de mesa + caption "Buscando disponibilidad…" |
| 5 | `cliente-disponibilidad-mobile-vacio` | Header + card vacía "No hay mesas para 8 personas el sábado 26" + `btn('Ver sábado 27','primary')` + `btn('Cambiar personas','ghost')` |
| 6 | `cliente-disponibilidad-mobile-alta-demanda` | Header + banner "Sábado 26 · Alta demanda" + chips 19:00–20:30 ocupados + `btn('Unirme a lista de espera','primary',{w:343})` |
| 7 | `cliente-reserva-nueva-mobile` | Header "Tu reserva" con "←"; resumen compacto (Jue 24 · 20:00 · 4 personas); campos Nombre, Teléfono, Correo (opcional), Notas; barra inferior `btn('Confirmar reserva','primary',{w:343})` |
| 8 | `cliente-reserva-nueva-mobile-error` | Igual + errores inline en Teléfono y Nombre + barra inferior con "Revisa 2 campos" deshabilitado |
| 9 | `cliente-confirmacion-mobile` | Icono 64 + "Reserva confirmada" + card resumen + `btn('Añadir al calendario','primary',{w:343})` + `btn('Ver mi reserva','secondary',{w:343})` + toast abajo (343×64) |
| 10 | `admin-reservas-lista-mobile` | Header "Reservas" + `btn('Nueva reserva','primary',{w:343})`; filtros colapsados (2 selects en fila + "Filtros (2)"); cards de reserva 343×104 (hora + cliente + badge + caption personas/mesa); tab bar admin (Reservas activo) |
| 11 | `admin-reservas-lista-mobile-cargando` | Header + 5 cards skeleton + caption "Cargando reservas…" |
| 12 | `admin-reservas-lista-mobile-vacio` | Header + card vacía "No hay reservas para esta fecha" + `btn('Limpiar filtros','secondary')` + `btn('Nueva reserva','primary')` |
| 13 | `admin-calendario-mobile` | Header "Calendario" + mes "Octubre 2024" con flechas; grilla 7×5 compacta (celdas 47×52: número + punto de ocupación + barra); leyenda en 2 filas; detalle del día como lista de 3 franjas |
| 14 | `admin-reserva-nueva-mobile` | Header "Nueva reserva"; secciones CLIENTE y RESERVA apiladas; campos a 343; segmented de personas 2·4·6·8; barra inferior `btn('Confirmar reserva','primary',{w:343})` |
| 15 | `admin-reserva-detalle-mobile` | Header "Reserva #1042" + badge; card datos; card acciones con `btn('Reenviar confirmación','secondary',{w:343})`, `btn('Cancelar reserva','dashed',{w:343})`; link "Volver a la lista" |
| 16 | `admin-mesas-mobile` | Header "Mesas" + `btn('Agregar mesa','primary',{w:343})`; cards de mesa apiladas (343×140) con switch y caption de próxima reserva; tab bar admin (Mesas activo) |
| 17 | `admin-mesas-mobile-vacio` | Header + card vacía "Aún no registraste mesas" + `btn('Agregar primera mesa','primary',{w:343})` |
| 18 | `comun-estados-mobile` | Patrones de estado apilados (vacío, error, cargando, éxito) en cards 343 de alto variable, con su etiqueta de código |

Anotaciones mobile: una por frame como máximo, siempre en el borde inferior del contenido para no tapar la tab bar (R1 en cargando, R6 en vacío/error, R2 en chips/opciones deshabilitadas).

Targets: todos los controles ≥ 48 de alto; chips de horario 104×56; tab bar 64; switch 44×24.

---

## 3. Mapa de navegación y user flows (sección al inicio de `01 Wireframes`)

Insertar al inicio del lienzo (`doc.insertChild(0, ...)`) un bloque:

1. `wire/titulo-xl` "Mapa de navegación y flujos" + caption "El flujo arranca en el inicio de sesión. Cada flecha es una transición del prototipo."
2. **Mapa** (frame 4560×900, `G[50]`, radio 12): tres capas de cards 200×72 (`G[0]`, borde `G[200]`, radio 8).
   - Capa 1: "Inicio / Login (`comun-login`)".
   - Capa 2: "Panel administrador" y "App cliente".
   - Capa 3 admin: Resumen, Reservas, Nueva reserva, Calendario, Detalle de reserva, Mesas, Estados.
   - Capa 3 cliente: Disponibilidad, Nueva reserva, Confirmación, Mis reservas, Cuenta.
   - Flechas con `arrow(x1,y1,x2,y2)`.
3. **User flow administrador** (frame 4560×360): Login → Listado de reservas → Nueva reserva → Aviso de duplicado → Confirmación; rama Listado → Calendario → Detalle → Cancelar (modal).
4. **User flow cliente** (frame 4560×360): Login → Disponibilidad → (Alta demanda → Lista de espera) / (Franja libre → Nueva reserva → Confirmación → Toast).

`arrow(x1,y1,x2,y2)`: `figma.createNodeFromSvg` con un `<path>` de (x1,y1) a (x2,y2), `stroke="#5F5F5F"`, `stroke-width="1.5"`, `marker-end` con `id` único por flecha (`a1`, `a2`, …), `width`/`height` iguales al bounding box + 16 de padding; el frame se posiciona en `(minX-8, minY-8)` y se inserta como hijo absoluto del contenedor.

---

## 4. Página `02 UI Kit · Prototipo · Pruebas` (`7:5`)

Un solo frame 1440×1024 con: `wire/titulo-xl` "02 · UI Kit, prototipo y pruebas", caption "Fuera del alcance de esta entrega de bosquejo (documento entregable 1, pasos 9–16)."

Lista en dos columnas:
- **UI Kit**: 16 componentes obligatorios (`Button`, `Input`, `Select`, `Modal`, `Card`, `Badge/Chip`, `Calendar`, `TimeSlotPicker`, `ReservationForm`, `ReservationList`, `ReservationCard`, `EmptyState`, `Toast`, `Layout`, `Navbar`, `Sidebar`) con auto layout, variants por estado y nombres idénticos a los componentes React del entregable 3.
- **Prototipo**: beginning point, Smart Animate ease-out `cubic-bezier(.2,.8,.2,1)` 150–300 ms, overlays, scroll to, drag, condicionales (`mesSeleccionado`, `estaLogueado`, `mesDisponible`).
- **Microinteracciones**: feedback de botón, validación en vivo, chips de disponibilidad, toast, skeleton, cambio de mes.
- **Pruebas**: R1 y R2 con capturas, hallazgos y antes/después (entregable 2), enlace verificado en ventana privada.

Cierre: `badge('Pendiente para la siguiente entrega','outline')`.

---

## 5. Checklist de cierre

- [ ] 8 frames existentes + 16 desktop nuevos + 18 mobile = 42 frames con tarjeta de especificación.
- [ ] Cada frame con anotaciones R1–R6 donde corresponde y sin solapes con el contenido.
- [ ] Ninguna fila recortada: todo hijo de card que deba llenar el ancho tiene `FILL`.
- [ ] Sin color fuera de la rampa de grises, sin imágenes.
- [ ] Mapa de navegación y los dos user flows con flechas legibles.
- [ ] Página 02 con la nota de alcance.
- [ ] Captura final por fila revisada y corregida.
