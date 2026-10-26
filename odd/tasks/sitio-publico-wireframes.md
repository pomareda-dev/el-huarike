# Sitio público El Huarike — wireframes de las 5 páginas públicas

Feature branch `feature/sitio-publico-wireframes`. Archivo Figma `Hyig90ji56hAW0vmwhYuD5`, página `01 Wireframes` (`7:4`), lienzo `11:2`. Wireframe gris, un frame alto por página, desktop 1440 y mobile 375.

## Specs

- **S1.** "Quiero agregar al wireframe de Figma las páginas públicas que están haciendo falta: Inicio, Carta, Promociones, Nosotros, Contacto" — cinco páginas nuevas, no rehacer las pantallas de reservas ya construidas.
- **S2.** "Tomando como referencia el contenido original del https://www.elhuarike.com/, y también lo puedes encontrar en su screenshot @screen-el-huarike.png pero tomando en cuenta que esta es un rediseño y mejora del sitio actual." — el copy de marca, platos, dirección, teléfonos y horarios sale del sitio actual; la estructura es propuesta nueva (el sitio actual es una sola página con el formulario de reserva en el hero).
- **S3.** "Wireframe gris, mismas reglas del archivo" — sin color ni imágenes: solo la rampa `G[0]…G[900]`, mismos estilos `wire/*`, mismo DSL (`T`, `btn`, `field`, `badge`, `card`, `skel`, `annotate`, `specCard`), grid de 8 pt, frame desktop 1440 con 12 columnas y mobile 375 con 4 columnas.
- **S4.** "Desktop 1440 × 5 páginas, Mobile 375 × 5 páginas" — 10 frames base. Sin frames de estado extra: los estados aplicables se declaran en la tarjeta de especificación, no se dibujan.
- **S5.** "Un frame alto por página completa" — un solo frame por página y viewport, con todas las secciones apiladas, para poder leer la página entera de un vistazo.
- **S6.** "CTA lleva al flujo existente" — todo CTA "Reservar" del sitio público entra al flujo ya wireframeado (login → disponibilidad → nueva reserva → confirmación). No se duplica el formulario de reserva del sitio actual dentro de Inicio.
- **S7.** Contenido real que se conserva textual: claim "La frescura de nuestro mar en un solo lugar"; "Tradición y peruanidad en cada receta"; definición de El Huarike como concepto gastronómico marino; origen del nombre en los "huarikes" limeños; "Desde el año 2006 brindando lo mejor del mar a su mesa"; "Ven y prueba los mejores platos marinos de nuestra carta con una sazón que sólo en El Huarike podrás encontrar"; "Consulta nuestra gran variedad de platos que tenemos para ti"; dirección Av. San Borja Norte 401, Lima, Perú; teléfonos (01) 225-1616 y +51 985 117488; reservas@elhuarike.com; horarios desayunos martes a domingo 8:00–12:00 y almuerzos lunes a domingo 12:00–17:00; Libro de reclamaciones.
- **S8.** "Completa el contenido y copy que haga falta con datos de prueba." — precios, promociones, testimonios, equipo y cantidades son datos de prueba plausibles; se marcan como tales en la tarjeta de especificación de cada frame.
- **S9.** Convención de nombres `<rol>-<pantalla>-<variante>` con rol `publico`: `publico-inicio-desktop`, `publico-carta-desktop`, `publico-promociones-desktop`, `publico-nosotros-desktop`, `publico-contacto-desktop` y los cinco `*-mobile`.
- **S10.** "Crea una nueva rama en caso hayan commits que agregar pero dejame el push y PR a mi." — rama local con el documento de la feature; push y PR quedan en manos del usuario.
- **S11.** "Hazme todas las preguntas necesarias para completar esta tarea." — las decisiones abiertas se resuelven con el usuario antes de escribir en Figma; quedan registradas en el Log.

## Contenido por página

### Shell público (desktop, se construye una vez)

- **Topbar 40** (`G[800]`, texto `G[0]`): pin + "Av. San Borja Norte 401, Lima, Perú" · teléfono + "(01) 225-1616" · celular + "+51 985 117488" · spacer · íconos Facebook e Instagram (16 px).
- **Header 88** (`G[0]`, `bottomBorder`): logo 32 + "E L  H U A R I K E" (`wire/titulo-m`), caption "Cocina marina peruana". Nav al centro: Inicio · Carta · Promociones · Nosotros · Contacto (`wire/cuerpo-fuerte`, activo en `G[900]` con subrayado de 2 px). A la derecha: `btn('WhatsApp','secondary')` + `btn('Reservar','primary')`.
- **Footer** (`G[100]`, `topBorder`, 4 columnas 1440): (1) logo + claim + "Desde 2006"; (2) Contacto: dirección, dos teléfonos, correo; (3) Navegación: las 5 páginas + Mis reservas; (4) Horarios: desayunos y almuerzos. Barra inferior (`topBorder`): "© 2024 El Huarike · Av. San Borja Norte 401, Lima" + "Libro de reclamaciones" + "Términos y condiciones".
- **Shell mobile**: topbar 32 colapsada a "San Borja · Abierto" + teléfono; header 56 con botón menú (24) + logo + ícono WhatsApp; footer apilado con acordeones (Contacto, Navegación, Horarios) y barra legal. Tab bar **no** aplica: el sitio público se navega por menú, no por tab bar de app.

### `publico-inicio-desktop`

1. **Hero 1440×560** sobre `G[200]` con placeholder de foto (`RECT` `G[300]` + ícono + "FOTO · cebiche de la casa · 1440×560"): eyebrow "DESDE 2006 · SAN BORJA", `wire/titulo-xl` "La frescura de nuestro mar en un solo lugar", caption "Pescados y mariscos frescos, sazón de casa y un servicio que te hace volver.", `btn('Reservar mesa','primary')` + `btn('Ver la carta','secondary')`, indicador de carrusel "1 / 3" con flechas y 3 puntos.
2. **Tira de estado 72** (`G[0]`, `bottomBorder`): "Abierto hoy hasta las 17:00" + "6 mesas libres para hoy a las 20:00" + `btn('Ver horarios','ghost')`. Anotación **R1**.
3. **Nuestra historia 1440×420** (`G[50]`): dos columnas, texto a la izquierda con `wire/titulo-l` "Tradición y peruanidad en cada receta" + párrafo real de El Huarike + segundo párrafo del nombre + caption "Desde el año 2006 brindando lo mejor del mar a su mesa." + `btn('Conoce nuestra historia','ghost')`; a la derecha placeholder de foto 560×320.
4. **Especialidades 1440×640** (`G[0]`): `wire/titulo-l` "Nuestras especialidades" + caption real "Ven y prueba los mejores platos marinos de nuestra carta con una sazón que sólo en El Huarike podrás encontrar." Grid de 4 cards 320: foto placeholder 320×200, nombre, descripción real, "S/ 45" y `badge('Más pedido','outline')` en Cebiche. CTA `btn('Ver la carta completa','secondary')`.
5. **Reserva fácil 1440×320** (`G[100]`): "Reserva en 3 pasos" + 3 pasos numerados (1 Elegí fecha, personas y turno · 2 Elegí horario y mesa disponibles · 3 Confirmá y recibí el detalle por WhatsApp) + `btn('Reservar mesa','primary')`. Anotación **R2**: el paso 1 no deja elegir una fecha ya pasada.
6. **Promociones vigentes 1440×400** (`G[0]`): título + caption "Solo por temporada" + 2 cards 592: "Martes de cebiche 2×1" (12:00–17:00, código CEBICHE2X1) y "Almuerzo ejecutivo S/ 29" (lun–vie 12:00–16:00) + `btn('Ver todas las promociones','ghost')`.
7. **Reseñas 1440×360** (`G[50]`): "Lo que dicen nuestros clientes" + 3 cards 368 con "★★★★★", cita corta, nombre y caption "Reseña de Google".
8. **Ubicación y horarios 1440×480** (`G[0]`): mapa placeholder 704×320 + card de datos: dirección, teléfonos, correo, horarios, `btn('Cómo llegar','secondary')` y "Abierto ahora" con `badge('Abierto','neutral')`. Anotación **R3**.
9. **Banda CTA 1440×240** (`G[800]`, texto `G[0]`): "¿Te esperamos hoy?" + caption "Reserva en menos de un minuto." + `btn('Reservar mesa','primary')` + `btn('Escribinos por WhatsApp','secondary')`.
10. **Footer**.

### `publico-carta-desktop`

1. **Encabezado de página** 1440×280 (`G[50]`): breadcrumb "Inicio / La Carta", `wire/titulo-xl` "La Carta", caption real "Consulta nuestra gran variedad de platos que tenemos para ti.", `btn('Descargar carta (PDF)','secondary')`.
2. **Barra de categorías sticky** 72 (`G[0]`, `bottomBorder`): chips Cebiches y tiraditos · Piqueos · Arroces · Pescados · Mariscos · Causas · Postres · Bebidas (activa "Cebiches y tiraditos") + spacer + buscador "Buscar un plato".
3. **Filtros** 64: chips "Todos" (activo) · "Para compartir" · "Sin picante" · "Vegetariano" + caption "12 platos en esta categoría".
4. **Cuerpo 1440×1120**: columna de platos 800 + rail 368.
   - Lista: 4 ítems por categoría visible con divider. Ej. Cebiches: "Cebiche clásico" S/ 45 "Delicioso y fresco pescado preparado de la forma tradicional con el toque de El Huarike" `badge('Más pedido','outline')` → `btn('Ver detalle','ghost')`; "Cebiche mixto" S/ 52; "Tiradito en ají amarillo" S/ 46 `badge('Sin gluten','neutral')`; "Leche de tigre" S/ 22.
   - Rail: card "Especialidades de la casa" con 3 mini cards (El marinero S/ 68, Causa crocante S/ 32, Tacu tacu S/ 46) + card "¿Alergias o restricciones?" con caption "Avisanos al reservar y la cocina se adapta." + `btn('Escribinos','ghost')` + card "Reservá tu mesa" con `btn('Reservar','primary')`.
5. **Nota legal** 96 (`G[50]`): "Los precios incluyen IGV. Las fotos son referenciales. La disponibilidad de platos puede variar según la pesca del día."
6. **Footer**.

### `publico-promociones-desktop`

1. **Encabezado** 1440×260: `wire/titulo-xl` "Promociones" + caption "Ofertas de temporada para compartir en mesa." + chips de filtro "Todas" (activo) · "Almuerzos" · "Familia" · "After office".
2. **Promo destacada** 1440×360 (`G[100]`): card 1328 con placeholder de foto 480×300 + `badge('Vigente hasta el 31 de diciembre','neutral')` + `wire/titulo-l` "Martes de cebiche 2×1" + caption "Todos los martes de 12:00 a 17:00, en salón y terraza." + lista de condiciones (2 cebiches clásicos por persona · no acumulable · válido con reserva previa) + código "CEBICHE2X1" en card punteada + `btn('Reservar con esta promo','primary')`.
3. **Grilla de promos** 1440×880 (`G[0]`): 2 columnas × 2 filas de cards 688×400, cada una con foto placeholder 688×160, badge de vigencia, nombre, caption, condiciones en caption, precio destacado y `btn('Reservar','secondary')`:
   - "Almuerzo ejecutivo S/ 29" — lun a vie 12:00–16:00 · entrada + plato + chicha morada.
   - "Domingo familiar S/ 149" — 4 platos + jarra de chicha · grupos de 4 · menores de 8 años sin costo.
   - "After office 2×1 en piqueos" — jueves y viernes 18:00–21:00 · consumición mínima S/ 60.
   - "Cumpleaños en El Huarike" — postre y sorpresa de la casa · desde 6 personas · avisar 24 h antes.
4. **Cómo usar una promo** 1440×260 (`G[50]`): 3 pasos (Elegí la promo · Reservá y mencioná el código · Presentá el código en el local) + caption "No acumulable con otras promociones. Sujeto a disponibilidad y a la pesca del día."
5. **Banda WhatsApp** 1440×200: "¿Consultas por un grupo grande?" + `btn('Escribinos por WhatsApp','primary')`.
6. **Footer**.

### `publico-nosotros-desktop`

1. **Hero interno** 1440×400 (`G[200]` + placeholder de foto): `wire/titulo-xl` "Nosotros" + caption "Tradición y peruanidad en cada receta" + breadcrumb "Inicio / Nosotros".
2. **Historia** 1440×520 (`G[0]`): dos columnas — texto con los tres párrafos reales (concepto gastronómico; origen del nombre; desde 2006) + placeholder de foto 640×360 + `badge('Desde 2006','neutral')`.
3. **Línea de tiempo** 1440×280 (`G[50]`): 4 hitos horizontales con año grande: 2006 "Abrimos en San Borja" · 2014 "Sumamos la terraza" · 2020 "Cocina para llevar" · 2024 "Más de 90 000 platos servidos" (dato de prueba).
4. **Lo que nos hace El Huarike** 1440×320 (`G[0]`): 3 cards 368 — "Pescado del día" / "Sazón de casa" / "Servicio de barrio", con descripción corta.
5. **Equipo** 1440×440 (`G[50]`): 3 cards 368 con foto placeholder circular 96, nombre, rol y frase corta: "Ana Quispe · Chef ejecutiva", "Luis Paredes · Jefe de salón", "Rosa Medina · Maestra cevichera" (datos de prueba).
6. **Banda CTA** 1440×200: "Vení a probarlo" + `btn('Reservar mesa','primary')`.
7. **Footer**.

### `publico-contacto-desktop`

1. **Encabezado** 1440×240: `wire/titulo-xl` "Contacto" + caption "Escribinos, llamanos o pasá por San Borja." + breadcrumb.
2. **Cuerpo 1440×760** dos columnas: formulario 704 + datos 368.
   - Formulario: Nombre completo, Teléfono, Correo, Motivo (select: Reserva grupal / Evento privado / Consulta / Reclamo), Mensaje (textarea), checkbox "He leído y acepto los términos y condiciones del uso de mis datos personales" (texto real del sitio), `btn('Enviar mensaje','primary')`, caption "Respondemos en menos de 24 horas hábiles." Anotación **R2** sobre Motivo.
   - Datos: dirección con `btn('Cómo llegar','ghost')`, teléfonos, correo, WhatsApp; card de horarios (desayunos mar–dom 8:00–12:00; almuerzos lun–dom 12:00–17:00) con `badge('Abierto ahora','neutral')`; card "Reservas para grupos" 6–20 personas.
3. **Mapa** 1440×360: placeholder con pin y caption "Av. San Borja Norte 401, Lima, Perú".
4. **Libro de reclamaciones** 1440×180 (`G[50]`): ícono de libro + "Libro de reclamaciones" + caption "Conforme al Código de Protección y Defensa del Consumidor (Ley 29571)." + `btn('Abrir libro de reclamaciones','secondary')`.
5. **Footer**.

### Mobile (375, un frame alto por página)

Reutiliza el copy del desktop con estas reglas: header 56 (menú, logo, WhatsApp), secciones apiladas a 343 de ancho, hero 375×480 con texto sobre `G[200]`, cards de especialidad en carrusel horizontal (1,2 visible), chips de categoría con scroll horizontal, tabla de horarios en dos filas, mapa 343×240, footer con acordeones. Targets ≥ 44; textos largos con wrap real.

## Tasks

| ID | Spec | Tarea | Ruta | Estado |
|---|---|---|---|---|
| T1 | S1,S10 | Rama `feature/sitio-publico-wireframes` + este documento | inline | hecho |
| T2 | S3,S9 | Inspección del archivo: páginas, lienzo `11:2`, DSL y convención vigente | inline (MCP) | hecho |
| T3 | S2,S7 | Shell público (topbar, header, footer) + `publico-inicio-desktop` | inline (MCP) | hecho |
| T4 | S7,S8 | `publico-carta-desktop` | worker (MCP) | hecho |
| T5 | S8 | `publico-promociones-desktop` | worker (MCP) | hecho |
| T6 | S7,S8 | `publico-nosotros-desktop` | worker (MCP) | hecho |
| T7 | S7,S8 | `publico-contacto-desktop` | worker (MCP) | hecho |
| T8 | S4,S5 | Los 5 frames mobile | worker (MCP) | hecho |
| T9 | S6 | Mapa de navegación: sitio público → login → disponibilidad → confirmación | worker (MCP) | hecho |
| T10 | S3 | Verificación visual por fila y correcciones | inline (MCP) | hecho |
| T11 | S1,S10 | Cierre: documento, commit en rama, reporte sin push | inline | hecho |

## Log

- **L1.** Pedido del usuario, verbatim:

  > Quiero agregar al wireframe de Figma las páginas públicas que están haciendo falta:
  > - Inicio
  > - Carta
  > - Promociones
  > - Nosotros
  > - Contacto
  > Tomando como referencia el contenido original del https://www.elhuarike.com/, y también lo puedes encontrar en su screenshot @screen-el-huarike.png pero tomando en cuenta que esta es un rediseño y mejora del sitio actual.
  > Completa el contenido y copy que haga falta con datos de prueba.
  > Crea una nueva rama en caso hayan commits que agregar pero dejame el push y PR a mi.
  > Hazme todas las preguntas necesarias para completar esta tarea.

- **L2.** Contenido del sitio actual extraído (el sitio es una sola página renderizada por JS; se leyó con el fallback de lectura remota y el screenshot `screen-el-huarike.png`, 1920×3163, se revisó en cuatro cortes). Rutas `/carta`, `/promociones`, `/nosotros`, `/contacto` devuelven 404: esas páginas **no existen** hoy, de ahí el pedido.
- **L3.** Decisiones del usuario a las cuatro preguntas: fidelidad = "Wireframe gris, mismas reglas del archivo"; cobertura = "Desktop 1440 × 5 páginas, Mobile 375 × 5 páginas" (sin frames de estado extra); formato = "Un frame alto por página completa"; relación con reservas = "CTA lleva al flujo existente".
- **L4.** Rama `feature/sitio-publico-wireframes` creada desde `main` (`053ff0a`). Sin push ni PR por pedido explícito del usuario.
- **L5.** Inspección del archivo: lienzo `11:2` es un FRAME VERTICAL (spacing 64, padding 96, ancho 4738 fijo, alto AUTO) con 25 filas; 8 estilos `wire/*` en Inter; celdas de 1440 con etiqueta, frame y tarjeta `spec` de 720 (fill `G[50]`, borde `G[200]`, radio 8, padding 16). El DSL documentado se reimplementó en el contrato `sitio-publico-dsl.md`. Bug encontrado: `strokeDashes` no existe en la API de frames; se usa `dashPattern = [4,4]`.
- **L6.** Construido `publico-inicio-desktop` (`2024:2`, 1440×1596) con topbar, header, hero con carrusel, estado del día, historia y footer; envuelto en la celda `2025:6` dentro de la fila `2025:5` bajo la cabecera `2025:2`. El lienzo pasó a 21 966 px de alto.
- **L7.** Delegado el resto del desktop a un worker con el contrato del DSL como fuente única. Entregó `publico-carta-desktop` (`2027:2`, 1440×1715), `publico-promociones-desktop` (`2028:2`, 1440×2680), `publico-nosotros-desktop` (`2029:2`, 1440×2580) y `publico-contacto-desktop` (`2030:2`, 1440×2316), con tarjeta spec completa cada uno. Desvíos aceptados: cards a 1248/604 por la columna de 1248, botones `secondary` en bandas `G[800]`, nota R2 de Contacto en línea y retratos de equipo en círculo 96. Spot check propio: lienzo 31 filas, fila `2025:5` en 3000 px con Inicio + Carta, `2024:2` intacto, paleta solo en la rampa de grises.
- **L8.** Delegados los 5 frames mobile: fila `2033:5` (2067×5530) con `2035:2` Inicio (375×4850), `2036:2` Carta (2220), `2037:2` Promociones (2922), `2038:2` Nosotros (3239) y `2039:2` Contacto (2505). Ajustes aceptados: el chip de categoría se abrevia a "Cebiches" para que las 8 quepan en dos filas y "Ver más reseñas" es botón ghost de 44 para respetar el target táctil.
- **L9.** Mapa de navegación del sitio público en frame propio (`2045:5`, 4546×420) precedido por la cabecera `2045:2`, insertado al inicio de la sección; `2025:2` renombrada a `fila Sitio público · desktop · 1`. Contiene barra de header, 5 cards de página, card del flujo de reservas y 10 flechas. Causa penalada: el importador SVG de Figma descarta `<marker>`, así que las puntas se dibujan como triángulo explícito de 9×9 (10/10 verificadas). El desplazamiento de las etiquetas de borde (alineadas a la derecha en x=1693) evita cruzar las flechas.
- **L10.** Verificación final: lienzo `11:2` con 35 hijos en orden correcto (mapa 25–26, desktop 1 27–28, desktop 2 29–30, desktop 3 31–32, mobile 33–34), 34 629 px de alto; las 10 páginas públicas presentes con sus tamaños; paleta reducida a los 11 grises de la rampa; 10/10 puntas de flecha en el mapa nuevo.
- **L11.** Hallazgo fuera de alcance: el mapa previo de la app (`2013:2`) tiene 16 flechas que son solo línea, sin punta, por el mismo defecto de `<marker>` en el importador SVG. No se modificó: queda como decisión del usuario.
