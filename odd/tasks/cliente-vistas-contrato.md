# Contrato de vistas · autenticación y reservas del cliente

Hoja de ejecución de `cliente-autenticacion-y-reservas.md`. **No hay decisiones abiertas**: cada vista se construye con este contrato. Lo que no esté acá se consulta antes de inventarlo, no se edita fuera de los archivos asignados.

## A. Reglas generales

1. **Archivos asignados y nada más.** No se edita `App.jsx`, `cliente.css`, `content/*`, `lib/*`, `store/*`, `layout/*`, `components/ui/*` ni `test/*`. Si falta una clase, un dato o una acción del store, se usa lo más cercano y se reporta al terminar.
2. **Sin CSS nuevo y sin hex.** Se usan las clases de `src/styles/cliente.css` y `src/styles/public.css`. `style` inline solo para anchos puntuales, nunca para color, sombra ni radio.
3. **Sin dependencias nuevas.** Bootstrap 5, react-bootstrap, react-router-dom y `@/components/ui` ya están.
4. **Componentes de UI**: `Button` (`variante`: primary | secondary | ghost | onDark | whatsapp; `tamano`: sm | lg; `icono`, `iconoDerecha`, `as`, `to`, `onClick`, `type`, `disabled`), `Badge` (`tono`: neutral | accent | accent-soft | success | danger | info), `Chip` (`activo`, `onClick`, `aria-pressed` propio), `Photo` (`src`, `alt`, `ratio`, `label`), `EmptyState` (`icono`, `titulo`, `mensaje`, `accion`), `Icon` (`calendar, clock, users, mesa, check, chevron-left, chevron-right, chevron-down, plus, minus, search, x, phone, map-pin, star, user, alert, info, grid, chat, whatsapp, mail, book, arrow-right`), `ToastBrand` (`mostrar`, `titulo`, `mensaje`, `tono`, `onClose`, `accion`), `SectionHeading`.
5. **Copy**: sale de `@/content/cliente` (`AUTH_LOGIN`, `AUTH_REGISTRO`, `CAMPOS_AUTH`, `CUENTA_DEMO`, `DISPONIBILIDAD`, `ALTA_DEMANDA`, `PREORDEN`, `DATOS_RESERVA`, `CONFIRMACION`, `MIS_RESERVAS`, `CUENTA`) y de `@/content/sitio` (`CONTACTO`, `CATEGORIAS_CARTA`). Español peruano neutro: «Elige», «Confirma», «Reserva». Nunca voseo, nunca «vos».
6. **Exportación nombrada** igual al archivo: `export const Login = () => …`.
7. **Accesibilidad obligatoria**: un solo `h1` por vista; todo control con nombre accesible (`<label htmlFor>` o `aria-label`); errores con `role="alert"` y `aria-describedby`; targets de 44 px (los `Button`, `Chip`, `slot`, `mesa-card` y `field__control` ya lo cumplen); ningún estado comunicado solo por color (siempre texto o ícono); cambios dinámicos con `role="status"`.
8. **Hooks**: `useState` para lo local, `useEffect` para recalcular disponibilidad al cambiar fecha/personas, precargar datos y limpiar temporizadores. `useMemo` para listas derivadas. Nada de `console.log`.
9. **Tests**: con `@testing-library/react` y el helper `renderCliente` de `@/test/renderCliente` (`cuenta`, `reservas` para arrancar con estado). Cada test afirma el efecto observable de la regla que cubre (texto visible, `disabled`, fila creada en `localStorage` con `estadoReservasGuardado()`, foco, mensaje de error). Se ejecuta `npx vitest run <archivos>` y `npx eslint <archivos>` antes de terminar.

## B. Estado disponible

### `useCuenta()` — `@/store/cuentaContexto`

```js
const {
  cuentas,          // [{ correo, nombre, clave: huella, rol, creadoEn }]
  sesion,           // { correo, nombre, rol } | null
  estaLogueado,     // boolean
  registrar,        // ({ nombre, correo, clave }) => void  (crea y deja sesión iniciada)
  entrar,           // (correo) => void                    (sesión para una cuenta existente)
  entrarConDemo,    // () => void                          (cuenta demo de S7)
  salir,            // () => void
} = useCuenta();
```

### `useReservas()` — `@/store/reservasContexto`

```js
const {
  reservas,            // [{ folio, correo, nombre, telefono, notas, platos, subtotal,
                       //    fecha, hora, personas, mesaId, mesaNumero, zona, estado, creadaEn }]
  borrador,            // { fecha, hora, personas, mesaId }
  preorden,            // [{ id, nombre, precio, cantidad }]
  actualizarBorrador,  // (cambios) => void
  limpiarBorrador,     // () => void   (borra borrador y preorden)
  crearReserva,        // (reserva) => void
  cancelarReserva,     // (folio) => void
  quitarReserva,       // (folio) => void
  sembrarReservas,     // ({ correo, nombre, telefono }) => void
  agregarPlato,        // ({ id, nombre, precio }) => void
  quitarPlato,         // (id) => void
  limpiarPreorden,     // () => void
} = useReservas();
```

### Reglas puras — `@/lib/cuenta` y `@/lib/reservas`

`@/lib/cuenta`: `validarNombre`, `validarCorreo`, `validarClave`, `validarTelefono` (devuelven mensaje o `null`), `validarAcceso(cuentas, correo, clave)` → `{ cuenta }` | `{ error, campo }`, `buscarCuenta`, `iniciales`, `primerNombre`, `MINIMO_CLAVE`.

`@/lib/reservas`: `TURNOS_RESERVA`, `MESAS`, `TOTAL_MESAS`, `TOTAL_ASIENTOS`, `estadoSlot({fechaISO,hora,personas,reservas})` → `"ocupado" | "alta-demanda" | "disponible"`, `mesasLibres({fechaISO,hora,personas,reservas})`, `slotsDisponibles({fechaISO,personas,reservas})`, `resumenDeSlot(...)`, `hayConflicto`, `construirReserva({ correo, nombre, telefono, notas, platos, borrador, reservas, estado, ahora })`, `siguienteFolio`, `estadoReserva(reserva)` → `{ etiqueta, tono }`, `reservaEsPasada`, `puedeCancelar`, `ordenarReservas`, `reservasProximas(reservas, correo)`, `reservasPasadas(reservas, correo)`, `totalPreorden(platos)` → `{ porciones, subtotal }`, `fechaLargaConAnio`, `fechaLarga`, `fechaConDia` ("24/10/2024 (jueves)"), `diaSemana`, `diaCorto` ("JUE"), `diaNumero`, `mesCorto` ("OCT"), `mesConAnio`, `horaConTurno` ("20:00 · turno cena"), `descripcionMesa` ("Mesa 4 · Salón · 4 personas"), `soles(97)` → "S/ 97", `DURACION_MINUTOS`, `TOLERANCIA_MINUTOS`, `estadosDelDia`.

`@/lib/horario`: `hoyISO()`, `sumarDias(fecha, dias)`, `esFechaValida(iso)`, `fechaCorta(iso)`, `fechaLarga(iso)`.

### Layouts y cabeceras

- `AuthLayout` — `@/layout/AuthLayout`: `<AuthLayout titulo="Ingresar" pie="…pie legal…">{tarjeta}</AuthLayout>`. Ya trae el split de marca, el header de mobile y el `auth__card`.
- `AppHeader` — `@/components/cliente/Cabeceras`: `<AppHeader titulo="Disponibilidad" accion={<Link className="app-header__action" …/>} />`. Solo se ve en mobile.
- `ClienteLayout` ya envuelve las vistas protegidas: **no se renderiza de nuevo**.

## C. Especificación por vista

### `Login.jsx` — `/login`

1. `<AuthLayout titulo="Ingresar" pie={AUTH_LOGIN.pieLegal}>` con `<h1 className="auth__title">{AUTH_LOGIN.titulo}</h1>` y `.auth__subtitle` (`bajada`).
2. Campos: correo (`CAMPOS_AUTH.correoMobile` en mobile / `correo` en escritorio: se usa `correo.label` "Correo electrónico" y ayuda "Te enviamos la confirmación a este correo") y contraseña. `type="email"` y `type="password"` con `autoComplete` correcto. Marca `.field`, `.field__label`, `.field__control`, `.field__hint`, `.field__error` con `role="alert"` e `id` enlazado por `aria-describedby`.
3. Enlace `.auth__link` «¿Olvidaste tu contraseña?» que abre un `ToastBrand` tono `info`: «Te escribimos desde reservas@elhuarike.com…» usando `CONTACTO.correo` (sin backend no hay recuperación real).
4. Botón primario `Ingresar` (`.btn-block-brand`). Al enviar: valida con `validarCorreo` y `validarClave`; si hay error se muestra y el foco va al primer campo inválido; si no, `validarAcceso(cuentas, correo, clave)`; con `{ error }` se muestra bajo el campo indicado; con `{ cuenta }` se llama `entrar(cuenta.correo)` y se navega a `location.state?.desde ?? "/reservar"` con `replace: true`.
5. Separador `.auth__separador` con «o» y botón secundario `AUTH_LOGIN.google` (`Continuar con Google`): llama `entrarConDemo()` y navega igual. Antes muestra un `.field__hint` o caption: «Entra con la cuenta de demostración; no se abre ninguna ventana de Google.» (S7).
6. Pie de tarjeta `.auth__cuenta`: `AUTH_LOGIN.preguntaCuenta` + `<Link to="/registro">Crear cuenta</Link>`.
7. `useEffect` al montar: si ya hay sesión, redirige a `desde ?? "/reservar"` (no se muestra el formulario de nuevo).

### `Registro.jsx` — `/registro`

1. `<AuthLayout titulo="Crear cuenta" pie={AUTH_REGISTRO.pieLegal}>`, `h1` «Crea tu cuenta» y `.auth__subtitle` con `bajada`.
2. Campos en este orden: nombre completo, correo electrónico, contraseña (`CAMPOS_AUTH.nombre|correo|clave`, con sus ayudas). Validación en vivo: el error aparece al salir del campo (`onBlur`) o al enviar; una vez con error se revalida en cada cambio.
3. Al enviar con datos válidos: si `buscarCuenta(cuentas, correo)` existe, error bajo el correo «Ya existe una cuenta con ese correo. Ingresa con tu contraseña.»; si no, `registrar({ nombre, correo, clave })`, `sembrarReservas({ correo, nombre, telefono: "987654321" })` (S8: dos próximas y una pasada de ejemplo) y navega a `location.state?.desde ?? "/reservar"`.
4. Botón primario `Crear cuenta`, separador «o», botón secundario `Continuar con Google` con la misma aclaración de cuenta demo de `Login`, y `.auth__cuenta` con `AUTH_REGISTRO.preguntaCuenta` + `<Link to="/login">Ingresar</Link>`.

### `Disponibilidad.jsx` — `/reservar`

1. `AppHeader` con título «Disponibilidad» y acción de ayuda (`Link` a `/contacto`, icono `map-pin`). Después `.app-page` con `.app-page__head`: `h1.app-page__title` = `DISPONIBILIDAD.titulo` y `.app-page__lead` = `bajada`.
2. `.booking-bar` (id `filtros`):
   - Chips de `DISPONIBILIDAD.filtros` (`Chip`, `activo` cuando el filtro es el elegido). Elegir un filtro arma la ventana de fechas: hoy hasta hoy + `dias` (0, 1 y 6).
   - Selector de fecha: `.date-field` con `Icon name="calendar"`, `<label className="visually-hidden" htmlFor="fecha-reserva">` y `<select id="fecha-reserva">` con una opción por día de la ventana (`value` ISO, texto `24/10/2024 · jueves`, usando `fechaConDia` sin paréntesis o `fechaCorta` + `diaSemana`).
   - Personas: `DISPONIBILIDAD.etiquetaPersonas`, `<select className="select-brand" id="personas-reserva">` con 1..6 (6 es `MAXIMO_PERSONAS`) y los chips rápidos `DISPONIBILIDAD.personasRapidas` (2, 4, 6) con `aria-pressed`. Grupo marcado con `booking-bar__group`.
3. `.booking-layout` con `.booking-layout__main` y el `.summary-card` como hermano derecho.
   - `.slots`: `.slots__head` con `slots__title` = «{fechaLarga(fecha)} · turno {turno}» — se muestran los dos turnos, así que el título es la fecha y `slots__meta` = `resumenDeSlot` de la hora elegida o «Elige una hora». Una `.slots__row` por turno: `.slots__turno` con el nombre del turno y un `button.slot` por hora. Estados: `is-selected` la elegida, `is-busy` + `disabled` cuando `estadoSlot` es `"ocupado"` (texto `hora` + `.slot__estado` «· ocupado»), `is-peak` cuando es `"alta-demanda"` (texto «· alta demanda», sigue siendo clickeable).
   - `.mesas`: `.mesas__head` con `mesas__title` = `DISPONIBILIDAD.mesasTitulo(personas)` y `mesas__meta` = «{fechaLarga} · {hora}» o «Elige una hora». `.mesa-grid` con un `button.mesa-card` por mesa de `mesasLibres({fechaISO: fecha, hora, personas, reservas})`: icono `mesa`, `mesa-card__nombre` «Mesa N», `mesa-card__meta` «{zona} · {capacidad} personas», `mesa-card__accion` = «Elegir esta mesa» / «Mesa elegida»; `aria-pressed` y `is-selected` para la elegida. Si no hay hora elegida se muestra un `EmptyState` con «Elige una hora para ver las mesas».
   - `.summary-card`: `summary-card__title` «Tu reserva», `.summary-card__rows` con `.summary-row` (Fecha con `fechaConDia`, Hora, Personas, Mesa con `Mesa N · Zona` o «Sin elegir»), `.summary-card__ok` con `Icon name="check"` y `DISPONIBILIDAD.sinConflictos` solo cuando hay mesa elegida, `.summary-card__actions` con `Button` primario `Continuar` (deshabilitado sin hora y mesa) y un enlace `Cambiar fecha` (`href="#filtros"`), `.summary-card__note` con `notaResumen`.
4. **Efectos obligatorios** (`useEffect`): al montar, si `borrador.fecha` es nula o inválida se usa `hoyISO()`; si `borrador.hora` no está en el día, queda `null`; si la hora o la mesa elegidas dejaron de estar disponibles para las personas actuales, se limpian (`actualizarBorrador({ mesaId: null })` / `{ hora: null, mesaId: null }`). Cualquier cambio de fecha/personas recalcula por render, no por estado duplicado.
5. `Continuar` → `actualizarBorrador` ya está aplicado; navega a `/reservar/platos`.
6. **Estado de alta demanda**: cuando hay hora elegida y `mesasLibres` está vacío, el cuerpo muestra (en lugar de `.mesas`): `.alert-brand` con icono `alert`, `ALTA_DEMANDA.avisoTitulo(hora)` y `avisoTexto(personas, hora)`; `.alt-grid` con dos `.alt-card`: otra hora (chips con hasta dos horas de `slotsDisponibles` distintas de la elegida; «Ver horarios de X» llama `actualizarBorrador({ hora })`) y lista de espera (`ALTA_DEMANDA.espera*`, `.alt-card__ok`); `.alt-actions` con `Button` primario `esperaBoton` y `Button` secundario `whatsapp` (`as="a"`, `href={CONTACTO.whatsappUrl}`, `target="_blank"`, `rel="noreferrer"`); `.alt-pie` = `ALTA_DEMANDA.pie(CONTACTO.celular)`. El botón de espera arma `construirReserva({ correo: sesion.correo, nombre: sesion.nombre, telefono: CONTACTO.celular, borrador: { ...borrador, mesaId: null }, reservas, estado: "lista-espera" })`, llama `crearReserva` y navega a `/reservar/confirmacion/{folio}`.
7. El resumen del borde derecho se mantiene visible en el estado de alta demanda con `DISPONIBILIDAD.sinConflictos` reemplazado por un `.summary-card__note` «Estás en lista de espera» y el primario pasa a ser el botón de espera (misma acción del punto 6).

### `Preorden.jsx` — `/reservar/platos`

1. `AppHeader` con `PREORDEN.titulo` y acción «volver» (`Link` a `/reservar`, icono `chevron-left`, `aria-label="Volver a disponibilidad"`).
2. Guarda: si falta `borrador.fecha`, `borrador.hora` o `borrador.mesaId`, `<Navigate to="/reservar" replace />` (la preorden no existe sin mesa).
3. `.app-page`: `.app-page__head` con `h1` = `PREORDEN.titulo` y `.app-page__lead` = `PREORDEN.bajada({ mesaNumero: borrador.mesaId → número de `MESAS`, personas, hora, fechaLarga: fechaLarga(borrador.fecha) })`.
4. Barra de búsqueda y categorías (`.toolbar` no: usar `.booking-bar` con un `.search-field` dentro de `.shell`… no aplica: se usa `.booking-bar` con un `.field` de búsqueda y `.chip-row` de categorías). Buscador con label oculto, `placeholder={PREORDEN.buscar}` y normalización sin tildes ni mayúsculas sobre nombre y descripción (copiar el criterio de `views/public/Carta.jsx`). Chips: «Todas» + `CATEGORIAS_CARTA`.
5. `.booking-layout` con `.dish-grid` (solo platos `disponible !== false` de las categorías filtradas) y `.cart-card` a la derecha.
   - `.dish-card`: `Photo ratio="card" src={plato.foto} alt={plato.nombre}`, `.dish-card__body` con `dish-card__name`, `dish-card__desc` y `.dish-card__footer` con el precio (`soles`) y un `Button` `tamano="sm"` «Agregar» (o el `.qty-control` con `−`/cantidad/`+` si ya está en la preorden, con `aria-label` «Quitar uno de {nombre}» y «Agregar otro {nombre}»).
   - `.cart-card`: `cart-card__title` = `PREORDEN.carritoTitulo`, `cart-card__meta` = `PREORDEN.resumenPlatos(platos, porciones)` o `carritoVacio`; `.cart-list` con `.cart-row` por plato (`cart-row__name`, `.qty-control`, `cart-row__price`); `.cart-total` con `PREORDEN.subtotal` y `.cart-total__value` = `soles(subtotal)`; `summary-card__note` con `PREORDEN.nota`; `Button` primario `continuar` → `/reservar/datos`; `Button` secundario `sinPreorden` → `limpiarPreorden()` y `/reservar/datos`; enlace `volver`.
6. Sin resultados: `EmptyState` con `PREORDEN.vacioTitulo`, `vacioMensaje` y `Button` «Limpiar filtros» que reinicia búsqueda y categoría.
7. `role="status"` con la cuenta de platos visibles («N platos») para que el cambio se anuncie.

### `ReservaDatos.jsx` — `/reservar/datos`

1. Guarda: sin `borrador.fecha`, `hora` o `mesaId` → `<Navigate to="/reservar" replace />`.
2. `.app-page`: migaja (`nav.breadcrumb-brand` con `DATOS_RESERVA.migaja`), `h1.app-page__title` = `titulo`, `.app-page__lead` = `bajada`.
3. `.booking-layout`: `.form-card-brand` con `form-card-brand__eyebrow` = `seccionDatos` y los campos de `DATOS_RESERVA.campos`: nombre (precargado con `sesion.nombre`), teléfono (`inputMode="tel"`, placeholder), correo (precargado con `sesion.correo`), checkbox `check-brand` con `DATOS_RESERVA.terminos`, `form-card-brand__eyebrow` = `seccionExtra` con el textarea de notas y `form-card-brand__nota` = `notaCampos`.
4. Validación: nombre con `validarNombre`, teléfono con `validarTelefono`, correo con `validarCorreo`, términos obligatorios («Acepta la política de reservas para confirmar»). Errores al salir del campo o al enviar; con errores el foco va al primer control inválido y no se crea nada.
5. Envío válido: `construirReserva({ correo, nombre, telefono, notas, platos: preorden, borrador, reservas })`, `crearReserva(...)`, `limpiarPreorden()` y navega a `/reservar/confirmacion/{folio}` con `replace`. No se limpia el borrador: la confirmación y «Hacer otra reserva» lo necesitan; `Disponibilidad` lo reinicia cuando corresponde.
6. `.summary-card` con `DATOS_RESERVA.resumenTitulo`, filas Fecha (`fechaLarga`), Hora (`horaConTurno`), Personas, Mesa (`descripcionMesa` con los datos del borrador), Duración (`duracionTexto`), `.summary-card__ok` «Sin conflictos», `Button` primario `confirmar` (envía el formulario) y `Button` secundario `volver` → `/reservar`; `summary-card__note` = `pieWhatsapp(CONTACTO.celular).replace(...)` o `DATOS_RESERVA.pieWhatsapp("+51 985 117488")`; si hay preorden, enlace `modificar` → `/reservar/platos`.
7. Mobile: `.action-bar` con el `Button` primario `confirmar` (mismo submit, `form="form-datos"`) y `.action-bar__note` = `DATOS_RESERVA.pieWhatsapp(...)`. El `<form>` lleva `id="form-datos"`.

### `Confirmacion.jsx` — `/reservar/confirmacion/:folio`

1. `AppHeader` titulo «Reserva confirmada».
2. `useParams()` para el folio; se busca en `reservas`. Si no existe: `.app-page--center` con `EmptyState` (`icono="alert"`, `CONFIRMACION.sinReserva.*`) y `Button` a `/reservar`.
3. `.app-page.app-page--center` con `.success-hero` (`success-hero__icon` + `Icon name="check" size={34}`, `h1.app-page__title` = `CONFIRMACION.titulo`, `.success-hero__lead` = `bajada(CONTACTO.celular)` o `bajadaEspera` si `estado === "lista-espera"`).
4. `.confirm-card`: `.confirm-card__head` con `confirm-card__folio` = `CONFIRMACION.folio(folio)` y `Badge` con `estadoReserva(reserva)`; `.confirm-card__rows` con `.summary-row` para Fecha (`fechaLargaConAnio`), Hora (`horaConTurno`), Mesa (`descripcionMesa` o «Lista de espera · sin mesa asignada»), Personas, y Estado; `.confirm-card__actions` con `Button` primario «Agregar al calendario» (`Icon name="calendar"`) y `Button` secundario «Ver mis reservas» → `/mis-reservas`.
   - «Agregar al calendario» descarga un `.ics` con `Blob` + `URL.createObjectURL` (evento de `DURACION_MINUTOS`, título «El Huarike · {horaConTurno}», ubicación `CONTACTO.direccion`), revoca la URL después y anuncia con `ToastBrand` «Calendario descargado». Si `URL.createObjectURL` no existe, el botón se deshabilita con `title` explicativo.
5. Enlace `.auth__link` «Hacer otra reserva» → `/reservar` (que limpia la selección de mesa anterior).
6. `ToastBrand` de éxito con `titulo` = `toastTitulo(mesaNumero, hora)` (o `toastTituloEspera`), `mensaje` = `toastMensaje(folio)` y `accion` = un `Button` `variante="ghost"` con `CONFIRMACION.deshacer` que llama `quitarReserva(folio)` y navega a `/reservar` («deshacer» no cancela: borra la reserva recién creada). El aviso con acción no se cierra solo; el usuario puede cerrarlo con la X.
7. `useEffect` para apagar el aviso cuando cambia el folio (navegación entre confirmaciones).

### `MisReservas.jsx` — `/mis-reservas`

1. `AppHeader` «Mis reservas» + acción ayuda a `/contacto`.
2. `.app-page`: `h1.app-page__title` = `MIS_RESERVAS.titulo`, `.app-page__lead` = `bajada(cantidad de próximas)`. `role="status"` con esa misma bajada para anunciar cambios al cancelar.
3. Próximas (`reservasProximas(reservas, sesion.correo)`): `.resa-list` con `.resa-card` por reserva:
   - `.resa-card__date` (`resa-card__dia` = `diaCorto`, `resa-card__numero` = `diaNumero`, `resa-card__mes` = `mesCorto`), `.resa-card__sep`, `.resa-card__body` (`resa-card__title` = `horaConTurno` con el turno capitalizado, `resa-card__meta` = `descripcionMesa`, `resa-card__folio` = `folio(folio)`).
   - `.resa-card__side` con el `Badge` del estado y `.resa-card__actions`: `Button` secundario `verDetalle` y un `button` fantasma `cancelar` (texto enlace, 44 px) habilitado solo si `puedeCancelar(reserva)`; si no, `resa-card__nota` = `MIS_RESERVAS.noCancelable`.
   - Cancelar: `window.confirm(MIS_RESERVAS.confirmarCancelacion(folio))`; si acepta, `cancelarReserva(folio)` y `ToastBrand` tono `info` con `cancelada(folio)` / `canceladaMensaje`.
   - «Ver detalle» abre un `Modal` de react-bootstrap con `MIS_RESERVAS.detalleTitulo`, las filas de fecha, hora, mesa, personas, folio y, si hay `platos`, el resumen de la preorden (`soles(subtotal)`), y un botón `detalleCerrar`.
4. Pasadas (`reservasPasadas(reservas, sesion.correo)`): `.resa-section` con `.resa-section__head` (`resa-section__title` = `pasadas`, `resa-section__meta` = `rangoPasadas`) y filas `.resa-pasada` (fecha + turno + hora, mesa con clase `resa-pasada__mesa`, `Badge neutral` «Finalizada», y un `button.resa-pasada__accion` «Ver detalle» que abre el mismo modal). Si no hay pasadas: `resa-section__meta` con `sinPasadas`.
5. Sin próximas ni pasadas: `EmptyState` con `vacioTitulo`, `vacioMensaje` y `Button` a `/reservar` con `vacioAccion`.

### `Cuenta.jsx` — `/cuenta`

1. `AppHeader` «Tu cuenta».
2. `.app-page.app-page--center` con `h1.app-page__title` = `CUENTA.titulo`, `.app-page__lead` = `bajada` y `.account-card`: `.account-card__head` con `.account-card__avatar` (`iniciales(sesion.nombre)`), nombre (`text-card-title`) y correo (`text-body text-muted-ink`); `hr.divider`; filas con la cantidad de cuentas en este navegador y de reservas de la sesión; `Button` primario `cerrarSesion` que llama `salir()` y navega a `/login`; `form-card-brand__nota` = `editarPerfil`; `hr.divider`; `.stack` con `CUENTA.ayuda`, `WhatsApp` (`Button` `variante="whatsapp"`, `as="a"`, `href={CONTACTO.whatsappUrl}`) y el teléfono con `tel:`.
