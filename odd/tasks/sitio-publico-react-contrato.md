# Sitio público React — contrato de construcción (vistas)

Hoja de ejecución de `sitio-publico-react.md`. **No hay decisiones abiertas**: cada vista se construye con este contrato. Lo que no esté acá se consulta antes de inventarlo.

Rama `feature/sitio-publico-react`. Una vista por archivo en `src/views/public/`, exportación nombrada igual que el archivo (`export const Carta = () => …`).

## A. Reglas generales

1. **Sin CSS nuevo.** Todo el estilo ya existe en `src/styles/tokens.css` y `src/styles/public.css`. Si falta una clase, se usa la más cercana; no se crean archivos de estilo ni `<style>`.
2. **Sin hex ni valores mágicos de color.** Solo tokens vía clases. Se admite `style` inline **solo** para anchos puntuales (`style={{ maxWidth: "52ch" }}`), nunca para color, sombra o radio.
3. **Sin dependencias nuevas.** Bootstrap 5 y react-bootstrap ya están instalados.
4. **Las fotos** salen siempre de `IMAGENES` (`src/content/sitio.js`) y se pintan con `<Photo src alt label ratio />`. Nunca `<img>` con una ruta inventada: si el archivo no existe, `Photo` dibuja el placeholder con la ruta esperada.
5. **El copy es español peruano neutro**: "Elige", "Confirma", "Reserva". Nunca voseo. El copy institucional real se conserva textual.
6. **Cada vista arranca con un `h1`** (`className="text-page-title"` o `text-hero` en el hero). Los títulos de sección usan `<SectionHeading />`, que ya renderiza `h2`.
7. **No se toca ningún archivo fuera de la vista asignada.**
8. Datos: todo lo repetible viene de `src/content/sitio.js`. No se hardcodean listas de platos, promos, reseñas ni equipo dentro de la vista.

## B. Componentes disponibles — `@/components/ui`

| Componente | Props | Notas |
| --- | --- | --- |
| `Button` | `variante`: `primary` \| `secondary` \| `ghost` \| `onDark` \| `whatsapp`; `tamano`: `sm` \| `lg`; `icono`, `iconoDerecha` (nombre de icono); `as`, `to`, `href`, `onClick`, `type`, `disabled` | Envuelve el `Button` de react-bootstrap: acepta `as={Link}` para navegar y `as="a"` para enlaces externos. Altura mínima 44. |
| `Badge` | `tono`: `neutral` \| `accent` \| `accent-soft` \| `success` \| `danger` \| `info`; `icono` | `Badge` de react-bootstrap con `bg={null}` (el tono lo pone la marca). 28 de alto. **Nunca** texto blanco sobre `accent`. |
| `Chip` | `activo` (bool), `contador`, `icono`, `onClick`, `…resto` | Botón con `aria-pressed`. 44 de alto. Para filtros y categorías. |
| `Photo` | `src`, `alt`, `label`, `ratio`: `hero` \| `wide` \| `landscape` \| `card` \| `square` \| `portrait`; `redonda`, `flush`, `className` | Placeholder automático si el archivo falta. |
| `SectionHeading` | `eyebrow`, `titulo`, `descripcion`, `accion` (nodo), `centrado`, `as`, `id` | Renderiza el `h2`. |
| `EmptyState` | `icono`, `titulo`, `mensaje`, `accion` | `role="status"`. |
| `Rating` | `valor`, `total`, `etiqueta` | Estrellas + valor numérico. |
| `Icon` | `name`, `size`, `title` | Nombres: `calendar, clock, users, mesa, check, chevron-left, chevron-right, chevron-down, plus, minus, search, x, phone, map-pin, star, user, alert, info, grid, chat, whatsapp, facebook, instagram, mail, book, arrow-right`. |
| `ToastBrand` | `mostrar`, `titulo`, `mensaje`, `tono`: `success` \| `info` \| `danger`, `autoCierre` (ms, por defecto 4000), `onClose`, `accion` (nodo; desactiva el cierre automático) | `Toast`/`ToastContainer` de react-bootstrap montados en un portal sobre `document.body`. Anuncio nativo del componente: `role="alert"` + `aria-live="assertive"`. |

## C. Clases CSS disponibles

**Layout**: `.shell` (contenedor 1248), `.band` (padding 64), `.band--tight`, `.band--surface` (blanco), `.band--alt` (fondo), `.band--ink` (azul primario), `.divider`, `.stack` (columna con gap), `.split` (dos columnas 1.05/0.95 que se apilan en mobile), `.step-list` (3 columnas), `.step`, `.step__number`.

**Tipografía**: `.text-hero`, `.text-page-title`, `.text-section`, `.text-figure`, `.text-card-title`, `.text-subtitle`, `.text-body`, `.text-body-strong`, `.text-label`, `.text-caption`, `.text-data`, `.eyebrow`, `.text-muted-ink`.

**Cards**: `.card-brand` (+ `.card-brand--hover`), `.card-brand__media`, `.card-brand__body`, `.card-brand__footer`, `.price` (+ `.price--lg`), `.quote-card`, `.info-card`, `.info-row`, `.info-row__icon`, `.info-row__text`, `.info-row__label`, `.value-card`, `.value-card__icon`, `.team-card`, `.rail`, `.rail-card`, `.promo-card`, `.promo-card__media`, `.promo-card__body`.

**Cabeceras de página**: `.page-head`, `.breadcrumb-brand`, `.page-hero`, `.page-hero__inner`, `.page-hero__media`, `.hero`, `.hero__media`, `.hero__scrim`, `.hero__inner`, `.hero__content`, `.hero__eyebrow`, `.hero__title`, `.hero__lead`, `.hero__actions`, `.hero__controls`, `.hero__arrow`, `.hero__dots`, `.hero__dot`, `.hero__count`, `.status-strip`, `.status-strip__inner`, `.status-strip__item`, `.status-strip__dot`, `.status-strip__note`.

**Carta**: `.toolbar` (barra sticky), `.toolbar__row`, `.search-field`, `.search-field__icon`, `.search-field__clear`, `.chip-row`, `.dish-list`, `.dish-row` (+ `.is-unavailable`), `.dish-row__head`, `.dish-row__desc`, `.dish-row__meta`, `.dish-row__side`, `.mini-dish`, `.legal-note`.

**Promociones**: `.promo-featured`, `.promo-featured__body`, `.promo-conditions`, `.promo-code`, `.promo-code__value`.

**Nosotros**: `.timeline`, `.timeline__item`, `.timeline__year`.

**Contacto**: `.contact-grid`, `.form-card`, `.form-grid`, `.form-grid__full`, `.field`, `.field__label`, `.field__required`, `.field .form-control`, `.field .form-select`, `.field__hint`, `.field__error`, `.check-brand`, `.success-panel`, `.history-list`, `.map-frame`.

**Filtros y estados**: `.chip-brand`, `.chip-brand.is-active`, `.badge-brand`, `.empty-state`.

**Animación**: `.reveal` (aparece al entrar en pantalla).

## D. Datos — `@/content/sitio`

`MARCA`, `CONTACTO`, `NAVEGACION`, `HORARIOS_TEXTO`, `IMAGENES`, `HERO_SLIDES`, `ESPECIALIDADES`, `PASOS_RESERVA`, `PROMOCIONES`, `FILTROS_PROMOCIONES`, `CATEGORIAS_CARTA`, `FILTROS_CARTA`, `RESENAS`, `HISTORIA`, `HITOS`, `DIFERENCIALES`, `EQUIPO`, `MOTIVOS_CONTACTO`, `TERMINOS_TEXTO`.

## E. Estado compartido — `useSite()` de `@/store/siteContexto`

```js
const {
  promocion,            // { codigo, nombre } | null
  borrador,             // { fecha: "YYYY-MM-DD" | null, personas: number, turno: string | null }
  mensajes,             // [{ id, nombre, motivo, creadoEn, resumen }] (máximo 10, el primero es el último enviado)
  seleccionarPromocion, // (codigo, nombre) => void
  quitarPromocion,      // () => void
  actualizarBorrador,   // (cambios) => void
  limpiarBorrador,      // () => void
  agregarMensaje,       // (mensaje) => void
  limpiarMensajes,      // () => void
} = useSite();
```

Reglas de negocio en `@/lib/horario`: `estadoLocal()`, `turnosDeLaFecha(iso)`, `esFechaValida(iso)`, `hoyISO()`, `sumarDias(fecha, dias)`, `fechaCorta(iso)`, `fechaLarga(iso)`.

## F. Especificación por vista

### `Inicio.jsx`

1. **Hero** (`HERO_SLIDES`): foto de fondo con `Photo flush ratio="hero"`, scrim, eyebrow, `h1.text-hero`, bajada, botones «Reservar mesa» (→ `/login`) y «Ver la carta» (→ `/carta`). Controles: flecha anterior, puntos (`aria-current`), flecha siguiente, contador `n / 3`.
   - Comportamiento: avance automático cada 6 s con `setInterval` en `useEffect` (limpieza incluida), que se **pausa** con `prefers-reduced-motion` o cuando el mouse está encima o el foco está dentro. Flechas y `ArrowLeft`/`ArrowRight` cambian de slide. El contenedor de controles lleva `aria-live="polite"`.
2. **Tira de estado** (`.status-strip`): `estadoLocal()` → punto verde/rojo, texto `estado.mensaje`, y «Ver horarios» (ancla `#horarios`). Se recalcula cada 60 s con `useEffect` + `setInterval`.
3. **Historia** (`.split`, `band--alt`): `h2` «Tradición y peruanidad en cada receta», `HISTORIA[0]` y `HISTORIA[1]`, `badge` «Desde 2006», botón «Conoce nuestra historia» → `/nosotros`; foto `IMAGENES.historiaInicio`.
4. **Especialidades** (`band--surface`): `SectionHeading` con el copy real "Ven y prueba los mejores platos marinos de nuestra carta…"; grilla de 4 `card-brand` desde `ESPECIALIDADES` (foto `ratio="card"`, nombre `h3.text-card-title`, descripción, precio `S/ n`, badge si tiene `etiqueta`); botón «Ver la carta completa» → `/carta`.
5. **Reserva en 3 pasos** (`band--alt`, ancla `id="horarios"`): los 3 pasos de `PASOS_RESERVA` + **widget de borrador** conectado a `useSite()`:
   - Campo fecha `type="date"` con `min={hoyISO()}` y `aria-describedby` al error; campo personas `type="number"` `min=1 max=20`; turno como `Chip`s desde `turnosDeLaFecha(borrador.fecha)` (si no hay fecha, muestra los dos turnos).
   - Cualquier cambio llama a `actualizarBorrador({...})`.
   - Errores (con `role="alert"` y `.field__error`): fecha vacía → «Elige la fecha de tu reserva»; fecha pasada → «No puedes reservar para una fecha que ya pasó»; turno no servido ese día → «Ese turno no se sirve ese día».
   - Si `personas > 12`: aviso `.field__hint` «Para grupos de más de 12 personas escríbenos por WhatsApp», con enlace a `CONTACTO.whatsappUrl`.
   - CTA «Reservar mesa» → `/login`; `disabled` mientras haya errores.
   - Si el borrador quedó guardado (`localStorage`), al montar se ven los valores y un `.status-strip__note` «Recuperamos tu última selección».
6. **Promociones vigentes** (`band--surface`): 2 primeras de `PROMOCIONES` en `card-brand`, botón «Ver todas las promociones» → `/promociones`.
7. **Reseñas** (`band--alt`): grilla de `RESENAS` con `Rating`, cita, autor y origen.
8. **Ubicación y horarios** (`band--surface`, ancla `id="ubicacion"`): `.split` con `map-frame` + `Photo ratio="wide"` de `IMAGENES.mapa` y un `.info-card` con dirección, teléfonos, correo, `HORARIOS_TEXTO` y estado del local con `Badge`, botón «Cómo llegar» (`https://maps.google.com/?q=Av.+San Borja+Norte+401,+Lima`).
9. **Banda CTA** (`band--ink`): «¿Te esperamos hoy?» + «Reserva en menos de un minuto.» + «Reservar mesa» (→ `/login`) y «Escríbenos por WhatsApp».

### `Carta.jsx`

1. **Encabezado** (`.page-head`): `.breadcrumb-brand` (Inicio / La Carta), `h1.text-page-title` «La Carta», copy real "Consulta nuestra gran variedad de platos que tenemos para ti.", botón «Descargar carta (PDF)» (`variante="secondary"`, `disabled` con `title` «Disponible próximamente» — no hay PDF todavía).
2. **Barra sticky** (`.toolbar`): buscador `label` visualmente oculto + `aria-label="Buscar un plato"`, `placeholder="Buscar un plato"`, botón limpiar cuando hay texto; chips de categoría (`CATEGORIAS_CARTA` + «Todas») con `contador` de platos.
3. **Filtros** (`FILTROS_CARTA`) como `Chip`, y `p role="status"` con «N platos» que se actualiza con los filtros.
4. **Cuerpo** (`.split` invertido con rail): lista `.dish-list` con `.dish-row` por plato — nombre `h3.text-card-title`, descripción, badges de `etiquetas`, precio, botón «Ver detalle» que abre un `Modal` (react-bootstrap) con foto, nombre, descripción, precio y etiquetas. Si `disponible === false`, badge «Agotado hoy» y `.is-unavailable`, sin botón de detalle.
   - Búsqueda: sin distinguir mayúsculas ni tildes, sobre nombre y descripción; se aplica junto con la categoría y el filtro. Sin resultados → `EmptyState` «No encontramos platos con esos filtros» + botón «Limpiar filtros».
   - Rail (`.rail`): especialidades de la casa (`.mini-dish` con 3 de `ESPECIALIDADES`), card «¿Alergias o restricciones?», card «Reserva tu mesa» con CTA → `/login`.
5. **Nota legal** (`.legal-note`): "Los precios incluyen IGV. Las fotos son referenciales. La disponibilidad de platos puede variar según la pesca del día."

### `Promociones.jsx`

1. **Encabezado**: `h1` «Promociones» + "Ofertas de temporada para compartir en mesa." + chips de `FILTROS_PROMOCIONES` (`Todas` activo por defecto). El filtro filtra la grilla y **no** la promo destacada.
2. **Promo destacada** (`.promo-featured`): la primera con `destacada`; foto, badge de vigencia, `h2.text-section`, horario, descripción, `.promo-conditions`, `.promo-code` con el código y dos acciones: «Copiar código» (usa `navigator.clipboard.writeText` con `try/catch`; fallback: `document.execCommand("copy")` sobre un input temporal) y «Reservar con esta promo» → `seleccionarPromocion(codigo, nombre)` + navegación a `/login`.
   - Al copiar: `ToastBrand` «Código copiado» + «Pega CEBICHE2X1 al reservar.» Tono `success`.
3. **Grilla** (`.promo-card`): el resto de `PROMOCIONES` (máximo 4), cada una con foto, badge de vigencia, nombre, horario, condiciones resumidas, precio destacado y botón «Reservar» → `seleccionarPromocion` + `/login`.
4. **Cómo usar una promo** (`band--alt`): 3 pasos numerados (Elige la promo · Reserva y menciona el código · Presenta el código en el local) + caption "No acumulable con otras promociones. Sujeto a disponibilidad y a la pesca del día."
5. **Banda WhatsApp** (`band--ink`): "¿Consultas por un grupo grande?" + botón «Escríbenos por WhatsApp».

### `Nosotros.jsx`

1. **Hero interno** (`.page-hero`): foto `IMAGENES.nosotrosHero`, breadcrumb (Inicio / Nosotros), `h1.text-hero` «Nosotros», subtítulo `MARCA.slogan`.
2. **Historia** (`.split`): los tres párrafos de `HISTORIA`, badge «Desde 2006», foto `IMAGENES.historiaNosotros`.
3. **Línea de tiempo** (`band--alt`): `HITOS` en `.timeline` con `.timeline__year`.
4. **Diferenciales** (`band--surface`): `DIFERENCIALES` en `.value-card` con `Icon` en `.value-card__icon`.
5. **Equipo** (`band--alt`): `EQUIPO` en `.team-card` con `Photo redonda ratio="square"` (96 px), nombre, rol y frase.
6. **Banda CTA** (`band--ink`): «Ven a probarlo» + «Reservar mesa» → `/login`.

### `Contacto.jsx`

1. **Encabezado**: `h1` «Contacto» + "Escríbenos, llámanos o pasa por San Borja." + breadcrumb.
2. **Cuerpo** (`.contact-grid`): formulario en `.form-card` y datos en columna.
   - Campos: `nombre` («Nombre completo», obligatorio, mínimo 3), `telefono` (obligatorio, 6–15 dígitos, se aceptan espacios/guiones/`+`), `correo` (obligatorio, formato de correo), `motivo` (`select` con `MOTIVOS_CONTACTO`, obligatorio; valor inicial desde `?motivo=` de la URL si coincide), `mensaje` (textarea, obligatorio, mínimo 10 caracteres), checkbox de `TERMINOS_TEXTO` obligatorio. Cada campo con `.field__label` + `aria-describedby` y `.field__error` con `role="alert"` cuando falla.
   - **Validación en vivo**: el error de un campo aparece al salir del campo (`onBlur`) o al intentar enviar; una vez que el campo tiene error, se revalida en cada cambio. Al enviar con errores, el foco va al primer campo inválido y el formulario **no** se envía.
   - Envío válido: `agregarMensaje({ id: crypto.randomUUID?.() ?? String(Date.now()), nombre, motivo, creadoEn: new Date().toISOString(), resumen })`, `ToastBrand` «Mensaje enviado» + «Te respondemos en menos de 24 horas hábiles.», se reemplaza el formulario por `.success-panel` con «Enviar otro mensaje» que lo reinicia.
   - Debajo del formulario, si hay `mensajes`, card «Tus mensajes en este navegador» (`.history-list`) con los últimos 3 (`nombre`, `motivo`, fecha) y botón «Borrar historial» que llama a `limpiarMensajes`.
3. **Datos de contacto**: dirección con botón «Cómo llegar», teléfonos, correo, WhatsApp; card de `HORARIOS_TEXTO` con `Badge` del estado actual; card «Reservas para grupos» (6 a 20 personas) con CTA a WhatsApp.
4. **Mapa**: `.map-frame` con `Photo ratio="wide"` de `IMAGENES.mapa` y caption con la dirección.
5. **Libro de reclamaciones** (`band--alt`): `Icon name="book"`, título, "Conforme al Código de Protección y Defensa del Consumidor (Ley 29571)." y botón «Abrir libro de reclamaciones» → `CONTACTO.libroReclamaciones`.

## G. Accesibilidad (obligatoria en las cinco vistas)

- Un solo `h1` por página y jerarquía de encabezados sin saltos.
- Todo control con nombre accesible: `label` asociado o `aria-label`. Los `placeholder` no cuentan como etiqueta.
- Targets ≥ 44 px: usar `Button`, `Chip` y los `field__control` (50 px).
- Ningún estado depende solo del color: siempre hay texto o ícono («Agotado hoy», «Abierto ahora», mensaje de error escrito).
- Cambios dinámicos anunciados: contador de resultados y toasts con `role="status"` / `aria-live`.
- Foco visible: nunca `outline: none`; no se define foco propio, ya viene del tema.
- `prefers-reduced-motion`: el autoplay y las transiciones se desactivan. Se consulta con `window.matchMedia("(prefers-reduced-motion: reduce)")` dentro de un `useEffect`.

## H. Prohibiciones

- Crear o modificar CSS, tokens, componentes, contenido o rutas.
- Instalar dependencias.
- Inventar rutas de imagen fuera de `IMAGENES`.
- Usar `dangerouslySetInnerHTML`.
- Dejar `console.log`.
- Repetir datos de `src/content/sitio.js` dentro de la vista.
