# Plan de trabajo — Junior B: panel administrativo sobre la API

> Objetivo: migrar el **panel administrativo** (`/panel/*`) de El Huarike desde `localStorage`
> hacia el backend real (`https://huarike-api.pomareda.dev`), en paralelo con tu workmate
> (Junior A), que migra el sitio público y el área de cliente. La capa común (cliente HTTP,
> sesión, fotos, mocks) ya la construyó y mergeó el senior en la
> [Fase 0](./plan-senior-fase-0-infraestructura-api.md). Plan complementario:
> [`plan-junior-a-integracion-api-publico-cliente.md`](./plan-junior-a-integracion-api-publico-cliente.md).

## Camino rápido

1. **Preparación** (~1–2 días, mientras el senior construye la Fase 0): leer el contrato,
   probar los endpoints del panel en vivo con cURL y preparar los fixtures de MSW.
   **Sin commits que toquen archivos compartidos.**
2. **Ramatear** desde `main` **solo después del visto bueno del senior** a la Fase 0.
3. **Fase 1** (`feature/panel-reservas-api` → PR #1): reservas del panel.
4. **Fase 2** (`feature/panel-carta-mesas-api` → PR #2): mesas, carta, categorías, platos, fotos.
5. **Fase 3** (`feature/panel-calendario-reportes-usuarios-api` → PR #3): calendario,
   reportes, usuarios y, si sobra tiempo, polling de cambios.

Cada fase termina con `npm test` y `npm run lint` en verde y un PR por fase (≈ ≤400 líneas
de cambio). Duración estimada sobre reloj de junior: **8–11 días** (la preparación corre en
paralelo a la Fase 0, así que el calendario total no se alarga).

---

## 0. Contexto: dónde estamos y a dónde vamos

El panel hoy es una maqueta completa **sin backend**: sus 12 mesas, carta, usuarios y reservas
viven en `localStorage` (`elhuarike.mesas.v1`, `elhuarike.carta.v1`, etc.) con reglas de
negocio calculadas en el cliente. El backend ya existe: **Laravel 12 + Sanctum**, con un grupo
de rutas `/api/v1/panel/**` exclusivo para administradores activos, donde **las reglas de
negocio (conflictos, último admin, capacidad) las valida el servidor** — tu trabajo es que la
UI consuma esa API y muestre sus respuestas y errores, no reimplementar las reglas. El login
admin y las guardas por rol ya funcionan contra el API (Fase 0 del senior).

| Área | Antes (localStorage) | Después (API) |
|---|---|---|
| Reservas del panel | Store local + folios calculados en cliente | `GET /panel/reservas` (paginado, filtros, `meta.resumen`) |
| Alta telefónica | Store local | `POST /panel/reservas` (con nombre/correo/teléfono del cliente) |
| Confirmar / no-show / cancelar | Store local | `PATCH /panel/reservas/{folio}/estado` |
| Mesas | `elhuarike.mesas.v1` | `GET/POST/PATCH /panel/mesas`, activar/desactivar |
| Carta / categorías / platos | `elhuarike.carta.v1` | `GET /panel/carta`, CRUD de categorías y platos |
| "Cambiar foto" | Deshabilitado (sin almacenamiento) | `POST /panel/platos/{id}/foto` — **ahora es funcional** |
| Reportes / KPIs | Calculados en cliente | `GET /panel/reportes?fecha` y `/panel/reportes/rango` |
| Calendario | Calculado en cliente | `GET /panel/calendario?anio&mes` y `/panel/calendario/semana?fecha` |
| Usuarios | Store local + reglas propias | `GET/POST/PATCH /panel/usuarios/**` (el server aplica las guardas) |
| Exportar CSV | Generado en cliente | `GET /panel/reservas/export.csv` y `/panel/usuarios/export.csv` |

Importante: el estado vacío "No pudimos cargar las reservas" del prototipo **ahora sí es
alcanzable** — tenés que diseñarlo para todos los endpoints (carga, vacío, error, reintento).

---

## 1. Reglas de coordinación (no negociables)

Trabajás en paralelo con el Junior A (sitio público + cliente). La frontera es por
**superficie de edición**:

### Tu superficie (podés editar libremente)

| Superficie | Notas |
|---|---|
| `src/views/panel/**` y sus tests | Todas las vistas del panel |
| `src/components/panel/**` | Componentes del panel |
| `src/lib/panel.js`, `src/lib/panelDemo.js` | Filtros/paginación/ocupación se convierten en helpers de UI sobre respuestas del API; `panelDemo.js` se elimina en tu Fase 3 |
| `src/store/` (slices de mesas/carta del panel) | Los adaptás o eliminás según la fase. **El slice de sesión es del senior: no lo edites** |
| `src/styles/panel*.css` | Estilos del panel |
| `src/test/**/handlers-panel*` | Tus fixtures MSW (la base `server.js` la dejó el senior) |
| `scripts/panel-smoke.sh` | Tu script de verificación en vivo (lo creás en la preparación) |
| `README.md` (sección "Panel administrativo") | Actualizala en tu Fase 3 |

### Superficie de otros (NO tocar)

- **Capa común (senior)**: `src/services/api.js`, `src/services/auth.js`,
  `src/services/foto.js`, slice de sesión, `src/test/msw/server.js`, `package.json`.
  **Consumís** `apiFetch`, `fotoUrl` y la sesión **de solo lectura**. Si te falta algo en la
  capa común (p. ej. un helper nuevo), lo pedís por comentario en tu PR o de palabra; no lo
  editás vos.
- **Sitio público / cliente (Junior A)**: `src/views/public/**`, `src/views/cliente/**`,
  `src/components/public/**`, `src/components/cliente/**`, `src/lib/{horario,cuenta,reservas,
  mesas,carta}.js`, `src/styles/{public,cliente}.css`, sus tests y handlers.
- Conflicto en `README.md` (lo tocan los tres): rebase tuyo, el cambio de la capa común
  gana; avisá si el conflicto es con una sección de A.

### Reglas de Git

- **No abrir tu rama de feature hasta el visto bueno del senior** a la Fase 0. Mientras
  tanto, tu preparación (§3) no requiere commits sobre archivos compartidos.
- Una rama por fase, nacida de `main` actualizada; commits convencionales (`feat:`, `fix:`,
  `test:`, `docs:`, `chore:`); PR por fase con checklist.
- Antes de abrir el PR: `git pull origin main` + `npm test` + `npm run lint`.

---

## 2. Contrato del API que te toca

Referencia autoritativa: `~/idat/huarike-api/docs/openapi.yaml` y
`~/idat/huarike-api/routes/api.php:73-118`. Si algo de este plan contradice al OpenAPI,
**manda el OpenAPI**. Base URL: `https://huarike-api.pomareda.dev/api/v1`.

Todo el panel requiere: **token Bearer de Sanctum** (ya resuelto por `apiFetch` y la sesión
de la Fase 0) + cuenta con `rol: admin` y `activa: true`. Sin sesión o con cuenta cliente →
`403 { message }` (la UI redirige al login igual que hace hoy `RequiereAdmin`). Throttle del
grupo panel: **120 req/min/usuario** → `429`.

Cuenta admin de demostración (seeder; el senior la verificó en la Fase 0):
`ana.quispe@elhuarike.pe` / `panel2026`. El `DemoSeeder` (reservas `HRK-9001…`) está
documentado como "solo local": **no asumas que existen datos demo en el deploy**; todas tus
vistas deben verse correctas también vacías.

### Rutas del panel (todas bajo `/api/v1/panel`)

| Grupo | Endpoints |
|---|---|
| **Reservas** | `GET reservas` (paginado), `POST reservas`, `GET reservas/{folio}`, `PUT\|PATCH reservas/{folio}`, `PATCH reservas/{folio}/estado`, `GET reservas/export.csv` |
| **Mesas** | `GET mesas`, `POST mesas`, `PUT\|PATCH mesas/{mesa}`, `PATCH mesas/{mesa}/activar`, `PATCH mesas/{mesa}/desactivar`, `DELETE mesas/{mesa}` |
| **Carta** | `GET carta` → `{ resumen, categorias }` |
| **Categorías** | `POST categorias`, `PUT\|PATCH categorias/{categoria}`, `DELETE categorias/{categoria}` (no hay listado propio: se deriva de `GET carta`) |
| **Platos** | `POST platos`, `PUT\|PATCH platos/{plato}`, `DELETE platos/{plato}`, `POST platos/{plato}/foto` |
| **Promociones** | `GET promociones`, `POST promociones`, `PUT\|PATCH promociones/{promocion}`, `DELETE promociones/{promocion}`, `POST promociones/{promocion}/foto` |
| **Horarios** | `GET horarios`, `POST horarios`, `PUT\|PATCH horarios/{horario}`, `DELETE horarios/{horario}` |
| **Turnos** | `GET turnos`, `POST turnos`, `PUT\|PATCH turnos/{turno}`, `DELETE turnos/{turno}` |
| **Usuarios** | `GET usuarios/resumen`, `GET usuarios` (paginado), `POST usuarios`, `PUT\|PATCH usuarios/{usuario}`, `PATCH usuarios/{usuario}/activar`, `PATCH usuarios/{usuario}/desactivar`, `PATCH usuarios/{usuario}/rol`, `GET usuarios/export.csv` |
| **Reportes** | `GET reportes?fecha`, `GET reportes/rango?desde&hasta` (máx. 366 días) |
| **Calendario** | `GET calendario?anio&mes`, `GET calendario/semana?fecha` |
| **Cambios** | `GET cambios?desde=<ISO>` (para polling) |

### Filtros y cuerpos clave

- `GET reservas`: `?fecha=&turno=<slug>&estado=&texto=&page=`. Estados:
  `todos|pendiente|confirmada|por-confirmar|lista-espera|no-show|finalizada|cancelada`.
  Respuesta: `{ data: [...], meta: { pagina, por_pagina (6), total, total_paginas, desde,
  hasta, resumen: { reservas, personas } } }`.
- `POST reservas` (alta telefónica): body de reserva (`fecha, hora, personas 1–6, mesa_id?,
  notas?, platos?: [{ plato_id, cantidad 1–20 }]`) **más** `nombre, correo, telefono` y
  `estado?` opcional. Validación → `422 { message, errors: { campo: [msgs] } }`.
- `GET usuarios`: `?texto=&rol=todos|admin|cliente&estado=todas|activa|inactiva&page=`.
- Horario: `{ nombre, dias: [0–6], abre, cierra, activa }`. Turno: id tipo **slug string**
  (`almuerzo`, `cena`), con `slots`.

### Recursos (snake_case, reservas por folio sin `id`)

- `Reserva`: `folio, fecha, fecha_larga, hora, turno, personas, estado, estado_etiqueta,
  nombre, correo, telefono, notas, subtotal, creada_por, tolerancia_minutos, mesa{...}|null,
  platos[{plato_id, nombre, precio, cantidad, importe}], historial[{tipo, texto, autor,
  cuando}], actualizado_en`.
- `Mesa`: `id, numero, zona (Salón|Terraza), capacidad, activa`.
- `Categoria`: `id, nombre, posicion, activa, platos[]`.
- `Plato`: `id, categoria_id, nombre, descripcion, precio (float), etiquetas[] (≤10), foto,
  disponible, actualizado_en`.
- `Promocion`: `id, nombre, slug, destacada, vigencia, categoria (desayunos|almuerzos|familia),
  condiciones[], codigo, precio_texto, foto, activa`.
- `User`: `id, nombre, correo, telefono, rol (admin|cliente), activa, creado_en, actualizado_en`.

### Contrato de errores (la capa común ya lo normaliza en `ApiError`)

| Situación | Cómo llega | Qué hacer en UI |
|---|---|---|
| Validación | `422` → `ApiError.errors` por campo | Pintar `errors` por campo en el formulario, como hoy |
| Regla de negocio | `409` → `ApiError.motivo` — usuarios: `ultimo-admin`; reservas: `conflicto\|capacidad\|mesa-inactiva\|plato-no-disponible` (+ `mesas[]` alternativas) | Mostrar el motivo **escrito**, no un botón gris |
| Sin permiso / folio ajeno | `403` / `404` → `message` | Mensaje + volver a la lista; 403 de sesión → login |
| Exceso de requests | `429` → `message` (120/min) | "Esperá un momento" |

### Detalles que te van a ahorrar horas

- **Fotos**: el API devuelve rutas **relativas** (`storage/platos/abc.jpg`); usá el helper
  `fotoUrl()` de la capa común. Subida: `POST .../foto` con `multipart/form-data`, campo
  `foto`, jpg/jpeg/png/webp, **máx. 4 MB**; respuesta `{ foto: "storage/..." }`.
- **Export CSV**: descargalo con `apiFetch` (token) → blob → `<a download>`; un enlace directo
  no lleva el header de autorización.
- **Paginación de 6 por página**: ajustá tu `Paginacion` actual a los campos de `meta`
  (`pagina`, `total_paginas`, `total`).
- **`resumen` gratis**: la lista de reservas trae `meta.resumen {reservas, personas}` y
  `GET usuarios/resumen` trae el resumen de usuarios: usalos en los headers de las vistas en
  lugar de calcularlos.

---

## 3. Preparación (mientras el senior construye la Fase 0, ~1–2 días, sin tocar archivos compartidos)

1. **Leer el contrato completo**: `~/idat/huarike-api/docs/openapi.yaml` (secciones `/panel`)
   y `~/idat/huarike-api/docs/backend-laravel-requisitos.md` (§5 módulos, §6 errores).
2. **Smoke test en vivo** — crear `scripts/panel-smoke.sh` (tu superficie) y correrlo:

```bash
TOKEN=$(curl -s -X POST https://huarike-api.pomareda.dev/api/v1/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"correo":"ana.quispe@elhuarike.pe","password":"panel2026"}' | sed -n 's/.*"token":"\([^"]*\)".*/\1/p')
curl -s -H "Authorization: Bearer $TOKEN" \
  'https://huarike-api.pomareda.dev/api/v1/panel/reservas?fecha=hoy'   # ajustar fecha
curl -s -H "Authorization: Bearer $TOKEN" https://huarike-api.pomareda.dev/api/v1/panel/carta
curl -s -H "Authorization: Bearer $TOKEN" https://huarike-api.pomareda.dev/api/v1/panel/mesas
curl -s -H "Authorization: Bearer $TOKEN" https://huarike-api.pomareda.dev/api/v1/panel/usuarios
curl -s -H "Authorization: Bearer $TOKEN" https://huarike-api.pomareda.dev/api/v1/panel/reportes
curl -s -H "Authorization: Bearer $TOKEN" https://huarike-api.pomareda.dev/api/v1/panel/calendario
```

   Anotar: ¿login admin funciona? ¿hay reservas/carta/usuarios reales en el deploy? ¿El CSV
   descarga? Si el login admin da `401` (el senior ya lo habrá verificado en la Fase 0),
   avisarle: son seeders del deploy, tarea del backend; trabajá con MSW mientras tanto.
3. **Tabla de mapeo** store↔endpoint: para cada vista del panel, qué acción del store actual
   se reemplaza por qué endpoint. Revisala con el senior en 15 minutos antes de ramificarte.
4. **Fixtures MSW del panel** (`src/test/handlers-panel.js`, tu superficie): respuestas de
   ejemplo por endpoint (copia las formas exactas de tus cURL, no las inventes).

✅ Criterio de salida de la preparación: smoke test corrido con resultados anotados, tabla de
mapeo revisada, fixtures con formas reales.

---

## 4. Fases y tareas

### Fase 1 — Reservas (`feature/panel-reservas-api`, PR #1, ~2–3 días)

| Tarea | Endpoint(s) | Criterio de aceptación |
|---|---|---|
| **T1.1** Lista del día | `GET reservas` | Filtros `fecha/turno/estado/texto` + paginación con `meta` real; `meta.resumen` en el header; skeleton mientras carga; vacío y **error con reintentar** (estado hasta ahora inalcanzable); `403` → login |
| **T1.2** Detalle | `GET reservas/{folio}` | Historial desde el recurso (`historial[]`); contacto WhatsApp/llamada intacto; folio inexistente → estado not-found |
| **T1.3** Confirmar / no-show / cancelar | `PATCH reservas/{folio}/estado` | Actualiza y refresca la lista; el resumen cambia porque viene del server |
| **T1.4** Alta telefónica | `POST reservas` | Campos admin (`nombre, correo, telefono, estado?`) + los de reserva; `422` por campo; `409 conflicto` → ofrecer las `mesas[]` del body |
| **T1.5** Edición | `PUT\|PATCH reservas/{folio}` | Validaciones y resumen en vivo intactos; historial se refleja al recargar el detalle |
| **T1.6** Export CSV | `GET reservas/export.csv` | Descarga vía blob con token |
| **T1.7** Tests | — | Handlers MSW: lista paginada, filtros, vacío, error, alta ok, 422, 409 con alternativas, estado, folio 404 |

### Fase 2 — Mesas, carta, categorías y platos (`feature/panel-carta-mesas-api`, PR #2, ~2–3 días)

| Tarea | Endpoint(s) | Criterio de aceptación |
|---|---|---|
| **T2.1** Mesas | `GET mesas`, `POST`, `PUT\|PATCH`, `activar/desactivar`, `DELETE` | Resumen desde `GET mesas`; switches con `role="switch"` intactos; borrar mesa con reservas → mostrar el error del server tal cual |
| **T2.2** Carta (vista panel) | `GET carta` | `{resumen, categorias}` reemplaza el store local; sincronizada por diseño con `/carta` pública y la preorden (una sola carta en el server) |
| **T2.3** Categorías | `POST`, `PUT\|PATCH`, `DELETE categorias` | Crear/renombrar/ordenar (`posicion`)/desactivar; no hay listado propio: se deriva de `GET carta` y se refresca tras cada mutación |
| **T2.4** Platos | `POST`, `PUT\|PATCH`, `DELETE platos` | Formulario con validación (`precio>0`, `etiquetas ≤10`); `disponible: false` → "Agotado" en sitio y preorden (regla del server, solo la mostrás) |
| **T2.5** **Cambiar foto** (antes deshabilitado) | `POST platos/{plato}/foto` | Multipart, jpg/jpeg/png/webp ≤4 MB; preview con `fotoUrl()`; error de tipo/tamaño con mensaje del server |
| **T2.6** Tests | — | CRUD por recurso, subida de foto (FormData con MSW), 422, foto inválida, vacío |

### Fase 3 — Calendario, reportes, usuarios (`feature/panel-calendario-reportes-usuarios-api`, PR #3, ~2–3 días)

| Tarea | Endpoint(s) | Criterio de aceptación |
|---|---|---|
| **T3.1** Calendario | `GET calendario?anio&mes`, `GET calendario/semana?fecha` | Vista mes/semana con datos del server; navegación entre meses repregunta al API; días pasados según el server |
| **T3.2** Reportes | `GET reportes?fecha`, `GET reportes/rango?desde&hasta` | KPIs y ocupación del server; rango >366 días → `422` con mensaje; CSV de reservas ya cubierto en Fase 1 |
| **T3.3** Usuarios | `GET usuarios`, `POST`, `PUT\|PATCH`, `activar/desactivar/rol`, `GET usuarios/resumen`, `GET usuarios/export.csv` | Filtros `texto/rol/estado` + paginación `meta`; guardas del server: desactivar el último admin → `409 motivo: ultimo-admin` con el motivo **escrito**; rol switch y export vía blob |
| **T3.4** (Opcional, si sobra tiempo) polling | `GET cambios?desde` | Refresco automático de la lista de reservas (intervalo prudente, p. ej. 30 s, respetando 120 req/min) |
| **T3.5** (Opcional) promociones / horarios / turnos | CRUD de `promociones`, `horarios`, `turnos` | Solo si el alcance lo pide el docente: los endpoints existen y el panel hoy no tiene pantalla para gestionarlos — coordinarlo como alcance extra, no meterlo de contrabando |
| **T3.6** Limpieza + docs | — | Quitar `src/lib/panelDemo.js` (siembra demo) y stores muertos (avisar a A: sus vistas ya no dependen de ellos); README sección panel (credenciales admin demo, CSV, foto funcional); suite + lint verdes |

---

## 5. Paquetes a instalar

**Ninguno.** La capa común (`apiFetch`, `fotoUrl`, sesión) y MSW los dejó el senior en la
Fase 0, y tus fixtures viven en tu superficie. El CSV lo entrega el server (`export.csv`) y
los gráficos siguen siendo barras CSS como hoy. Si creés necesitar una librería nueva
(fechas, tablas, CSV), **no la instales**: pedila al senior — instalarla vos rompería
`package.json` en paralelo.

---

## 6. Estrategia de pruebas

- Reescribí los tests del panel (`views/panel/*.test.jsx`, `lib/panel.test.js`) para que la
  data venga de handlers MSW con las **formas exactas** que viste en el smoke test.
- Cada endpoint consumido: al menos un caso feliz + su caso de error típico (`403` de sesión,
  `422` de formulario, `409 ultimo-admin`/`conflicto`, `429`).
- Los estados vacíos y de error ahora son reales: agregá un test por vista que fuerce error
  de red y verifique el mensaje con reintentar.
- Antes de cada PR: `npm test` + `npm run lint` + una pasada manual contra el deploy con la
  cuenta admin.

## 7. Riesgos y decisiones de adaptación

| # | Tema | Decisión |
|---|---|---|
| R1 | **Seeders/datos del deploy desconocidos** | El smoke test lo verifica (y el senior ya lo hizo en la Fase 0). Si no hay datos demo, todas tus vistas deben verse correctas vacías (EmptyStates) y podés crear datos reales desde el propio panel (mesas, categorías, platos, reservas) |
| R2 | **"Configuración" del sidebar** sigue sin frame ni endpoint | No se implementa (decisión vigente del prototipo) |
| R3 | **Categorías sin endpoint de listado** ni `show` | Se derivan de `GET carta` y se refrescan tras cada mutación |
| R4 | **Guardas de usuarios en el server** (`ultimo-admin`, no desactivar cuenta propia) | No las reimplementes: intentás la acción y mostrás el `409` con su motivo escrito. La UI puede además deshabilitar el control propio como cortesía visual |
| R5 | **Export CSV con token** | Siempre blob por `apiFetch`; nunca `<a href>` directo |
| R6 | **CORS** | En desarrollo (`localhost:5173`) ya está permitido. Si el frontend se despliega a otro origen, pedirlo al senior/backend (`FRONTEND_URL`) |
| R7 | **Conflicto posible en `README.md`** | Lo tocás recién en tu Fase 3, cuando A ya mergeó sus secciones; rebase y avisá |

## 8. Checklist de cierre (definition of done)

- [ ] Preparación completada **antes** del visto bueno (smoke test, mapeo, fixtures).
- [ ] Ramas abiertas **solo después** del visto bueno del senior, sobre `main` con la Fase 0.
- [ ] Reservas, mesas, carta, categorías, platos (con foto), calendario, reportes y usuarios
      100 % sobre `/panel/**`; cero cálculo local de reglas de negocio.
- [ ] "Cambiar foto" funcional; export CSV descarga con token.
- [ ] Estados de carga/vacío/error con reintentar en todas las vistas del panel.
- [ ] `npm test` verde (MSW) y `npm run lint` limpio.
- [ ] Paseo manual completo contra el deploy: login admin → lista con filtros → alta
      telefónica → confirmar → reportes → usuarios (con 409 de último admin provocado).
- [ ] README (sección panel) actualizado; `panelDemo.js` retirado.
- [ ] Ningún archivo de la capa común (senior) ni de la superficie de A tocado; cambios
      pedidos a la capa común hechos por el senior.
