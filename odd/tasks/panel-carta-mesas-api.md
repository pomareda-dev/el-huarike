# Panel mesas/carta/categorías/platos → API (Fase 2)

Migrar las vistas de mesas, carta, categorías y platos del panel (`/panel/mesas`,
`/panel/carta`, `/panel/categorias`, `/panel/platos*`) del store local (`elhuarike.mesas.v1`,
`elhuarike.carta.v1`) a los endpoints reales `GET/POST/PUT|PATCH/DELETE /panel/mesas`,
`GET /panel/carta`, CRUD de categorías/platos y `POST /panel/platos/{id}/foto`, sobre la
capa común de la Fase 0 y los patrones de la Fase 1 (`views/panel/api.js`,
`useRecursoPanel`). Rama `feature/panel-carta-mesas-api` (PR #2 del plan). Commits en
rebanadas; push y PR solo cuando el usuario lo autorice tras revisar.

## Specs

- S1 (T2.1): "Resumen desde `GET mesas`; switches con `role="switch"` intactos;
  borrar mesa con reservas → mostrar el error del server tal cual" — mesas:
  `GET mesas` (`{mesas[], asientos_activos}`), `POST`, `PUT` (zona/capacidad, número
  asignado por el server), `PATCH activar|desactivar`, `DELETE` (409 →
  `motivo: mesa-con-reservas`).
- S2 (T2.2): "`{resumen, categorias}` reemplaza el store local; sincronizada por
  diseño con `/carta` pública y la preorden (una sola carta en el server)" — la vista
  Carta del panel consume `GET /panel/carta`; `resumen` del server en el header;
  paginación de filas queda como detalle de UI (endpoint sin paginar).
- S3 (T2.3): "Crear/renombrar/ordenar (`posicion`)/desactivar; no hay listado propio:
  se deriva de `GET carta` y se refresca tras cada mutación" — categorías vía
  `POST categorias`, `PUT categorias/{id}` (nombre/posicion/activa), `DELETE`
  (409 → `motivo: categoria-con-platos`).
- S4 (T2.4): "Formulario con validación (`precio>0`, `etiquetas ≤10`);
  `disponible: false` → "Agotado" en sitio y preorden (regla del server, solo la
  mostrás)" — platos vía `POST/PUT/DELETE platos`, `categoria_id` numérico,
  `422` pintado por campo.
- S5 (T2.5): "Multipart, jpg/jpeg/png/webp ≤4 MB; preview con `fotoUrl()`; error de
  tipo/tamaño con mensaje del server" — "Cambiar foto" (antes deshabilitado) vía
  `POST platos/{plato}/foto` con `multipart/form-data` campo `foto`.
- S6 (T2.6): "CRUD por recurso, subida de foto (FormData con MSW), 422, foto
  inválida, vacío" — handlers MSW en `src/test/handlers-panel.js` con las formas
  exactas del deploy (verificadas en vivo, abajo) y tests por vista incluidos
  carga/vacío/error con reintentar.
- S7 (coordenación): superficie restringida — sin editar capa común
  (`services/*`, slice sesión, `test/msw/server.js`, `package.json`) ni superficie de
  Junior A (`views/public|cliente`, `components/public|cliente`,
  `lib/{horario,cuenta,reservas,mesas,carta}.js`). Los stores `MesasProvider` /
  `CartaProvider` NO se eliminan en esta fase (Junior A y las vistas de Fase 3 aún
  los consumen); las vistas del panel dejan de usarlos. `npm test` y `npm run lint`
  en verde antes de reportar.
- S8 (decisiones del usuario, 2026-12-05): el indicador por mesa "Ocupada ahora ·
  libre HH:MM / Próxima reserva" se **quita** (el API no expone ocupación por mesa y
  el plan exige cero reglas de negocio en cliente) y se **documenta como pedido al
  backend** para una fase futura; botones de **borrar** agregados para mesa,
  categoría y plato (confirmación + error del server tal cual).

Formas reales verificadas en vivo (smoke 2026-12-05, deploy):
`GET /panel/mesas` → `{"mesas":[{id:1,numero:1,zona:"Salón",capacidad:2,activa:true,
actualizado_en:...}],"asientos_activos":38}`; `GET /panel/carta` →
`{"resumen":{categorias:8,platos:22,disponibles:21,agotados:1},"categorias":[{id,
nombre,posicion,activa,platos:[{id,categoria_id,nombre,descripcion,precio,etiquetas,
foto,disponible,actualizado_en}],actualizado_en}]}`.

## Tasks

| ID | Spec | Ruta | Commit |
|---|---|---|---|
| T2.1 Mesas: lista/resumen/crear/editar/activar/borrar contra API + estados carga/vacío/error | S1, S8 | inline | 6bef689 |
| T2.2 Carta del panel contra `GET carta` (resumen server, toggle disponible, duplicar vía POST, fotoUrl) | S2 | inline | c93722a |
| T2.3 Categorías: crear/renombrar/ordenar por `posicion`/desactivar/borrar + refetch tras cada mutación | S3, S8 | inline | 295d331 |
| T2.4 Platos: alta/edición (PUT con categoria_id)/borrar; 422 por campo | S4, S8 | worker (mx41ra95) | e3ca8ce |
| T2.5 Cambiar foto: multipart directo (fetch + ApiError.desdeRespuesta), preview fotoUrl, errores server | S5 | worker (mx41zaik) | dfd93ef |
| T2.6 Tests: handlers MSW por recurso + carga/vacío/error/reintentar por vista + foto FormData | S6 | distribuido en T2.1–T2.5 | 6bef689…dfd93ef |
| T2.9 Cierre: suite + lint verdes, evidencia de commits, reporte; push/PR solo con autorización | S7 | inline | (docs de cierre) |

Nota de rebanado: cada vista reescrita cuenta como líneas autoraadas completas
(no incrementales), así que las cinco rebanadas superan el objetivo de ~400
líneas cada una; la forma de entrega (push + PR) la define el usuario al
revisar.

## Log

- L1: "Continua con la fase 2 del plan @docs/plan-junior-b-integracion-api-panel.md ,
  crea la rama, haz los commits y espera mi verificación antes de hacer el push y PR.
  Haz todas las preguntas necesarias."
- L2 (2026-12-05, decisiones): quitar el indicador de ocupación por mesa y dejarlo
  documentado como pedido al backend (feature futuro); agregar botones de borrar para
  mesa, categoría y plato. Contrato verificado contra `~/idat/huarike-api/docs/openapi.yaml`
  (manda sobre el plan donde difiera): `PUT categorias/{id}` acepta `posicion`;
  `DELETE mesas` → 409 `mesa-con-reservas`; `DELETE categorias` → 409
  `categoria-con-platos`; `POST mesas` sin `numero` (lo asigna el server);
  `GET carta` sin paginación.
- L3 (cierre, 2026-12-05): Fase 2 implementada en 5 commits sobre
  `feature/panel-carta-mesas-api` (ver tabla de Tasks). `npm test` 300/300
  y `npm run lint` limpios en main HEAD de la rama. T2.4 y T2.5 delegados a
  `gentle-ai-worker` por backstop de contexto, con RED observado por el worker
  y suite+lint reverificados por el padre antes de cada commit. T2.6 quedó
  distribuido en las rebanadas: mesas 10 tests, carta 9, categorías 10,
  platos 8 + foto 4 (CRUD por recurso, 422 por campo, 409 con motivo,
  vacío, error con reintentar, 403→login, foto FormData válida/inválida/4 MB).
  Deuda menor registrada por los workers: los skeletons nuevos
  (`panel-mesa__skeleton`, `panel-carta__skeleton`,
  `panel-categorias__skeleton`, `panel-plato__skeleton`) y
  `.panel-foto-error` no tienen reglas CSS (los estilos son superficie
  compartida; el `.panel-skeleton` base sí existe); y el toast
  `exitoBorrar` del borrado de plato no llega a verse porque navega de
  inmediato a la carta. El indicador de ocupación por mesa se quitó (S8):
  pedir al backend un campo de ocupación por mesa en `GET /panel/mesas`
  como feature futuro.
