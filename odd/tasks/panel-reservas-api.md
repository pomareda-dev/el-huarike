# Panel reservas → API (Fase 1)

Migrar las vistas de reservas del panel (`/panel/reservas*`) del store local a
`GET/POST/PATCH /panel/reservas*` del backend real, sobre la capa común de la Fase 0.
Rama `feature/panel-reservas-api` (PR #1 del plan). Commits en rebanadas; push y PR
solo cuando el usuario lo autorice tras revisar.

## Specs

- S1 (T1.1): "Filtros `fecha/turno/estado/texto` + paginación con `meta` real;
  `meta.resumen` en el header; skeleton mientras carga; vacío y **error con
  reintentar** (estado hasta ahora inalcanzable); `403` → login" — `GET reservas`.
- S2 (T1.2): "Historial desde el recurso (`historial[]`); contacto
  WhatsApp/llamada intacto; folio inexistente → estado not-found" —
  `GET reservas/{folio}`.
- S3 (T1.3): "Actualiza y refresca la lista; el resumen cambia porque viene del
  server" — `PATCH reservas/{folio}/estado`.
- S4 (T1.4): "Campos admin (`nombre, correo, telefono, estado?`) + los de reserva;
  `422` por campo; `409 conflicto` → ofrecer las `mesas[]` del body" —
  `POST reservas`. Nota OpenAPI: `mesa_id` es **obligatorio** en el alta del panel
  (OpenAPI manda sobre el plan).
- S5 (T1.5): "Validaciones y resumen en vivo intactos; historial se refleja al
  recargar el detalle" — `PUT|PATCH reservas/{folio}`.
- S6 (T1.6): "Descarga vía blob con token" — `GET reservas/export.csv`.
- S7 (T1.7): "Handlers MSW: lista paginada, filtros, vacío, error, alta ok, 422,
  409 con alternativas, estado, folio 404".
- S8 (preparación, plan §3): smoke test en vivo (`scripts/panel-smoke.sh`,
  cuenta demo `ana.quispe@elhuarike.pe` / `panel2026`) y fixtures con formas
  reales (`src/test/handlers-panel.js`).
- S9 (coordination): superficie restringida — sin editar capa común
  (`services/*`, slice sesión, `test/msw/server.js`, `package.json`) ni
  superficie de Junior A (`views/public|cliente`, `components/public|cliente`,
  `lib/{horario,cuenta,reservas,mesas,carta}.js`). `npm test` y `npm run lint`
  en verde antes de reportar.

## Tasks

| ID | Spec | Ruta | Commit |
|---|---|---|---|
| T0 Preparación: smoke script + corrida anotada + fixtures MSW base | S8 | inline | fe55f56 |
| T1.1 Lista del día sobre `GET reservas` (filtros/paginación/meta/skeleton/vacío/error/403→login) | S1 | inline | 055d2c4 |
| T1.2 Detalle sobre `GET reservas/{folio}` | S2 | inline | 5dbbba6 |
| T1.3 Confirmar/no-show/cancelar vía `PATCH estado` | S3 | inline | 5dbbba6 |
| T1.4 Alta telefónica vía `POST reservas` | S4 | inline | 5dbbba6 |
| T1.5 Edición vía `PUT|PATCH reservas/{folio}` | S5 | inline | 5dbbba6 |
| T1.6 Export CSV vía blob | S6 | inline | 055d2c4 |
| T1.7 Tests MSW de reservas | S7 | inline | 055d2c4 + 5dbbba6 |
| T9 Cierre: suite + lint verdes, reporte | S9 | inline | docs de cierre |

Nota de rebanado: los tres commits superan el objetivo de ~400 líneas
porque `handlers-panel.js` (464 líneas) y las vistas reescritas cuentan
como líneas autoraadas completas, no incrementales. La forma de entrega
(push + PR) la define el usuario al revisar.

## Log

- L1: "Implementa el plan de trabajo que se detalla en el documento
  @docs/plan-junior-b-integracion-api-panel.md de forma progresiva: Empieza con
  la Fase 1, primero crea la rama y haz los commits respectivos, luego yo lo voy
  a revisar, y si todo está correcto te diré que hagas el push y el PR de esa
  rama antes de seguir con la siguiente fase. Si hay algo que no está claro
  hazme todas las preguntas necesarias."
- L2: autorización del usuario (ask_user_question): leer
  `~/idat/huarike-api/docs/openapi.yaml` y `routes/api.php`; correr el smoke test
  en vivo con la cuenta demo del plan.
- L3: hallazgo OpenAPI: `POST /panel/reservas` exige `mesa_id` (required), pese
  a que el plan lo marcaba opcional — manda el OpenAPI (regla del propio plan).
  El alta del panel requiere elegir mesa (o recibir 422 de `mesa_id`).
- L4: verificación de cierre: `npm test` verde (35 archivos, 279 tests,
  incluidos los 20 de reservas del panel) y `npm run lint` sin errores.
  Smoke en vivo anotado en odd/tasks/evidencia/panel-smoke-fase1.txt:
  login admin OK; mesas/carta/usuarios seedeados en el deploy pero CERO
  reservas (DemoSeeder "solo local" no está en el deploy) — las vistas se
  probaron también vacías.
- L5: adaptaciones documentadas frente al prototipo: (a) el contador de
  reservas del turno en la ayuda del filtro pasó a ser solo el nombre del
  turno (el server no expone ese conteo sin un pedido extra); (b) la
  sub-línea "Creada el…" del detalle se arma desde la entrada `creacion`
  del `historial[]` (el recurso no trae `creada_en`); (c) el botón
  "Exportar CSV" vive en el header de la lista (antes el CSV solo estaba
  en Reportes, Fase 3); (d) el 404 del API llega con el cuerpo real
  `{"message":"api.not_found"}` — la UI muestra su propio texto not-found.
- L6 (corrección del usuario tras su revisión): "la primera vez que ingreso a
  la vista de 'Reservas', solo puedo ver las reservas de 'Hoy' y no hay forma
  de cambiar el día para ver las de mañana o de la siguiente semana, corrige
  ese defecto." → filtro "Día" (input date) en la lista: la fecha es editable,
  se repregunta al servidor y reentra en la paginación; el título pasa de
  "Reservas de hoy" a "Reservas del día". Test nuevo con cambio de fecha.
