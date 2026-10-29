# Carta editable, selección de platos y reportes — contrato de construcción (v2)

Hoja de ejecución de `carta-platos-reportes-v2.md`. **No hay decisiones abiertas de diseño**: se construye tal cual. Todo lo que no esté acá se consulta antes de inventarlo.

Archivo `Hyig90ji56hAW0vmwhYuD5` · página `03 Prototipo` (`2048:2`) · kit en `02 UI Kit` (`7:5`), frames `01 · Componentes` (`2053:2`) y `02 · Compuestos` (`2055:90`).

Regiones ya ocupadas por v1: A cliente desktop `x=0` (SECTION `2062:653`), B admin desktop `x=1600` (`2062:660`), C mobile 375 `x=3200` (`2062:668`), D overlays `x=4800`. **La v2 no toca ninguna de las cuatro.**

## 0. Cómo se llama al MCP

```text
mcp({ tool: "use_figma", args: {
  fileKey: "Hyig90ji56hAW0vmwhYuD5",
  sessionId: "<el que devuelve create_session>",
  skillNames: "figma-use,figma-generate-design",
  description: "<qué hace la llamada>",
  code: "<script JS con await y return>"
}})
```

Reglas obligatorias: `return` para devolver datos (nunca `console.log`), IDs de todo lo creado en el `return`, un solo `await figma.setCurrentPageAsync(page)` por llamada, `appendChild` **antes** de `layoutSizingHorizontal='FILL'`, `resize()` antes de los sizing modes, `insertChild` para reordenar. Si la llamada falla, hace rollback completo: se corrige y se reintenta el script entero.

## 1. Tokens, prólogo y componentes existentes

Se copian **tal cual** de `prototipo-dsl.md` §1 (tokens, estilos de texto, elevaciones, contraste) y §2 (prólogo JS, `B T F PAD SZ RECT DIV CARD ICON INST H SPACER LABEL ROWK`, 20 íconos y los component sets `Button`, `Input`, `Select`, `Badge`, `Chip`). No se redefinen colores ni estilos: los 0 hex sueltos de la v1 siguen siendo la regla.

Helpers nuevos de la v2 (se agregan al prólogo, después de `ROWK`):

```js
const NUM = (txt, style, w) => { const t = T(txt, style || 'ui/cuerpo-fuerte', 'texto', w); return t; };
const STACK = (children, dir, sp) => { const f = F(dir, sp); children.forEach(c => f.appendChild(c)); return f; };
const PHOTO = (w, h, label) => { const f = F('VERTICAL', 0); f.resize(w, h); f.fills = [B('superficie-alterna')]; f.strokes = [B('borde')]; f.strokeWeight = 1; f.strokeAlign = 'INSIDE'; f.cornerRadius = 10; f.primaryAxisAlignItems = 'CENTER'; f.counterAxisAlignItems = 'CENTER'; f.appendChild(T(label, 'ui/caption', 'texto-secundario', w - 24)); return f; };
const BAND = (h, fill) => { const b = figma.createFrame(); b.resize(4, h); b.fills = [B(fill || 'primario')]; return b; };
const SECTION_TITLE = (txt, sub) => { const f = F('VERTICAL', 4); f.appendChild(T(txt, 'display/titulo-seccion', 'texto')); if (sub) f.appendChild(T(sub, 'ui/cuerpo', 'texto-secundario', 720)); return f; };
const STAT = (valor, etiqueta) => { const f = F('VERTICAL', 2); f.appendChild(T(valor, 'ui/dato', 'texto')); f.appendChild(T(etiqueta, 'ui/caption', 'texto-secundario')); return f; };
```

Component sets nuevos creados en esta etapa (el resto se instancia del kit): ver §5.

## 2. Regiones nuevas del lienzo

> **Fase 0 primero.** Las 8 pantallas nuevas se dibujan antes en gris en la página `05 Wireframes v2` (§10), como evidencia de C1. Las regiones de abajo son la fase de alta fidelidad y se construyen después de que la fase 0 esté verificada. El contenido, el copy y los estados son los de §3–§7 en ambas fases; en gris solo cambian los materiales.

Cada pantalla es una **celda** con el mismo molde de la v1: (1) etiqueta `ui/etiqueta` con el nombre del frame, (2) el frame de pantalla, (3) tarjeta de especificación de 720 (`superficie`, `elevacion/1`, radio 14) con objetivo, rol, estados cubiertos, decisión de usabilidad y reglas marcadas.

| Región | x | Ancho de celda | Contenido |
| --- | --- | --- | --- |
| E · Admin carta y reportes desktop | 6400 | 1500 | carta, carta vacía, carta cargando, plato editar, plato editar error, categorías, reportes, reportes vacío |
| F · Cliente selección de platos desktop | 8000 | 1500 | selección, selección vacía |
| G · Mobile v2 | 9600 | 420 | carta mobile, selección mobile, reportes mobile |

Cada región es una `SECTION` (no un frame): la v1 ya midió que `setReactionsAsync` con `NAVIGATE` solo acepta destinos que sean frames de nivel superior o hijos directos de una `SECTION` (L23 de `prototipo-alta-fidelidad.md`). Celdas también como `SECTION`. Desktop: frame 1440 de ancho, alto según contenido. Mobile: 375 × 812, `clipsContent = true`. Celdas apiladas en `VERTICAL` con 80 de separación; no se superponen. El cableado llega en T6, así que las regiones nacen con la estructura ya válida.

Convención de nombres, idéntica a la v1: `<rol>-<pantalla>-<variante>`.

## 3. Inventario de pantallas (13 frames)

| # | Frame | Región | Estado | Rol |
| --- | --- | --- | --- | --- |
| 1 | `admin-carta-desktop` | E | base | Admin |
| 2 | `admin-carta-vacia-desktop` | E | vacío | Admin |
| 3 | `admin-carta-cargando-desktop` | E | cargando | Admin |
| 4 | `admin-plato-editar-desktop` | E | base | Admin |
| 5 | `admin-plato-editar-error-desktop` | E | validación | Admin |
| 6 | `admin-categoria-desktop` | E | base | Admin |
| 7 | `admin-reportes-desktop` | E | con datos | Admin |
| 8 | `admin-reportes-vacio-desktop` | E | vacío | Admin |
| 9 | `cliente-seleccion-platos-desktop` | F | base | Cliente |
| 10 | `cliente-seleccion-platos-vacio-desktop` | F | vacío | Cliente |
| 11 | `admin-carta-mobile` | G | base | Admin |
| 12 | `cliente-seleccion-platos-mobile` | G | base | Cliente |
| 13 | `admin-reportes-mobile` | G | base | Admin |

Los estados que **no** tienen frame propio y sí están cubiertos por patrón del kit, declarados en la tarjeta de especificación de cada pantalla: error de red (Toast `tono=error` sobre la pantalla base), guardado correcto (Toast `tono=exito`), alta demanda (no aplica a la carta: no hay aforo).

## 4. Contenido por pantalla

**Shells**: admin desktop = `Sidebar` 240 (variant `activo=carta` o `reportes`) + topbar 72 + contenido con padding 32; cliente desktop = `Navbar` `rol=cliente` 72 + contenido centrado 1200; mobile = header 56 + tab bar 64 (`admin`).

1. **`admin-carta-desktop`** (1440 × ~1280). Topbar: título "Carta", `Button` primario "Nuevo plato". Fila de filtros: `Input` con ícono `search` 360 ("Buscar plato o categoría"), `Chip` activo "Todos" + "Disponibles" + "Agotados", `Button` secundario "Gestionar categorías". Franja de resumen con tres `STAT`: `10` platos, `8` disponibles, `2` agotados. Lista agrupada por categoría (header de grupo: nombre `ui/titulo-card`, conteo `ui/caption`, `chevron-down`) y por fila de plato: foto 56 × 56, nombre, descripción en una línea, precio `ui/dato`, `Badge` disponible (`exito`) o agotado (`error`), acciones `Button` fantasma "Editar" y "Duplicar" y "Desactivar". Fila de 88 de alto. Pie: "1–10 de 24" + `chevron-left` / `chevron-right` en targets de 44.
2. **`admin-carta-vacia-desktop`**: mismo shell, `EmptyState` "Tu carta está vacía" + "Crea tu primer plato para que los clientes puedan verlo", `Button` primario "Nuevo plato". Resumen en cero.
3. **`admin-carta-cargando-desktop`**: mismo shell, 5 `Skeleton` de fila de 88 en lugar de la lista, filtros y topbar ya poblados (el esqueleto no reemplaza el chrome). Nota: la carga no bloquea el botón "Nuevo plato".
4. **`admin-plato-editar-desktop`** (1440 × ~1000). Topbar: "Carta / Editar plato", `Button` fantasma "Volver". Dos columnas: formulario 640 (`Input` nombre "Ceviche clásico"; `Select` categoría "Entradas"; `Input` precio con prefijo "S/" "45"; `Input` descripción multilínea 120 de alto; fila "Disponible en la carta" con `Switch` encendido + texto de ayuda "Si lo apagas, el plato sigue visible como agotado") y columna de 360 con `PHOTO` "Foto del plato · 1200 × 750" + `Button` secundario "Cambiar foto", `Card` "Vista previa en la carta" con la instancia `DishCard` y `Card` "Reglas" con tres viñetas (precio con IGV incluido, la foto es opcional, el plato agotado no se borra). Pie sticky: `Button` secundario "Cancelar", `Button` primario "Guardar cambios".
5. **`admin-plato-editar-error-desktop`**: mismo molde con `Input` de nombre en `estado=error` (mensaje "Escribe el nombre del plato"), `Input` de precio en `estado=error` ("El precio debe ser un número mayor que 0"), aviso `Badge` `tono=error` "2 campos necesitan atención" y foco visible en el primer campo inválido. El botón "Guardar cambios" sigue habilitado: la validación es al enviar, no deshabilita la acción.
6. **`admin-categoria-desktop`** (1440 × ~900). Topbar "Carta / Categorías", `Button` primario "Nueva categoría". Lista de cuatro categorías (Entradas 3, Fondos 3, Postres 2, Bebidas 2) con `grid` como asa de orden, nombre, conteo, `Button` fantasma "Renombrar" y "Desactivar". Tarjeta lateral "Nueva categoría" con `Input` + `Button` primario "Crear". Nota visible: "El orden de las categorías es el orden en que aparecen en la carta y en la selección de platos."
7. **`admin-reportes-desktop`** (1440 × ~1300). Topbar "Reportes", `Select` de fecha "24/10/2024", `Button` secundario "Exportar". Fila de 4 `KpiCard`: Reservas de hoy `24` (+4 vs. ayer), Comensales esperados `86`, Ocupación por turno `41 % / 78 %` (dos cifras con etiqueta "Almuerzo" y "Cena"), No-show y cancelaciones `3 de 24` con `tono=alerta` y subtítulo "12 % del día". `Card` "Ocupación por turno" con `BarChart` y leyenda "Capacidad: 60 por turno". `Card` "Reservas del día" con 6 `ReservationRow` del kit + `Button` fantasma "Ver todas".
8. **`admin-reportes-vacio-desktop`**: mismos bloques con KPI en `0`, `BarChart` `estado=vacio` y `EmptyState` "No hay reservas registradas" + "Prueba con otra fecha" en el listado. Las cards no desaparecen: es la diferencia entre "cero" y "no cargó".
9. **`cliente-seleccion-platos-desktop`** (1440 × ~1200). `Navbar` cliente. Encabezado `display/titulo-pagina` "Elige tus platos" + "Mesa 4 · 4 personas · Turno 20:00 · jueves 24/10/2024". `Input` de búsqueda 480 + `Chip` por categoría. Grid de 3 columnas con 6 `DishCard` (una `estado=agotado`). Columna lateral 360: `Card` "Tu preorden" con 2 `CartRow`, subtotal "S/ 97", nota "Puedes editar tu preorden hasta 2 horas antes del turno", `Button` primario "Continuar" y `Button` fantasma "Reservar sin platos".
10. **`cliente-seleccion-platos-vacio-desktop`**: búsqueda "tiradito" sin resultados, `EmptyState` "No encontramos platos" + "Prueba con otra palabra o cambia de categoría" + `Button` secundario "Limpiar búsqueda"; la columna lateral conserva la preorden ya elegida (el vacío de resultados no vacía el carrito).
11. **`admin-carta-mobile`** (375 × 812): header 56 "Carta" + `chevron-left`; búsqueda compacta; `Chip` de filtro en scroll horizontal; 6 filas compactas de plato: nombre, precio, `Switch` de disponibilidad con etiqueta accesible, `chevron-right` a editar, fila de 72; `Button` primario fijo sobre la tab bar "Nuevo plato"; tab bar 64 con 5 ítems (reservas, calendario, mesas, carta, reportes).
12. **`cliente-seleccion-platos-mobile`** (375 × 812): header con `chevron-left` + "Elige tus platos"; línea "Mesa 4 · 4 personas · 20:00"; búsqueda; `Chip` en scroll; 3 `DishCard` en `vista=fila`; barra inferior fija de 72 con "2 platos · S/ 97" y `Button` primario "Continuar". Sin tab bar: es un paso de flujo, no una pantalla de navegación.
13. **`admin-reportes-mobile`** (375 × 812): header "Reportes"; `Select` de fecha; 4 `KpiCard` en 2 × 2; `BarChart` compacto de 200 de alto; "Reservas del día" con 3 `ReservationRow` y "Ver todas"; tab bar con reportes activo.

## 5. Componentes nuevos del kit (`02 UI Kit`)

Bloque nuevo `03 · Carta y reportes` dentro de `01 · Componentes` (`2053:2`), ancho 1248, `VERTICAL`, spacing 40, último hijo del kit. Nada de la v1 se reordena.

| Componente | Tipo | Variants | Medida | Uso |
| --- | --- | --- | --- | --- |
| `DishCard` | set | `estado` (disponible · agotado) × `vista` (tarjeta · fila) × `carrito` (agregar · en-carrito) = 8 | tarjeta 368 × hug; fila 343 × 96 | carta del cliente |
| `Counter` | componente | 1 | 112 × 44 | contador de porciones; property `Cantidad` |
| `CartRow` | componente | 1 | 320 × hug | resumen de la preorden; properties `Plato`, `Precio` |
| `KpiCard` | set | `tono` (neutral · alerta) = 2 | 300 × 160 | reportes |
| `BarChart` | set | `estado` (datos · vacio) = 2 | 720 × 260 | ocupación por turno |
| `Switch` | set | `estado` (encendido · apagado · foco) = 3 | 52 × 32 | disponibilidad del plato |

`Counter`: contenedor HORIZONTAL con borde `borde`, radio 10, `Button` fantasma de 44 con el ícono `x` (quitar) a la izquierda, cifra `ui/cuerpo-fuerte` centrada, `Button` fantasma de 44 con `plus` a la derecha. En `Cantidad=1` el botón izquierdo muestra `x` con la etiqueta accesible "Quitar"; desde 2 muestra `chevron-left`.

`DishCard` tarjeta: `PHOTO` 368 × 160, cuerpo con padding 20 (`ui/etiqueta` categoría, `ui/titulo-card` nombre, `ui/cuerpo` secundario descripción a dos líneas, fila precio `ui/dato` + acción). `estado=agotado`: `Badge` `tono=error` "Agotado" sobre la foto, precio en `texto-secundario`, acción `Button` deshabilitado "No disponible" y el texto "Vuelve a intentarlo mañana" — **tres señales, no solo color**. `vista=fila`: `PHOTO` 88 × 88 + columna de textos + acción, alto 96.

`KpiCard`: etiqueta `ui/etiqueta`, valor `display/cifra`, delta `ui/caption` con ícono `chevron-down`/`chevron-up` y texto ("+4 vs. ayer"). `tono=alerta` cambia el borde a `error` y suma `Badge` `tono=alerta` "Revisar" — no cambia el color del texto.

`BarChart`: eje con línea base `borde`, referencia 100 % en `borde-fuerte`, dos barras (`accion` para el turno flojo y `primario` para el turno cargado) con valor sobre la barra ("41 %", "78 %") y etiqueta debajo ("Almuerzo", "Cena"). `estado=vacio`: barras de 4 de alto en `borde` y texto "Sin reservas para esta fecha". Cero dependencia del color: cada barra lleva su cifra.

`Switch`: riel 52 × 32 radio 16, `accion` cuando encendido y `borde-fuerte` cuando apagado, perilla `superficie` de 24 alineada a la derecha o izquierda, variant `foco` con los dos halos `DROP_SHADOW` que ya usa `Button` (`estado=foco`). El estado se anuncia con la etiqueta visible al lado ("Disponible en la carta"), nunca solo con el color del riel.

**`Sidebar`**: se agregan dos variants al set existente `2056:914`, `activo=carta` y `activo=reportes`, con los ítems "Carta" (`grid`) y "Reportes" (`info`) después de "Mesas" y antes de "Configuración". Las 4 variants v1 no se tocan, así que ningún frame de v1 cambia.

## 6. Copy y datos de prueba

Español peruano neutro, sin voseo. Fecha `24/10/2024` (jueves), turno `20:00`, mesa `Mesa 4 · 4 personas · Salón`, cliente `Lucía Ramírez`, teléfono `+51 987 654 321`. Moneda siempre `S/ 45` (espacio después de la barra).

| Categoría | Plato | Precio | Disponible |
| --- | --- | --- | --- |
| Entradas | `Causa limeña` | `S/ 28` | sí |
| Entradas | `Ceviche clásico` | `S/ 45` | sí |
| Entradas | `Anticuchos` | `S/ 32` | sí |
| Fondos | `Lomo saltado` | `S/ 52` | sí |
| Fondos | `Ají de gallina` | `S/ 42` | sí |
| Fondos | `Arroz con pato` | `S/ 48` | **no** (agotado) |
| Postres | `Suspiro limeño` | `S/ 18` | sí |
| Postres | `Picarones` | `S/ 16` | sí |
| Bebidas | `Chicha morada` | `S/ 12` | sí |
| Bebidas | `Limonada frozen` | `S/ 14` | sí |

Descripciones de una línea: `Pescado del día, limón y ají limo` · `Salteado al wok con papas doradas` · `Crema de ají amarillo con pechuga deshilachada` · `Pato confitado con arroz y culantro`.

Preorden de ejemplo: `Ceviche clásico` × 1 (`S/ 45`) + `Lomo saltado` × 1 (`S/ 52`) = `S/ 97`, dos platos distintos para cuatro personas.

Reservas del día usadas en reportes y listados:

| Hora | Cliente | Personas | Mesa | Estado | Preorden |
| --- | --- | --- | --- | --- | --- |
| 12:30 | `Ana Torres` | 2 | Mesa 2 · Salón | confirmada | 1 |
| 13:00 | `Jorge Salas` | 4 | Mesa 6 · Terraza | confirmada | — |
| 20:00 | `Lucía Ramírez` | 4 | Mesa 4 · Salón | confirmada | 2 |
| 20:30 | `Diego Paredes` | 2 | Mesa 9 · Salón | pendiente | — |
| 21:00 | `Rocío Vega` | 6 | Mesa 3 · Terraza | confirmada | 3 |
| 21:30 | `Marco Chávez` | 2 | Mesa 1 · Salón | cancelada | — |

KPI del día: reservas `24` (+`4` vs. ayer), comensales `86`, ocupación `Almuerzo 41 %` · `Cena 78 %`, no-show y cancelaciones `3 de 24` (`12 %`).

## 7. Accesibilidad de la v2

- Targets ≥ 44 de alto en todo control, incluido el `Switch` (el área táctil es la fila completa, no la perilla de 32).
- Foco visible real: variant `estado=foco` del `Button`, halos del `Switch`, borde `foco` del `Input`. Nunca `outline: none` implícito.
- Ningún estado depende solo del color: agotado lleva badge + texto + acción deshabilitada; no-show lleva cifra + porcentaje; la barra del gráfico lleva su cifra.
- El contador se anuncia: "Ceviche clásico, 2 porciones" (texto visible junto al plato, no solo la cifra suelta).
- Orden de tabulación anotado en la tarjeta de especificación de cada pantalla, y `description` de cada componente nuevo con su uso y su contrato de accesibilidad.
- Contraste: todo texto nuevo usa `texto` (17.7:1), `texto-secundario` (6.16:1 en superficie) o blanco sobre `accion` (5.87:1). El acento nunca lleva texto blanco.

## 8. Cableado diferido (T6, después de R1)

No se ejecuta en esta etapa, pero las regiones se crean con la estructura que el cableado necesita (`SECTION` de región, `SECTION` de celda, frame de pantalla hijo directo). Reacciones previstas, todas dentro de las regiones E/F/G:

- `admin-carta-desktop` → `admin-plato-editar-desktop` (`ON_CLICK` en "Editar" y en "Nuevo plato"), `→ admin-categoria-desktop` ("Gestionar categorías"), `→ admin-reportes-desktop` (sidebar), `→ admin-carta-vacia-desktop` / `admin-carta-cargando-desktop` (variantes de estado).
- `cliente-seleccion-platos-desktop` → `cliente-reserva-nueva-desktop` (v1, botón "Continuar"), con `NAVIGATE` + Smart Animate.
- Mobile: `admin-carta-mobile` → `admin-plato-editar-desktop`; `cliente-seleccion-platos-mobile` → `cliente-reserva-nueva-mobile`.
- Variables nuevas de la colección `prototipo` si el cableado las necesita: `platosElegidos`, `preordenTotal`, `cartaVacia`. Se declaran en T6, no ahora.
- `cliente-reserva-nueva-*`, `cliente-confirmacion-*` y `admin-reserva-detalle-desktop` **no se tocan**: S7 las congela hasta que R1 cierre.

## 9. Salida esperada y verificación

Cada llamada devuelve `{ regiones, frames: [{ nombre, frameId, w, h }], componentes: [{ nombre, id, variants }], instancias, anotaciones }`. Una captura (`await celda.screenshot({ scale: 0.35 })`) por región al cerrarla, para ver texto recortado, solapes o botones vacíos; corrección puntual, sin reconstruir.

Cierre de T7, con evidencia en `odd/tasks/evidencia/carta-reportes.md`: contraste de los 6 componentes nuevos, targets ≥ 44 medidos, los 5 estados vacíos/cargando alcanzables, cero paints nuevos sin variable, cero texto recortado en las 13 capturas, y que la v1 (regiones A–D, 27 frames, 160 reacciones) no cambió.

## 10. Fase 0 · wireframes grises (página `05 Wireframes v2`)

Decisión del usuario: la v2 entrega primero el wireframe gris de las 8 pantallas nuevas y después la alta fidelidad. Motivo: `01 Wireframes` es la evidencia cerrada de C1 y no se modifica, así que la evidencia gris de la v2 va a una página propia.

**Convenciones**: se replican las de `wireframes-el-huarike-pantallas.md` §0 — paleta `G` de 11 grises y ningún otro color, estilos `wire/*` ya existentes, helpers `T AL hugV W RECT frame pad bottomBorder rightBorder icon spacer btn field badge card skel annotate specCard cell`, desktop 1440 con grid de 12 columnas, mobile 375 × 812 con grid de 4. Las seis reglas de API documentadas ahí siguen vigentes (restaurar hug después de `resize()`, `layoutSizingHorizontal='FILL'` después de `appendChild`, `findOne`/`findAll` con `indexOf` porque `query()` no acepta acentos, rollback completo al fallar la llamada).

**Página nueva**: `05 Wireframes v2` en el mismo archivo, después de `04 Pruebas`. Lienzo `lienzo Wireframes v2` (3440 × hug) con tres columnas: `col Admin desktop v2` (4 celdas), `col Cliente desktop v2` (1 celda), `col Mobile v2` (3 celdas). Cada celda: etiqueta con el nombre del frame, frame gris y tarjeta de especificación de 720 con objetivo, rol, estados declarados, decisión de usabilidad y reglas marcadas — el mismo molde de v1.

**Frames (8)**: `admin-carta-desktop`, `admin-plato-editar-desktop`, `admin-categoria-desktop`, `admin-reportes-desktop`, `cliente-seleccion-platos-desktop`, `admin-carta-mobile`, `cliente-seleccion-platos-mobile`, `admin-reportes-mobile`.

**Sin frames de estado en gris**: los estados (vacío, cargando, validación) se declaran en la tarjeta de especificación y se dibujan en la fase de alta fidelidad (§3). Es la misma decisión que el sitio público tomó en su momento: en gris se prueba estructura, no estados.

**Materiales grises** (sustituyen a los componentes del kit; no se instancia nada del kit en esta página):

| Pieza de la v2 | En gris |
| --- | --- |
| `DishCard` | card `G[0]`, borde `G[200]`, bloque de foto `G[100]` con `caption` "Foto · <plato>", textos en `wire/cuerpo-fuerte` y `wire/caption`, precio en `wire/titulo-m`, acción `btn('Agregar','secondary')` |
| `DishCard` agotado | foto `G[200]`, `badge('Agotado','outline')`, `btn('No disponible','disabled')` y caption "Vuelve a intentarlo mañana" |
| `Counter` | píldora con borde `G[300]`, `−` / cifra / `+` en tres celdas de 44 |
| `CartRow` | dos columnas texto + contador fantasma `− 1 +` |
| `KpiCard` | card `G[0]` borde `G[200]`, `wire/etiqueta` arriba, cifra en `wire/titulo-xl`, delta en `wire/caption` |
| `BarChart` | eje y línea base `G[300]`, dos barras `G[400]` y `G[600]` con su cifra encima y su etiqueta debajo |
| `Switch` | riel 52 × 32 en `G[300]` con perilla `G[0]`, etiqueta visible al lado |
| Sidebar admin v2 | el `sidebar(active)` del DSL v1 con el ítem extra "Carta" / "Reportes" en `G[900]` |
| Estados vacío / cargando | `skel(w,h)` del DSL v1 y card con borde discontinuo y `wire/cuerpo` centrado |

**Copy y datos**: los de §6, sin cambios. Fecha `24/10/2024`, precio `S/ 45`, `Lucía Ramírez`, `Mesa 4 · 4 personas · Salón`, KPI `24` / `86` / `41 % · 78 %` / `3 de 24`.

**Anotaciones obligatorias por pantalla**: van en la **celda, debajo del frame**, como caja de 720 con borde discontinuo `6/4`, fill `G[50]`, stroke `G[500]`, radio 6 y `wire/caption` con el prefijo «Anotación · ». Nunca en absoluto encima del contenido: la fase 0 midió que tapaban chips, cards y filas. El texto de cada una es el de la decisión de usabilidad nueva: (1) `admin-carta-desktop`, «El plato agotado no se borra: se muestra como no disponible»; (2) `admin-plato-editar-desktop`, «Apagar la disponibilidad no elimina el plato de la carta»; (3) `admin-reportes-desktop`, «La cifra se lee sin depender del color»; (4) `cliente-seleccion-platos-desktop`, «La preorden es opcional: se puede reservar sin platos»; (5) `admin-carta-mobile`, «El área táctil es la fila completa, 72 de alto»; (6) `cliente-seleccion-platos-mobile`, «El subtotal y la acción quedan siempre visibles»; (7) `admin-categoria-desktop`, «El orden de las categorías es el orden en que aparecen en la carta».

**Regla de layout medida en la fase 0** (causa de cuatro defectos): un hijo con `layoutSizingHorizontal='FILL'` dentro de un padre que se ajusta al contenido colapsa a cero de ancho. Orden obligatorio: `appendChild` → `FILL`, y toda fila apilada dentro de una card de ancho fijo también en `FILL`. Un `FILL` vertical (`layoutSizingVertical`) es lo que empuja una barra inferior al borde en un frame de 812.

**Verificación de la fase 0**: una captura por columna a escala 0.5, cero texto recortado, cero botones vacíos, paleta reducida a la rampa `G`, y confirmación de que `01 Wireframes` no cambió (mismos hijos y mismo alto del lienzo `11:2`). Evidencia en `odd/tasks/evidencia/wireframes-v2.md`.
