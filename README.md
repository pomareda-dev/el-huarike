# El Huarike

Sistema web de reservas de mesas para el restaurante El Huarike. Incluye tres áreas en una sola SPA: **sitio público** (presentación del restaurante y carta), **área de cliente** (reserva de mesas en 3 pasos, gestión de reservas) y **panel administrativo** (operación completa del restaurante).

Es una single-page application construida con **Vite + React 19 + React Router 7 + Bootstrap 5**, que consume un API JSON de **Laravel + Sanctum** (tokens Bearer).

- API de producción: `https://huarike-api.pomareda.dev/api/v1`
- Documentación técnica del frontend y los planes de integración: [`docs/`](./docs/)

---

## Características

### Sitio público

- **Inicio**: hero con carrusel, estado del local en vivo («abierto ahora»), historia, especialidades, widget de reserva, promociones, reseñas y ubicación.
- **Carta**: búsqueda por nombre, categorías, filtros dietéticos y modal de detalle por plato.
- **Promociones**: promo destacada con código copiable y grilla filtrable.
- **Nosotros** e historia del restaurante, **Contacto** con validación en vivo del formulario, horarios y mapa.

### Área de cliente

- **Login y registro reales contra el API** (`POST auth/login`, `POST auth/register`): la sesión se abre con el token Bearer devuelto y se hidrata al arrancar la app con `GET auth/me` (un 401 descarta el token). El rol devuelto decide el destino: `admin` → `/panel`, `cliente` → `/reservar`.
- **Reserva en 3 pasos**: disponibilidad por fecha y número de personas con turnos y mesas consultados al API → preorden opcional de platos → confirmación con folio `HRK-####` y descarga `.ics`.
- **Mis reservas**: próximas y pasadas con detalle en modal y cancelación sin costo hasta 2 horas antes del turno.
- **Lista de espera**: una franja llena ofrece otra hora o entrar a lista de espera.

### Panel administrativo

Operación **100 % sobre el API real** (`/api/v1/panel/**`): las reglas de negocio las valida el servidor y la UI pinta su respuesta o su error (`422` por campo, `409` con `motivo`, `403/404`, `429`).

- **Reservas**: lista del día con filtros, alta telefónica con validación en vivo, edición con historial de cambios, confirmación, no-show y cancelación. Refresco automático por polling cada 30 s (en pausa si la pestaña está oculta).
- **Calendario**: vista mes/semana con ocupación por turno y franjas del día.
- **Mesas**: zonas, capacidad, activar/desactivar y alta de mesas.
- **Carta**: platos por categoría con búsqueda, disponibilidad, duplicado y foto (`multipart/form-data`, jpg/png/webp hasta 4 MB); categorías con orden y activación.
- **Reportes**: KPIs del día y series de 7/30/90 días desde el server; exportaciones CSV con el token de sesión.
- **Usuarios, promociones y horarios**: gestión completa con roles, throttle y guardas del servidor (p. ej. no se puede desactivar la propia cuenta ni quedarse sin administradores activos).

---

## Stack

| Capa | Tecnología |
| --- | --- |
| Build / dev server | Vite 8 |
| UI | React 19, Bootstrap 5 + react-bootstrap |
| Enrutado | React Router 7 |
| API | fetch con capa propia (`src/services/api.js`), Laravel + Sanctum (API externa) |
| Tests | Vitest + React Testing Library + MSW |
| Lint | ESLint 10 |

## Requisitos

- Node.js **20 o superior** (probado con Node 22).
- npm 10 o superior.

## Puesta en marcha

```bash
npm install                 # instala dependencias
node scripts/crear-env.mjs  # crea .env.development con VITE_API_URL (no sobrescribe)
npm run dev                 # servidor de desarrollo en http://localhost:5173
npm run build               # build de producción en dist/
npm run preview             # sirve el build
npm test                    # suite de Vitest + React Testing Library
npm run lint                # ESLint sobre todo el repositorio
```

### Variables de entorno

La variable **`VITE_API_URL`** define la base URL del API de El Huarike (sin barra final), p. ej. `https://huarike-api.pomareda.dev/api/v1` para el deploy de pruebas o `http://localhost:8000/api/v1` para un backend local. El script `scripts/crear-env.mjs` copia la plantilla `env.example`; editá el `.env.development` generado para apuntar a otro entorno (los `.env*.local` siguen ignorados por git).

### Cuentas de demostración

| Rol | Correo | Clave |
| --- | --- | --- |
| Administrador | `ana.quispe@elhuarike.pe` | `panel2026` |
| Cliente | `demo@elhuarike.com` | `reservas2024` |

La cuenta de administrador es la del seeder del backend; si el deploy está vacío, las vistas del panel se ven correctas vacías y podés crear datos reales desde el propio panel.

---

## Áreas y rutas

### Sitio público

| Ruta | Vista | Descripción |
| --- | --- | --- |
| `/` | `views/public/Inicio.jsx` | Hero, estado del local, historia, especialidades, widget de reserva, promociones, reseñas y ubicación |
| `/carta` | `views/public/Carta.jsx` | Buscador, categorías, filtros dietéticos y modal de detalle |
| `/promociones` | `views/public/Promociones.jsx` | Promo destacada con código copiable y grilla filtrable |
| `/nosotros` | `views/public/Nosotros.jsx` | Historia, línea de tiempo, diferenciales y equipo |
| `/contacto` | `views/public/Contacto.jsx` | Formulario con validación en vivo, horarios, mapa y libro de reclamaciones |

Cualquier otra ruta cae en `views/public/NotFound.jsx`.

### Área de cliente

| Ruta | Vista | Descripción |
| --- | --- | --- |
| `/login` | `views/cliente/Login.jsx` | Login único contra la API; el rol decide el destino |
| `/registro` | `views/cliente/Registro.jsx` | Crear cuenta de cliente y abrir su sesión |
| `/reservar` | `views/cliente/Disponibilidad.jsx` | Filtros de fecha y personas, turnos y mesas disponibles del API |
| `/reservar/platos` | `views/cliente/Preorden.jsx` | Preorden opcional de platos con carrito y subtotal |
| `/reservar/datos` | `views/cliente/ReservaDatos.jsx` | Datos del cliente con validación en vivo y confirmación |
| `/reservar/confirmacion/:folio` | `views/cliente/Confirmacion.jsx` | Folio, detalle, descarga `.ics` y «deshacer» del alta |
| `/mis-reservas` | `views/cliente/MisReservas.jsx` | Próximas y pasadas, detalle en modal y cancelación |
| `/cuenta` | `views/cliente/Cuenta.jsx` | Datos de la sesión, reservas próximas y cierre de sesión |

Flujo completo: `/reservar` (fecha, turno y mesa) → `/reservar/platos` (opcional) → `/reservar/datos` (datos y confirmación) → `/reservar/confirmacion/:folio` → `/mis-reservas`.

### Panel administrativo

Las rutas `/panel/*` están protegidas: sin sesión o con cuenta de cliente se vuelve al login / `/reservar`.

| Ruta | Vista | Contenido |
| --- | --- | --- |
| `/panel` | redirección | Lleva a `/panel/reservas` |
| `/panel/reservas` | `views/panel/Reservas.jsx` | Lista del día con buscador, turno, estado y paginación |
| `/panel/reservas/nueva` | `views/panel/ReservaNueva.jsx` | Alta telefónica con mesas compatibles y resumen |
| `/panel/reservas/:folio` | `views/panel/ReservaDetalle.jsx` | Detalle, contacto (WhatsApp/llamada), historial y acciones |
| `/panel/reservas/:folio/editar` | `views/panel/ReservaNueva.jsx` | Edición de la reserva con historial de cambios |
| `/panel/calendario` | `views/panel/Calendario.jsx` | Mes/semana, ocupación por turno y franjas del día |
| `/panel/mesas` | `views/panel/Mesas.jsx` | Zona, capacidad, estado, activar/desactivar y alta |
| `/panel/carta` | `views/panel/Carta.jsx` | Platos por categoría, buscador, disponibilidad y paginación |
| `/panel/carta/categorias` | `views/panel/Categorias.jsx` | Crear, renombrar, ordenar y activar categorías |
| `/panel/carta/nueva` y `/panel/carta/:platoId` | `views/panel/PlatoEditar.jsx` | Formulario de plato con vista previa y foto |
| `/panel/reportes` | `views/panel/Reportes.jsx` | KPIs del día, series 7/30/90 días y CSV |
| `/panel/promociones` | `views/panel/Promociones.jsx` | CRUD de promociones del sitio público, con foto |
| `/panel/horarios` | `views/panel/Horarios.jsx` | Franjas de atención y turnos con sus horarios |
| `/panel/usuarios` | `views/panel/Usuarios.jsx` | Cuentas con filtros server-side, roles y exportación CSV |

---

## Integración con el API

Todo el frontend habla con el backend a través de una capa común en `src/services/api.js`, `src/services/auth.js` y `src/services/foto.js`:

```js
import { apiFetch, ApiError, paginacion } from "@/services/api";
import { fotoUrl } from "@/services/foto";

// GET con query y token; POST con cuerpo:
const carta = await apiFetch("carta");
const creada = await apiFetch("reservas", {
  metodo: "POST",
  cuerpo: { fecha: "2026-12-01" },
  token,
});

// Toda falla lanza ApiError ya normalizado:
try {
  const { datos, meta } = paginacion(await apiFetch("panel/reservas", { token }));
} catch (error) {
  if (error instanceof ApiError) {
    error.status;   // HTTP, 0 si la red falló
    error.message;  // mensaje listo para mostrar
    error.errors;   // 422: { campo: [mensajes] }
    error.campo;    // 401 de login: "correo" | "password"
    error.motivo;   // 409: motivo del conflicto
  }
}

// Fotos: el API guarda rutas relativas ("storage/platos/abc.jpg").
const src = fotoUrl(plato.foto); // "" si no hay -> Photo muestra su placeholder
```

- **Sesión**: `useCuenta()` expone `sesion`, `entrar(correo, clave)`, `registrar({nombre, correo, telefono, clave, confirmacion})`, `salir()` y `cargando`. El token se persiste solo en `localStorage` bajo `elhuarike.token.v1`.
- **Paginación**: el API pagina de a 6 con `{ data, meta }`; usá `paginacion(respuesta)` en vez de leer el formato a mano.

### Reglas de negocio

Resueltas por el servidor y cubiertas por tests (fallback local en `src/lib/reservas.js`):

- Una mesa solo se ofrece si tiene capacidad para el grupo y no choca con una reserva guardada.
- **Sin doble uso de mesa**: dos reservas de la misma mesa que empiezan a menos de 90 minutos son un conflicto.
- **Folio `HRK-####`** consecutivo y **cancelación sin costo hasta 2 horas antes** del turno.
- Franjas llenas → lista de espera con estado propio.
- Guardas de administración: no se puede desactivar la propia cuenta ni quedarse sin administradores activos; una cuenta inactiva no puede iniciar sesión.

### Estado y persistencia

- **`useState` / `useEffect`** para el estado de cada vista (carrusel, búsqueda, filtros, modal, validación, reloj de «abierto ahora»).
- **Context + `useReducer`** (`src/store/`) para el estado compartido: promoción elegida, borrador de reserva y sesión.
- **`localStorage`** (`src/services/storage.js`, tolerante a almacenamiento bloqueado) solo para: el token de sesión (`elhuarike.token.v1`), el borrador del widget de reserva del sitio público (`elhuarike.widget-reserva.v1`) y el historial local de mensajes de Contacto (`elhuarike.contacto.v1`). Todo lo demás se resuelve contra el API.
- La lógica pura vive en `src/lib/` (horarios, mesas, carta, filtros del panel) y está cubierta por tests.

---

## Design system

Los tokens viven en `src/styles/tokens.css` y provienen del prototipo de Figma (colecciones `marca`, `estado`, `Espaciado`, `Radios`, `Bordes`):

| Token | Valor | Uso |
| --- | --- | --- |
| `--color-primary` | `#0B2E4F` | Bandas oscuras, sidebar, titulares |
| `--color-action` | `#1668A8` | CTA primario y enlaces |
| `--color-accent` | `#E9B10B` | Badges y highlights (nunca con texto blanco) |
| `--color-canvas` / `--color-surface` | `#F7F9FB` / `#FFFFFF` | Fondo de página y de cards |
| `--color-ink` / `--color-ink-muted` | `#0A1A26` / `#52646F` | Texto principal y secundario |

Tipografía: **Fraunces** para títulos e **Inter** para la interfaz, cargadas desde Google Fonts en `index.html`. La escala replica los tamaños del prototipo (hero 56/62, título de página 40/48, sección 28/36, cuerpo 15/22) con `clamp()` para que no desborde en mobile. El tema de Bootstrap se armó sobre los tokens con la API de custom properties, sin recompilar SCSS.

Las imágenes del sitio público son WebP en `public/img/`, referenciadas desde `IMAGENES` en `src/content/sitio.js`; el inventario completo (archivo, tamaño, contenido y texto alternativo) está en [`docs/imagenes-sitio-publico.md`](./docs/imagenes-sitio-publico.md). Si falta una imagen, el componente `Photo` dibuja un placeholder y el layout no se rompe.

## Accesibilidad

Un `h1` por página, jerarquía de encabezados sin saltos, foco visible propio del tema, targets táctiles de 44 px como mínimo, errores de formulario con `role="alert"` asociados por `aria-describedby`, contadores con `role="status"`, `prefers-reduced-motion` respetado y ningún estado comunicado solo por color (siempre hay texto o ícono). En el área de cliente: foco en el primer error, navegación activa marcada con color y forma, turnos ocupados tachados con texto «ocupado», y tablas de selección como botones con `aria-pressed`. En el panel: switches con `role="switch"` y nombre accesible, `aria-current="page"` en la navegación, tablas con `caption` o `aria-label` y acciones bloqueadas con el motivo escrito.

## Tests

`npm test` ejecuta la suite con Vitest + React Testing Library. **MSW intercepta `fetch`** en los tests (`src/test/msw/`): las peticiones no mockadas fallan el test. Para un endpoint nuevo, agregá el handler en `src/test/msw/handlers.js` siguiendo el contrato del OpenAPI del backend.

- `services/*` y `store/*` — persistencia tolerante a fallos, reducers e hidratación.
- `lib/*` — horarios, turnos, validaciones de cuenta, mesas y capacidad, conflictos de 90 minutos, folios, filtros del panel.
- `views/public/*` — búsqueda y filtros de la carta, validación de contacto, códigos de promo, widget de reserva.
- `views/cliente/*` — login por rol, registro, disponibilidad, lista de espera, preorden, confirmación, cancelación y cierre de sesión.
- `views/panel/*` — reservas y su polling, formularios con 422/409, calendario, mesas, carta y categorías, reportes con rangos, promociones con foto multipart, horarios y usuarios con CSV.
- `layout/*` — shell público y del panel.

## Estructura del proyecto

```text
.
├── README.md
├── docs/                      # documentación técnica (ver abajo)
├── public/img/                # imágenes WebP del sitio público
├── scripts/crear-env.mjs      # genera .env.development desde env.example
└── src/
    ├── App.jsx                # rutas: sitio público, área de cliente y panel
    ├── main.jsx               # bootstrap CSS → tokens → public.css → cliente.css → panel
    ├── components/
    │   ├── public/            # Topbar, Header (offcanvas), Footer (acordeones)
    │   ├── cliente/           # Campo, Cabeceras, RequiereSesion
    │   └── ui/                # Icon, Button, Badge, Chip, Photo, SectionHeading,
    │                          # EmptyState, Rating, ToastBrand
    ├── content/               # copy y datos del sitio público, cliente y panel
    ├── layout/                # PublicLayout, AuthLayout, ClienteLayout, PanelLayout
    ├── lib/                   # horario, cuenta, reservas, mesas, carta, panel
    ├── services/              # api, auth, foto, storage (capa común de integración)
    ├── store/                 # Context + useReducer (sitio, cuenta, reservas)
    ├── styles/                # tokens.css, public.css, cliente.css, panel.css y hojas del panel
    ├── test/                  # setup de Vitest, helpers de render y handlers MSW
    └── views/
        ├── public/            # Inicio, Carta, Promociones, Nosotros, Contacto, NotFound
        ├── cliente/           # Login, Registro, Disponibilidad, Preorden, ReservaDatos,
        │                      # Confirmacion, MisReservas, Cuenta
        └── panel/             # Reservas, ReservaNueva, ReservaDetalle, Calendario, Mesas,
                               # Carta, Categorias, PlatoEditar, Reportes, Usuarios,
                               # Promociones, Horarios
```

## Documentación técnica

| Documento | Contenido |
| --- | --- |
| [`docs/backend-laravel-requisitos.md`](./docs/backend-laravel-requisitos.md) | Especificación del backend (Laravel + MySQL) que consume esta SPA |
| [`docs/plan-senior-fase-0-infraestructura-api.md`](./docs/plan-senior-fase-0-infraestructura-api.md) | Capa común de integración con el API (cliente HTTP, sesión, fotos, mocks) |
| [`docs/plan-junior-a-integracion-api-publico-cliente.md`](./docs/plan-junior-a-integracion-api-publico-cliente.md) | Migración del sitio público y área de cliente al API |
| [`docs/plan-junior-b-integracion-api-panel.md`](./docs/plan-junior-b-integracion-api-panel.md) | Migración del panel administrativo al API |
| [`docs/requisitos-ocupacion-por-mesa.md`](./docs/requisitos-ocupacion-por-mesa.md) | Especificación del indicador de ocupación por mesa del panel |
| [`docs/imagenes-sitio-publico.md`](./docs/imagenes-sitio-publico.md) | Inventario de imágenes del sitio público |
