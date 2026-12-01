# Evaluación parcial — Desarrollo de Interfaces 2 (IDAT)

Guía de trabajo del equipo para el proyecto **Aplicación web de reservas de mesas para restaurantes**.
Su objetivo es convertir cada criterio de la rúbrica en requisitos operativos y verificables, con nivel objetivo **Sobresaliente (4/4)** en los 5 criterios.

- **Modalidad:** grupal, 3 integrantes.
- **Entrega:** solo **1 integrante** sube el entregable a EVA; la calificación es común a todos.
- **Herramientas:** Figma (diseño y prototipo), React (implementación), GitHub (código y README).

---

## 1. Entregables

| # | Entregable | Formato de entrega | Criterios | Puntos | Documento |
|---|---|---|---|---|---|
| 1 | Wireframes + prototipo interactivo | enlace compartido de Figma con permiso de lectura | C1, C2, C4 | 12 | [entregable-1-wireframes-y-prototipos-figma.md](./docs/entregable-1-wireframes-y-prototipos-figma.md) |
| 2 | Informe de pruebas de usabilidad | documento (PDF/markdown) con resultados, problemas y soluciones | C3 | 4 | [entregable-2-informe-pruebas-usabilidad.md](./docs/entregable-2-informe-pruebas-usabilidad.md) |
| 3 | Repositorio GitHub con la app React + README de configuración del entorno | repo con permiso de lectura para el docente + README | C5 | 4 | [entregable-3-repositorio-react-y-readme.md](./docs/entregable-3-repositorio-react-y-readme.md) |
| 4 | Sustentación técnica (documento PDF) + defensa oral en clase | PDF subido a EVA + presentación | transversal (los 5) | — | [entregable-4-sustentacion-tecnica.md](./docs/entregable-4-sustentacion-tecnica.md) |

> Los entregables 1–3 forman el **Producto** exigido por la rúbrica. El entregable 4 es la **sustentación técnica** adicional que la rúbrica pide explícitamente.
>
> El **documento que se exporta a PDF y se sube a EVA** es [informe-examen-parcial.md](./docs/informe-examen-parcial.md): sigue la plantilla oficial del curso y reúne la evidencia de los cinco criterios. Los `entregable-*.md` son las guías de trabajo que lo alimentan.

---

## 2. Mapeo entregable → criterio → puntos

| Criterio | Nombre completo | Puntos máximos | Entregable(s) donde se evidencia | Nivel objetivo |
|---|---|---|---|---|
| C1 | Diseño de wireframes | 4 | 1, 4 | Sobresaliente |
| C2 | Prototipos interactivos en Figma | 4 | 1, 4 | Sobresaliente |
| C3 | Usabilidad y experiencia del usuario | 4 | 1 (accesibilidad), 2, 4 | Sobresaliente |
| C4 | Interacciones avanzadas | 4 | 1, 4 | Sobresaliente |
| C5 | Configuración de un entorno de desarrollo con React | 4 | 3, 4 | Sobresaliente |
| | **Total** | **20** | | |

**Fórmula de puntaje (textual de la rúbrica):**
`Puntaje en evaluación: Criterio 1 + Criterio 2 + Criterio 3 + Criterio 4 + Criterio 5`

---

## 3. Cronograma sugerido (3 integrantes)

Ajustar a las fechas reales del curso. Cada bloque asume una sesión o una semana de trabajo.

| Bloque | Foco | Salida verificable | Responsable principal |
|---|---|---|---|
| Sesión 1 | Análisis del problema, usuarios y alcance | Lista de necesidades (administrador / cliente) y alcance/no-alcance | <!-- completar --> |
| Sesión 2 | Arquitectura de información y user flows | Mapa de navegación + flujos por rol | <!-- completar --> |
| Sesión 3 | Wireframes low-fi desktop y mobile | Página `01 Wireframes` con todas las pantallas y estados | <!-- completar --> |
| Sesión 4 | UI Kit, variables y componentes | Página `02 UI Kit` con variants y auto layout | <!-- completar --> |
| Sesión 5 | Prototipo interactivo v1 | Flujo completo navegable + microinteracciones | <!-- completar --> |
| Sesión 6 | Ronda 1 de pruebas de usabilidad | Métricas R1 y hallazgos con severidad | <!-- completar --> |
| Sesión 7 | Iteración de diseño + prototipo v2 | Cambios aplicados y evidencia antes/después | <!-- completar --> |
| Sesión 8 | Ronda 2 de pruebas y validación | Comparativa R1 vs R2 | <!-- completar --> |
| Sesión 9–10 | Implementación React + README | Repo con app funcional, tests y README | <!-- completar --> |
| Sesión 11 | Sustentación técnica | PDF final + diapositivas + ensayo de demo | <!-- completar --> |

---

## 4. Reglas de formato exigidas por la rúbrica

La rúbrica ("Parámetros de formato de presentación") exige textualmente:

- "Wireframes y prototipos interactivos en formato de enlace compartido desde Figma."
- "Código fuente subido a un repositorio en GitHub o plataforma similar, con permisos de acceso de lectura para el docente, seguido de la documentación sobre la configuración del entorno de desarrollo con React en el archivo README, explicando los pasos para instalar, ejecutar y probar la aplicación."
- "Documento en formato PDF de la sustentación técnica, conteniendo: descripción del proyecto, link del prototipo interactivo, enlace al repositorio, nombres de los integrantes, resultados de las pruebas realizadas, problemas detectados y soluciones implementadas."
- "Solo 1 integrante del equipo debe subir el entregable a EVA, ya que la calificación será común a todos los integrantes."

| Requisito | Cómo se cumple | Verificación |
|---|---|---|
| Figma con permiso de lectura | Enlace con acceso "cualquiera con el enlace puede ver" | Abrir en ventana privada y navegar el prototipo sin editar |
| Repo con permiso de lectura para el docente | Repo público o docente agregado como colaborador con rol de lectura | Abrir el repo desde una cuenta sin permisos de escritura |
| README de configuración del entorno | Pasos de instalar, ejecutar y probar la app en React | Seguir el README desde cero en una máquina limpia |
| PDF de sustentación completa | Los 6 campos exigidos en la lista anterior | Checklist de la sección 5 |
| Solo 1 integrante sube a EVA | Acordar quién sube antes de la fecha | Confirmación del integrante designado |

---

## 5. Checklist global — antes de subir a EVA

- [ ] Los 5 criterios tienen evidencia localizable (no solo "existe el diseño").
- [ ] Enlace de Figma con permiso de lectura y **verificado en ventana privada**.
- [ ] Prototipo con "Beginning point" definido y flujo completo navegable.
- [ ] Informe de usabilidad con **2 rondas** (R1 sobre v1, R2 validando mejoras) y métricas comparadas.
- [ ] Repositorio con permiso de lectura para el docente.
- [ ] README con pasos probados de `install`, `dev`, `build` y `test`.
- [ ] PDF de sustentación con: descripción del proyecto, link del prototipo, enlace al repositorio, nombres de los integrantes, resultados de las pruebas, problemas detectados y soluciones implementadas.
- [ ] Nombres completos de los 3 integrantes en el PDF y en el README del repo.
- [ ] **Solo 1 integrante** sube el entregable a EVA.
- [ ] Confirmación del integrante que sube, con captura de pantalla del envío.
- [ ] Archivo PDF descargado y abierto una vez después del envío para confirmar integridad.

---

## 6. Cómo leer estos documentos

Cada `entregable-*.md` tiene la misma estructura:

1. **Ficha rápida** — qué es, formato, quién lo sube, criterio y puntos.
2. **Qué exige la rúbrica** — los 4 niveles textuales y qué separa Logrado de Sobresaliente.
3. **Requisitos del nivel Sobresaliente** — requisitos operativos y verificables.
4. **Cómo se construye, paso a paso** — plan ordenado con herramienta y salida por paso.
5. **Estructura del entregable** — outline obligatorio o inventario obligatorio.
6. **Checklist de autoevaluación** — ítems verificables sobre el artefacto.
7. **Errores típicos que bajan de nivel**.
8. **Evidencia a conservar**.
9. **Enlaces por completar**.

---

## 7. Estructura del repositorio

```text
.
├── README.md                          # este índice: entregables, mapeo, cronograma, checklist EVA
├── docs/
│   ├── rubrica-parcial-interfaces-2.md            # rúbrica oficial (fuente de verdad, no se modifica)
│   ├── plantilla-entregable-examen-parcial.md     # plantilla oficial del entregable
│   ├── informe-examen-parcial.md                  # entregable: se exporta a PDF y se sube a EVA
│   ├── borrador-examen-parcial.md                 # borrador de partida del informe
│   ├── r1-kit-pruebas-usabilidad.md               # instrumentos de la ronda 1 de pruebas
│   ├── entregable-1-wireframes-y-prototipos-figma.md
│   ├── entregable-2-informe-pruebas-usabilidad.md
│   ├── entregable-3-repositorio-react-y-readme.md
│   └── entregable-4-sustentacion-tecnica.md
└── odd/
    └── tasks/
        └── entregables-parcial-interfaces-2.md     # seguimiento de tareas de esta documentación
```

> Este repositorio contiene la **planificación y las guías** del parcial **y** la aplicación React (`src/`, Vite + React + React Router). Como la aplicación vive acá, este `README.md` es el que la rúbrica exige para el entregable 3: además de la guía de trabajo, debe documentar los pasos para **instalar, ejecutar y probar** la aplicación.

---

> **Nota:** estos documentos son una **guía derivada** de `docs/rubrica-parcial-interfaces-2.md` para organizar el trabajo y alcanzar el nivel Sobresaliente. No son la rúbrica oficial. Ante cualquier discrepancia, **manda la rúbrica oficial** del curso.

---

## 8. La aplicación React: instalar, ejecutar y probar

El sitio público de El Huarike está implementado en este repositorio con **Vite + React 19 + React Router 7 + Bootstrap 5 + react-bootstrap**, respetando el design system del prototipo de Figma.

### Requisitos

- Node.js **20 o superior** (probado con Node 22).
- npm 10 o superior.

### Puesta en marcha

```bash
npm install             # instala dependencias
node scripts/crear-env.mjs  # crea .env.development con VITE_API_URL (no sobrescribe)
npm run dev             # servidor de desarrollo en http://localhost:5173
npm run build           # build de producción en dist/
npm run preview         # sirve el build
npm test                # suite de Vitest + React Testing Library
npm run lint            # ESLint sobre todo el repositorio
```

La variable de entorno **`VITE_API_URL`** define la base URL del API de El Huarike
(sin barra final), p. ej. `https://huarike-api.pomareda.dev/api/v1` para el deploy de
pruebas o `http://localhost:8000/api/v1` para un backend local. El script copia la
plantilla `env.example`; editá el `.env.development` generado para apuntar a otro
entorno (los `.env*.local` siguen ignorados por git).

### Rutas

| Ruta | Vista | Descripción |
| --- | --- | --- |
| `/` | `views/public/Inicio.jsx` | Hero con carrusel, estado del local en vivo, historia, especialidades, widget de reserva, promociones, reseñas y ubicación |
| `/carta` | `views/public/Carta.jsx` | Buscador, categorías, filtros dietéticos, lista de platos y modal de detalle |
| `/promociones` | `views/public/Promociones.jsx` | Promo destacada con código copiable, grilla filtrable y cómo usar una promo |
| `/nosotros` | `views/public/Nosotros.jsx` | Historia, línea de tiempo, diferenciales y equipo |
| `/contacto` | `views/public/Contacto.jsx` | Formulario con validación en vivo, historial local de mensajes, horarios, mapa y libro de reclamaciones |
| `/login` | `views/cliente/Login.jsx` | Login único contra la API; el rol devuelto decide el destino (`admin` → `/panel`, `cliente` → `/reservar`) |
| `/registro` | `views/cliente/Registro.jsx` | Crear cuenta de cliente con la API y abrir su sesión, sin reservas de ejemplo |
| `/reservar` | `views/cliente/Disponibilidad.jsx` | Filtros de fecha y personas, turnos y mesas disponibles consultados al API, con resumen en vivo |
| `/reservar/platos` | `views/cliente/Preorden.jsx` | Preorden **opcional** de platos con buscador, categorías, carrito y subtotal |
| `/reservar/datos` | `views/cliente/ReservaDatos.jsx` | Datos del cliente con validación en vivo y confirmación de la reserva |
| `/reservar/confirmacion/:folio` | `views/cliente/Confirmacion.jsx` | Folio, detalle de la reserva, descarga `.ics` y «deshacer» del alta |
| `/mis-reservas` | `views/cliente/MisReservas.jsx` | Próximas y pasadas, detalle en modal y cancelación sin costo hasta 2 horas antes |
| `/cuenta` | `views/cliente/Cuenta.jsx` | Datos de la sesión, reservas próximas, ayuda y cierre de sesión |
| `/panel/*` | `views/panel/*` | Panel administrativo: reservas, calendario, mesas, carta, reportes y usuarios (ver «Panel administrativo») |

Cualquier otra ruta cae en `views/public/NotFound.jsx`.

### Design system

Los tokens viven en `src/styles/tokens.css` y **se copiaron del prototipo de Figma** (archivo `Hyig90ji56hAW0vmwhYuD5`, colecciones `marca`, `estado`, `Espaciado`, `Radios`, `Bordes`, estilos `display/*`, `ui/*` y `elevacion/*`):

| Token | Valor | Uso |
| --- | --- | --- |
| `--color-primary` | `#0B2E4F` | Bandas oscuras, sidebar, titulares |
| `--color-action` | `#1668A8` | CTA primario y enlaces |
| `--color-accent` | `#E9B10B` | Badges y highlights (**nunca** con texto blanco) |
| `--color-canvas` / `--color-surface` | `#F7F9FB` / `#FFFFFF` | Fondo de página y de cards |
| `--color-ink` / `--color-ink-muted` | `#0A1A26` / `#52646F` | Texto principal y secundario |

Tipografía: **Fraunces** para títulos (`display/*`) e **Inter** para la interfaz (`ui/*`), cargadas desde Google Fonts en `index.html`. La escala de texto replica los tamaños del prototipo (hero 56/62, título de página 40/48, sección 28/36, cuerpo 15/22) con `clamp()` para que no desborde en mobile. Radios, espaciados y elevaciones también son los del Figma.

`src/styles/public.css` contiene el shell y las secciones; el tema de Bootstrap se armó sobre los tokens con la API de custom properties, sin recompilar SCSS.

### Estado y persistencia

El sitio público usa persistencia local limitada y tolerante a almacenamiento bloqueado:

- **`useState` / `useEffect`** para el estado de cada vista: carrusel, búsqueda, filtros, modal, validación del formulario, reloj de «abierto ahora».
- **Context + `useReducer`** (`src/store/`) para el estado compartido: la promoción elegida, el borrador de reserva del bloque «Reserva en 3 pasos» y el historial de mensajes enviados.
- **`localStorage`** (`src/services/storage.js`) solo para el borrador del widget público y el historial local de Contacto. La promoción elegida se mantiene solo durante la sesión.

La lógica de negocio pura vive en `src/lib/horario.js` (horarios, turnos por día, fechas sin pasado) y está cubierta por tests.

### Capa común de integración con el API

Todo el frontend habla con el backend a través de una capa común que construyó
el senior y que **las demás áreas consumen de solo lectura** (los cambios se
piden por comentario en el PR, no se editan directo). Vive en
`src/services/api.js`, `src/services/auth.js` y `src/services/foto.js`.

```js
import { apiFetch, ApiError, paginacion } from "@/services/api";
import { fotoUrl } from "@/services/foto";

// GET con query y token; POST con cuerpo:
const carta = await apiFetch("carta");
const mis = await apiFetch("mis-reservas", { token });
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
    error.motivo;  error.mesas;  // 409 de reservas
  }
}

// Fotos: el API guarda rutas relativas ("storage/platos/abc.jpg").
const src = fotoUrl(plato.foto); // "" si no hay -> Photo muestra su placeholder
```

- **Sesión**: `useCuenta()` expone `sesion`, `entrar(correo, clave)`,
  `registrar({nombre, correo, telefono, clave, confirmacion})`, `salir()` y
  `cargando` (true solo mientras se valida el token guardado al arrancar; las
  guardas lo respetan). El token se persiste solo en `elhuarike.token.v1`.
- **Tests**: MSW intercepta `fetch` en Vitest (`src/test/msw/`). Las peticiones
  no mockadas **fallan el test**. Para un endpoint nuevo: agregá el handler en
  `src/test/msw/handlers.js` (o `server.use(...)` puntual en tu test) siguiendo
  el contrato del OpenAPI del backend.
- **Paginación**: el API pagina de a 6 con `{ data, meta }`; usá
  `paginacion(respuesta)` en vez de leer el formato a mano.

### Área de cliente: login, registro y reservas

El área de cliente replica las pantallas de Figma `cliente-login`, `cliente-registro`, `cliente-disponibilidad`, `cliente-seleccion-platos`, `cliente-reserva-nueva`, `cliente-confirmacion` y `cliente-mis-reservas`, en escritorio y mobile. **La sesión es real**: login y registro llaman al API (`POST auth/login`, `POST auth/register`), la sesión se abre con el token Bearer devuelto y al arrancar la app se hidrata con `GET auth/me` (un 401 descarta el token). El borrador del flujo y la preorden viven únicamente en memoria; reservas, disponibilidad y cancelación se resuelven contra el API.

| Clave | Contenido |
| --- | --- |
| `elhuarike.token.v1` | Token Bearer de Sanctum: la única credencial persistida por la superficie cliente |
| `elhuarike.widget-reserva.v1` | Borrador del widget de reserva del sitio público |
| `elhuarike.contacto.v1` | Historial local de mensajes enviados desde Contacto |

> Migración del panel concluida: el panel ya no consume ni escribe ninguna clave local de datos (`elhuarike.cuenta.v1`, `elhuarike.reservas.v1`, `elhuarike.mesas.v1` y `elhuarike.carta.v1` quedaron retiradas); solo persiste el token de sesión.

Reglas de negocio, todas en `src/lib/reservas.js` y cubiertas por tests:

- **12 mesas y 38 asientos.** Una mesa solo se ofrece si tiene capacidad para el grupo, no está ocupada por la simulación y no choca con una reserva guardada.
- **Sin doble uso de mesa.** Dos reservas de la misma mesa que empiezan a menos de 90 minutos son un conflicto; la segunda no se puede confirmar.
- **Ocupación simulada determinista.** La misma fecha, hora y mesa dan siempre el mismo estado, así la demostración es estable y testeable. Las franjas pico se llenan más.
- **Alta demanda y lista de espera.** Una franja llena se puede elegir: la pantalla ofrece otra hora o entrar a la lista de espera, que crea una reserva con estado `Lista de espera`.
- **Folio `HRK-####`** consecutivo y **cancelación sin costo hasta 2 horas antes** del turno.

Decisiones de la demostración, para que el jurado no se sorprenda:

- **«Continuar con Google»** no abre ninguna ventana: entra con la cuenta de demostración (`demo@elhuarike.com` / `reservas2024`). La interfaz lo dice con un texto de ayuda.
- **Cuenta nueva** arranca con dos reservas próximas y una pasada de ejemplo, como la pantalla «Mis reservas» del prototipo. Se pueden cancelar y no vuelven. Transición conocida: «Mis reservas» sigue leyendo el store local hasta migrar a `GET mis-reservas`.
- **El token vive en `localStorage` sin expiración configurada** (decisión documentada del plan de integración). Es un límite conocido y aceptado para este proyecto: la contraseña nunca llega al frontend y la huella local (`huellaClave()`) quedó solo como respaldo de la lista de transición del panel, ya no valida credenciales.
- **«Ayuda»** del área de cliente lleva a `/contacto` del sitio público, porque el prototipo no tiene pantalla de ayuda propia.

El flujo completo, en orden: `/reservar` (fecha, turno y mesa) → `/reservar/platos` (opcional) → `/reservar/datos` (datos y confirmación) → `/reservar/confirmacion/:folio` → `/mis-reservas`.

### Panel administrativo

El panel implementa los frames `admin-*-desktop` y las pantallas `F - Admin mobile` del prototipo, **100 % sobre el API real** (`/api/v1/panel/**`, Laravel + Sanctum, throttle de 120 req/min): las reglas de negocio (conflictos de mesa, capacidad, último admin activo, categorías con platos, franjas y turnos con reservas futuras) las valida el servidor y la UI pinta su respuesta o su error (`422` por campo, `409` con `motivo`, `403/404`, `429`). **El login es único**: la misma pantalla de `/login` valida la cuenta y el rol decide el destino. Las rutas `/panel/*` están protegidas: sin sesión o con cuenta de cliente se vuelve al login / `/reservar`.

**Cuenta de administrador de demostración:** `ana.quispe@elhuarike.pe` / `panel2026` (cuenta del seeder del backend). Si el deploy está vacío, todas las vistas del panel se ven correctas vacías y podés crear datos reales desde el propio panel.

| Ruta | Vista | Contenido |
| --- | --- | --- |
| `/panel` | redirección | Lleva a `/panel/reservas` |
| `/panel/reservas` | `views/panel/Reservas.jsx` | Lista del día con buscador, turno, estado, paginación, estado vacío y accesos a detalle/edición |
| `/panel/reservas/nueva` | `views/panel/ReservaNueva.jsx` | Alta telefónica con validación en vivo, mesas compatibles y resumen; no permite doble uso de mesa |
| `/panel/reservas/:folio` | `views/panel/ReservaDetalle.jsx` | Detalle, contacto (WhatsApp/llamada), historial, confirmar, marcar no asistió y cancelar con modal |
| `/panel/reservas/:folio/editar` | `views/panel/ReservaNueva.jsx` | Edición de la reserva con historial de cambios |
| `/panel/calendario` | `views/panel/Calendario.jsx` | Mes/semana, ocupación por turno, día seleccionado con franjas, navegación y skeleton |
| `/panel/mesas` | `views/panel/Mesas.jsx` | Zona, capacidad, estado del día, activar/desactivar y alta de mesas |
| `/panel/carta` | `views/panel/Carta.jsx` | Platos por categoría, buscador, disponibilidad, duplicar y paginación |
| `/panel/carta/categorias` | `views/panel/Categorias.jsx` | Crear, renombrar, ordenar y activar/desactivar categorías |
| `/panel/carta/nueva` y `/panel/carta/:platoId` | `views/panel/PlatoEditar.jsx` | Formulario de plato con vista previa, precio, descripción y disponibilidad |
| `/panel/reportes` | `views/panel/Reportes.jsx` | KPIs del día y serie 7/30/90 días desde el server, reservas del día con paginación y confirmación |
| `/panel/promociones` | `views/panel/Promociones.jsx` | CRUD de promociones del sitio público, con foto, destacadas y activación |
| `/panel/horarios` | `views/panel/Horarios.jsx` | Franjas de atención y turnos con sus horarios de reserva |
| `/panel/usuarios` | `views/panel/Usuarios.jsx` | Cuentas con filtros server-side, paginación, roles, alta/edición y exportación |

Reglas del panel, resueltas por el servidor y cubiertas por tests:

- **No se puede desactivar la propia cuenta** ni quedarse sin administradores activos: el servidor responde `409` con su motivo y la UI lo muestra escrito. Una cuenta inactiva no puede iniciar sesión.
- **No-show y cancelaciones** alimentan el KPI de Reportes desde `GET /panel/reportes`; el historial de cada reserva lo agrega el servidor y el detalle solo lo muestra.
- **Las exportaciones CSV** (reservas y usuarios) descargan por blob con el token de la sesión: un `<a href>` directo no llevaría autorización.
- **«Cambiar foto» de plato y promoción** funciona: `multipart/form-data` jpg/png/webp de hasta 4 MB, con la respuesta del server como confirmación.
- **La lista de reservas se refresca sola**: polling de `GET /panel/cambios` cada 30 s, en pausa si la pestaña está oculta y sin romper la vista si la red falla.

Límites conocidos:

- «Configuración» aparece en el sidebar del Figma pero no tiene frame ni requisito: no se implementa (ver `odd/tasks/panel-administrativo.md`, D4).
- El calendario no muestra capacidad por turno (el API no la expone); se documentó como pedido al backend. Las franjas del día salen del endpoint público `/disponibilidad`.
- El indicador de ocupación por mesa se retiró en la Fase 2 por la misma razón (pedido al backend anotado).

### Imágenes

Las fotos ya están en `public/img/` como WebP y el código apunta a cada archivo desde `IMAGENES` en `src/content/sitio.js`. El inventario completo —archivo exacto, dónde se ve, tamaño sugerido, qué debe mostrar y texto alternativo— está en [`docs/imagenes-sitio-publico.md`](./docs/imagenes-sitio-publico.md). Si alguna falta o se renombra, el componente `Photo` dibuja un placeholder con la ruta esperada, así el layout no se rompe.

### Estructura de `src/`

```text
src/
├── App.jsx                 # rutas: sitio público, área de cliente y panel
├── main.jsx                # bootstrap CSS → tokens → public.css → cliente.css → panel
├── components/
│   ├── public/             # Topbar, Header (offcanvas), Footer (acordeones)
│   ├── cliente/            # Campo, Cabeceras (header y tab bar), RequiereSesion
│   ├── ui/                 # Icon, Button, Badge, Chip, Photo, SectionHeading,
│   │                       # EmptyState, Rating, ToastBrand
│   └── ScrollToTop.jsx
├── content/
│   ├── sitio.js            # copy y datos del sitio público
│   └── cliente.js          # copy de login, registro y flujo de reserva
├── layout/                 # PublicLayout, AuthLayout, ClienteLayout y PanelLayout
├── lib/
│   ├── horario.js          # horarios, turnos y validación de fechas
│   ├── cuenta.js           # validación de datos y huella de la contraseña
│   ├── reservas.js         # mesas, turnos, conflictos, folios y reglas
│   ├── mesas.js            # zonas, capacidad y validación de mesas
│   ├── carta.js            # identificadores, precios y validación de platos
│   ├── panel.js            # filtros de reservas, paginación de carta, validación de alta telefónica
├── services/storage.js     # localStorage a prueba de fallos
├── store/                  # Context + useReducer (sitio, cuenta y reservas del
│                           # cliente); las vistas del panel ya no usan stores
├── styles/                 # tokens.css, public.css, cliente.css, panel.css y una
│                           # hoja por sección del panel
├── test/                   # setup de Vitest y helpers de render (cliente, panel, sitio)
└── views/
    ├── public/             # Inicio, Carta, Promociones, Nosotros, Contacto
    ├── cliente/            # Login, Registro, Disponibilidad, Preorden,
    │                       # ReservaDatos, Confirmación, MisReservas, Cuenta
    └── panel/              # Reservas, ReservaNueva, ReservaDetalle, Calendario,
                            # Mesas, Carta, Categorias, PlatoEditar, Reportes, Usuarios
```

### Accesibilidad

Un `h1` por página, jerarquía de encabezados sin saltos, foco visible propio del tema, targets táctiles de 44 px como mínimo, errores de formulario con `role="alert"` asociados por `aria-describedby`, contadores y avisos con `role="status"`, `prefers-reduced-motion` respetado en el carrusel y en las transiciones, y ningún estado comunicado solo por color (siempre hay texto o ícono: «Agotado hoy», «Abierto ahora», «ocupado», «alta demanda», mensaje de error escrito).

En el área de cliente, además: los campos inválidos reciben el foco en el primer error, el ítem activo de la navegación se marca con color **y** con una barra de forma, los turnos ocupados se tachan y llevan el texto «ocupado», el resumen de la reserva se anuncia con `role="status"`, y las tablas de selección son botones con `aria-pressed`.

En el panel: los switches son `role="switch"` con nombre accesible por mesa o plato, la navegación activa usa `aria-current="page"`, las tablas tienen `caption` o `aria-label` y en mobile se leen como tarjetas sin duplicar el DOM, el gráfico lleva la cifra en cada barra, y las acciones bloqueadas por las guardas muestran el motivo escrito (no solo un botón gris).

### Tests

`npm test` ejecuta 251 tests con Vitest y React Testing Library:

- `services/storage.test.js` — persistencia tolerante a fallos.
- `store/siteReducer.test.js` — acciones, acotado de valores y saneamiento de lo hidratado.
- `lib/horario.test.js` — horarios, próxima apertura, turnos por día y fechas.
- `views/public/*.test.jsx` — búsqueda y filtros de la carta, validación y envío de contacto, copiado de códigos y guardado de promos, reglas del widget de reserva.
- `layout/PublicLayout.test.jsx` — navegación del shell y barra de promoción.
- `lib/cuenta.test.js` y `lib/reservas.test.js` — validaciones de la cuenta, mesas y capacidad, conflictos de 90 minutos, umbrales de ocupación, folios, cancelación y reservas de ejemplo.
- `store/cuentaReducer.test.js` y `store/reservasReducer.test.js` — acciones e hidratación tolerante de las dos claves nuevas.
- `views/cliente/auth.test.jsx` — errores de formato, foco, credenciales, cuenta demo, correo duplicado y siembra de reservas.
- `views/cliente/disponibilidad.test.jsx` — lista de espera, resumen al elegir mesa, capacidad del grupo y preorden.
- `views/cliente/datos-confirmacion.test.jsx` — teléfono inválido sin alta, reserva confirmada, folio inexistente y deshacer.
- `views/cliente/mis-reservas-cuenta.test.jsx` — cancelación confirmada y rechazada, pasadas finalizadas y cierre de sesión.
- `views/cliente/login-rol.test.jsx` — destino por rol, guard del panel, cuenta de demostración con siembra y cuenta desactivada.
- `lib/panel.test.js` — validación de alta telefónica y helpers de filtros que siguen en uso.
- `views/panel/reservas.test.jsx` — filtros, paginación, vacío, enlaces, fecha inicial y refresco automático vía polling de `GET /panel/cambios`.
- `views/panel/reserva-form.test.jsx` — alta válida, teléfono inválido, mesa ocupada, edición con historial, cancelación, confirmación, no-show y folio inexistente.
- `views/panel/calendario.test.jsx` — celdas del server, cambio de mes repreguntando al API, semana, franjas vía `/disponibilidad` y días pasados.
- `views/panel/mesas.test.jsx` — resumen, zona, desactivación, alta, validación, edición, borrado y error con reintentar.
- `views/panel/carta.test.jsx` — resumen del server, disponibilidad, filtros, duplicar, paginación y vacío.
- `views/panel/categorias-plato.test.jsx` — categorías (crear, renombrar, ordenar, desactivar) y formulario de plato (editar, validar, crear, mover, foto).
- `views/panel/reportes.test.jsx` — KPIs del server, serie diaria de rango, 422 >366 días, confirmación y 403→login.
- `views/panel/promociones.test.jsx` — CRUD, foto multipart válida/inválida, 422 por campo, vacío, error y 403→login.
- `views/panel/horarios.test.jsx` — franjas y turnos, 422 por campo, 409 de reservas futuras, vacío y 403→login.
- `views/panel/usuarios.test.jsx` — filtros server-side, paginación meta, 409 último admin/autodesactivación, alta con 422, CSV con token y 403→login.
- `layout/panel-shell.test.jsx` — sidebar activo, header mobile, hoja «Más» y cierre de sesión.
