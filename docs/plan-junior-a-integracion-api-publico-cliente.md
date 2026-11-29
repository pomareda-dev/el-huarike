# Plan de trabajo — Junior A: sitio público y área de cliente sobre la API

> Objetivo: migrar el **sitio público** y el **área de cliente** de El Huarike desde
> `localStorage` hacia el backend real (`https://huarike-api.pomareda.dev`), en paralelo con
> tu workmate (Junior B), que migra el panel administrativo. La capa común (cliente HTTP,
> sesión, fotos, mocks) ya la construyó y mergeó el senior en la
> [Fase 0](./plan-senior-fase-0-infraestructura-api.md). Plan complementario:
> [`plan-junior-b-integracion-api-panel.md`](./plan-junior-b-integracion-api-panel.md).

## Camino rápido

> **No abras tu rama hasta que el senior dé el visto bueno a la Fase 0.** Todo lo que sigue
> asume que `feature/api-fundacion` ya está en `main`: `apiFetch`, `ApiError`, `fotoUrl`,
> sesión con token y la base de MSW existen y funcionan.

1. **Fase 1** (`feature/publico-api` → PR #1): Inicio, Carta y Promociones consumen la API.
2. **Fase 2** (`feature/cliente-api` → PR #2): flujo de reserva completo, mis reservas y cuenta.
3. **Fase 3** (`feature/limpieza-integracion` → PR #3): retirar el código muerto de
   `localStorage`, cerrar el estado transicional y actualizar README.

Cada fase termina con `npm test` y `npm run lint` en verde y un PR por fase (≈ ≤400 líneas
de cambio). Duración estimada sobre reloj de junior: **6–9 días**.

Mientras esperás el visto bueno, preparate: leé el contrato de tu área (§2), el
`docs/openapi.yaml` del backend y los tests actuales de tus vistas; no hace falta commit.

---

## 0. Contexto: dónde estamos y a dónde vamos

El sitio es hoy una maqueta con la capa de sesión ya migrada (Fase 0 del senior: login y
registro reales con token Bearer). El resto de tus áreas sigue sobre `localStorage`: carta,
mesas, disponibilidad y reservas se simulan localmente con reglas calculadas en el cliente.
El backend ya existe: **Laravel 12 + Sanctum**, todo bajo `/api/v1`, con los datos y las
reglas de negocio en el servidor.

Después de este plan:

| Área | Antes (localStorage) | Después (API) |
|---|---|---|
| Carta / categorías | Semilla local `elhuarike.carta.v1` | `GET carta` (público) |
| Inicio: "abierto ahora" | Calculado en `lib/horario.js` | `GET horarios` (trae `estado` listo) |
| Inicio: promociones | Semilla local | `GET promociones` |
| Inicio: widget de reserva | Simulación local de turnos | `GET turnos`, `GET disponibilidad?fecha&personas` |
| Disponibilidad / mesas | Simulación determinista local | `GET disponibilidad`, `GET disponibilidad/mesas` |
| Reservas | Store local + conflictos calculados en cliente | `POST reservas` (el server valida; 409 con `motivo`) |
| Mis reservas | Store local (con reservas de ejemplo sembradas) | `GET mis-reservas`, `GET reservas/{folio}`, `PATCH .../cancelar` |
| Cuenta | Datos de sesión | `GET auth/me` (solo lectura) |

Se **conserva** en `localStorage` (el backend no lo cubre): el token de sesión (Fase 0), el
historial del formulario de contacto y el borrador del widget de reserva del home. El login,
registro y guardas por rol **ya están migrados**: no los toques salvo bugs.

---

## 1. Reglas de coordinación (no negociables)

Trabajás en paralelo con el Junior B (panel). La frontera es por **superficie de edición**:

### Tu superficie (podés editar libremente)

| Superficie | Notas |
|---|---|
| `src/views/public/**`, `src/views/cliente/**` y sus tests | Vistas del sitio público y área de cliente |
| `src/components/public/**`, `src/components/cliente/**` | Componentes de esas áreas |
| `src/store/` (slices de sitio, reservas, mesas, carta) | Los adaptás a la API. **El slice de sesión es del senior: no lo edites** |
| `src/lib/horario.js`, `src/lib/cuenta.js`, `src/lib/reservas.js`, `src/lib/mesas.js`, `src/lib/carta.js` | Reglas locales que se convierten en helpers de formato/validación de UI |
| `src/content/**`, `src/styles/public.css`, `src/styles/cliente.css` | Copy y estilos de tus áreas |
| `src/test/**/handlers-publico*`, `handlers-cliente*` | Tus fixtures MSW (la base `server.js` es del senior) |
| `README.md` (secciones de sitio público y área de cliente) | Actualizalas en la Fase 3 |

### Superficie de otros (NO tocar)

- **Capa común (senior)**: `src/services/api.js`, `src/services/auth.js`,
  `src/services/foto.js`, slice de sesión, `src/test/msw/server.js`, `package.json`.
  La **consumís de solo lectura**. Si te falta algo (helper, manejo de error), lo pedís por
  comentario en tu PR o de palabra: lo implementa el senior.
- **Panel (Junior B)**: `src/views/panel/**`, `src/components/panel/**`, `src/lib/panel.js`,
  `src/lib/panelDemo.js`, `src/styles/panel*.css`, tests del panel, `handlers-panel*`,
  `scripts/panel-smoke.sh`. Si un fix tuyo necesita un archivo de B, se coordina; **nadie
  edita la superficie ajena**.

### Reglas de Git

- Una rama por fase, cada una nace de `main` **después** de mergear la anterior.
- Commits convencionales (`feat:`, `fix:`, `test:`, `docs:`, `chore:`), mensajes cortos.
- PR por fase con descripción: endpoints integrados, cómo probarlo manualmente y checklist
  de la fase.
- Antes de abrir el PR: `git pull origin main` + resolver + `npm test` + `npm run lint`.
- Conflicto en `README.md` (lo tocan los tres): rebase tuyo; si el conflicto es con la
  sección de otro, avisale.

---

## 2. Contrato del API que te toca

Referencia autoritativa: `~/idat/huarike-api/docs/openapi.yaml` y
`~/idat/huarike-api/routes/api.php`. Si algo de este plan contradice al OpenAPI, **manda el
OpenAPI**. Base URL: `https://huarike-api.pomareda.dev/api/v1` (health:
`https://huarike-api.pomareda.dev/up`).

La autenticación ya está resuelta por la Fase 0 (token Bearer en el header vía `apiFetch`).
Solo necesitás esto:

### Endpoints públicos (sin token, 60 req/min/IP)

| Endpoint | Qué devuelve |
|---|---|
| `GET carta` | Categorías activas con sus platos + `resumen` |
| `GET horarios` | Franjas activas + `estado` (badge listo para "Abierto ahora") |
| `GET turnos` | Turnos activos con `slots` (turno con id tipo slug: `almuerzo`, `cena`) |
| `GET mesas` | `{ mesas: [...], asientos_activos }` |
| `GET disponibilidad?fecha&personas` | Estado por franja horaria |
| `GET disponibilidad/mesas?fecha&hora&personas` | Mesas libres para esa franja y grupo |
| `GET promociones?categoria=` | Promos activas + `filtros`; categoría inválida se ignora sin error |

### Endpoints de cliente (con token)

| Endpoint | Uso |
|---|---|
| `POST reservas` | Crear reserva. Body: `{ fecha, hora, personas (1–6), mesa_id?, notas?, platos?: [{ plato_id, cantidad 1–20 }] }` |
| `GET mis-reservas` | `{ proximas, pasadas }` |
| `GET reservas/{folio}` | Detalle de la **propia** (ajena → `403`) |
| `PATCH reservas/{folio}/cancelar` | Cancelar (el server aplica la tolerancia) |

### Recurso `Reserva` (snake_case, **la clave es el folio, no hay `id`**)

`folio, fecha (Y-m-d), fecha_larga, hora (HH:MM), turno, personas, estado, estado_etiqueta,
nombre, correo, telefono, notas, subtotal, creada_por, tolerancia_minutos, mesa {id, numero,
zona, capacidad} | null, platos [{plato_id, nombre, precio, cantidad, importe}], historial
[{tipo, texto, autor, cuando}], actualizado_en`

Otros recursos: `Plato {id, categoria_id, nombre, descripcion, precio, etiquetas[], foto,
disponible}`, `Categoria {id, nombre, posicion, activa, platos[]}`, `Promocion {id, nombre,
slug, destacada, vigencia, categoria (desayunos|almuerzos|familia), condiciones[], codigo,
precio_texto, foto, activa}`, `Mesa {id, numero, zona (Salón|Terraza), capacidad, activa}`.

### Contrato de errores (ya normalizado por `ApiError` de la Fase 0)

| Situación | Cómo llega | Qué hacer en UI |
|---|---|---|
| Validación | `422` → `ApiError.errors` por campo | Mapear a los campos del formulario (`role="alert"` como hoy) |
| Regla de negocio de reserva | `409` → `ApiError.motivo: conflicto\|capacidad\|mesa-inactiva\|plato-no-disponible` (+ `mesas[]` alternativas) | `conflicto` → ofrecer las `mesas[]` del body; `capacidad` → pedir menos personas u otra mesa |
| Credenciales / sesión | `401` | Ya resuelto por la sesión de la Fase 0 |
| Sin permiso / no encontrada | `403` / `404` → `message` | Mostrar `message` |
| Demasiados requests | `429` → `message` | "Esperá un momento e intentá de nuevo" |

### Convenciones transversales

- **Fotos**: rutas **relativas** (`storage/platos/abc.jpg`) → resolver con `fotoUrl()` de la
  capa común; sin foto → placeholder de `Photo`.
- **CORS**: en desarrollo (`localhost:5173`) ya está permitido; nada de cookies.
- **Cuentas demo del backend** (verificadas por el senior en la Fase 0): cliente
  `demo@elhuarike.com` / `reservas2024`. **No asumas que existen reservas demo** en el
  deploy: tus vistas deben verse correctas también vacías.

---

## 3. Fases y tareas

### Fase 1 — Sitio público (`feature/publico-api`, PR #1, ~2–3 días)

| Tarea | Endpoint(s) | Criterio de aceptación |
|---|---|---|
| **T1.1** Inicio: "abierto ahora" y horarios | `GET horarios` | El badge usa el `estado` del API; skeleton mientras carga; error → mensaje "no pudimos cargar el estado" con reintentar |
| **T1.2** Inicio: promociones (destacada + grilla) | `GET promociones` | Sin promos activas → sección oculta o vacía elegante; código copiable sigue funcionando |
| **T1.3** Inicio: widget de reserva | `GET turnos`, `GET disponibilidad?fecha&personas` | Franjas con estado real; sin datos → EmptyState; el borrador local sigue en `localStorage` |
| **T1.4** Carta pública | `GET carta` | Categorías y platos del server; `disponible: false` → badge "Agotado" como hoy; buscador y filtros dietéticos siguen operando **en cliente** sobre los datos traídos; modal de detalle intacto; fotos con `fotoUrl` |
| **T1.5** Promociones (página) | `GET promociones?categoria=` | Filtro por categoría via query param; `categoria` inválida no rompe (el server la ignora) |
| **T1.6** Nosotros / Contacto | — | Sin cambios de datos: el contenido institucional y el historial de mensajes siguen locales (ver §6) |
| **T1.7** Tests | — | Handlers MSW por endpoint + casos: carga, vacío, error de red, "agotado"; `npm test` verde |

### Fase 2 — Área de cliente (`feature/cliente-api`, PR #2, ~3–4 días)

El login, registro y guardas **ya migraron en la Fase 0 del senior**; esta fase es el flujo de
reservas y la cuenta. Al terminar, se cierra el estado transicional documentado por el
senior (MisReservas leyendo el store local).

| Tarea | Endpoint(s) | Criterio de aceptación |
|---|---|---|
| **T2.1** Disponibilidad (`/reservar`) | `GET turnos`, `GET disponibilidad`, `GET disponibilidad/mesas` | Fecha/turno/mesas reales; personas 1–6; franja llena → ofrecer horas/mesas alternativas (el server manda `mesas[]` en el 409); resumen en vivo con `role="status"` intacto |
| **T2.2** Preorden | (datos de `GET carta` ya traídos) | Carrito con `platos[{plato_id, cantidad}]` en el body del POST; plato no disponible → `409 plato-no-disponible` con mensaje claro |
| **T2.3** Datos y confirmación | `POST reservas`, `GET reservas/{folio}` | Éxito → confirmación con folio real del server; `409 conflicto` → alternativas; `409 capacidad` → mensaje y volver a elegir mesa; `.ics` se genera en cliente con los datos del recurso |
| **T2.4** "Deshacer" del alta | `PATCH reservas/{folio}/cancelar` | Cancela la reserva recién creada y vuelve a `/reservar` |
| **T2.5** Mis reservas | `GET mis-reservas`, `PATCH .../cancelar` | Próximas/pasadas del server; **quitar la siembra de reservas de ejemplo**; cancelación respeta la tolerancia del server (mostrar su error con mensaje claro, sin calcular la regla en el cliente); folio inexistente → EmptyState/not-found |
| **T2.6** Cuenta | `GET auth/me`, `POST auth/logout` | Datos de sesión reales (solo lectura: no hay endpoint de perfil, ver §6); cierre de sesión vía capa común |
| **T2.7** Tests | — | Reescribir los tests de disponibilidad/datos-confirmación/mis-reservas con MSW: éxito, 422, 409 con alternativas, 403, folio 404, vacío; `npm test` verde |

### Fase 3 — Limpieza (`feature/limpieza-integracion`, PR #3, ~1–2 días)

- **T3.1** Retirar código muerto de tu superficie: siembra de reservas de ejemplo,
  simulación determinista de ocupación, stores de mesas/carta/reservas si ya nadie los usa
  (avisar a B: las mesas/carta del panel ya no dependen de stores locales), cálculos locales
  de conflictos y folios.
- **T3.2** `localStorage` queda solo para: token (Fase 0), historial de contacto, borrador
  del widget. Documentarlo.
- **T3.3** README (secciones tuya): credenciales demo del cliente, límites actualizados
  (contacto y borrador siguen locales; token en `localStorage`).
- **T3.4** Suite completa + lint en verde; flujo manual punta a punta contra el deploy:
  registro → reserva con preorden → confirmación → mis reservas → cancelar.

---

## 4. Paquetes a instalar

**Ninguno.** Todo lo que necesitás ya está: MSW lo instaló el senior en la Fase 0, el
cliente HTTP es `apiFetch` (sin axios), las fechas las resuelven `lib/horario.js` y los
campos `fecha`/`fecha_larga` del server, y el estado global sigue siendo Context +
`useReducer`. Si creés necesitar una librería nueva, **no la instales**: pedila al senior
(instalarla vos rompería `package.json` en paralelo).

---

## 5. Estrategia de pruebas

- La suite actual (251 tests al arranque) valida reglas que ahora viven en el servidor.
  **No borrar tests sin reemplazo**: cada vista migrada pasa de sembrar `localStorage` a
  responder con handlers MSW con las **formas exactas** del OpenAPI; los tests de reglas de
  negocio puras (formato de teléfono, horarios) se convierten en tests de formato/UI sobre
  respuestas del API.
- Cada endpoint que consumas tiene al menos un handler MSW y al menos un caso de error
  (422/409/429 según corresponda) además del feliz.
- Antes de cada PR: `npm test` (verde) + `npm run lint` + una pasada manual contra
  `https://huarike-api.pomareda.dev` con la cuenta demo.

## 6. Riesgos y decisiones de adaptación

| # | Tema | Decisión |
|---|---|---|
| R1 | **El API no tiene endpoint de contacto** (ni migración ni ruta para mensajes) | El formulario queda local: historial en `localStorage` (como hoy) + nota visible de que el mensaje no sale del navegador. El contenido institucional (historia, equipo, reseñas) también es del frontend por diseño del backend |
| R2 | **Lista de espera**: `POST reservas` del cliente no acepta `estado`; el server responde 409 cuando la franja/mesa no está disponible | En `/reservar`, una franja llena ofrece horas y mesas alternativas (del 409) en lugar de crear una reserva en lista de espera. El badge "Lista de espera" se sigue **mostrando** para reservas que vengan con ese estado (las crea el panel). Si el negocio exige lista de espera desde el cliente, es un cambio del backend: reportarlo, no simularlo |
| R3 | **"Continuar con Google"** no existe en el backend | Sigue como atajo de demostración que llama al login con `demo@elhuarike.com` / `reservas2024` (el texto de ayuda actual ya lo advierte). Eliminarlo es un cambio de una línea si el docente lo pide |
| R4 | **Sin endpoint de perfil** (`auth/me` es de solo lectura) | La página "Cuenta" muestra datos sin edición. No inventar endpoint |
| R5 | **Recuperación de contraseña** (`auth/password/email` y `auth/password/reset` existen) | Opcional: si sobra tiempo en la Fase 2, agregar "olvidé mi contraseña" siguiendo el OpenAPI; si no, fuera de alcance |
| R6 | **CORS si el frontend se despliega** fuera de localhost | Pedir al senior/backend que agregue el origen en `FRONTEND_URL`. En desarrollo no hay problema |

## 7. Checklist de cierre (definition of done)

- [ ] Arrancaste **después** del visto bueno del senior, sobre `main` con la Fase 0 mergeada.
- [ ] Sitio público y área de cliente 100 % sobre la API; cero semillas de datos en tu superficie.
- [ ] Estado transicional de MisReservas cerrado (ya no lee el store local).
- [ ] `localStorage` solo para: token, historial de contacto, borrador del widget.
- [ ] `npm test` verde (con MSW) y `npm run lint` limpio.
- [ ] Flujo manual punta a punta contra el deploy: registro → reserva con preorden → confirmación → mis reservas → cancelar.
- [ ] README (tus secciones) actualizado.
- [ ] Ningún archivo de la capa común (senior) ni de la superficie de B tocado; cambios
      pedidos a la capa común hechos por el senior.
