# Panel calendario/reportes/usuarios → API (Fase 3)

Migrar calendario, reportes y usuarios del panel (`/panel/calendario`, `/panel/reportes`,
`/panel/usuarios`) de los stores/calculo local a los endpoints reales
`GET /panel/calendario?anio&mes` + `GET /panel/calendario/semana?fecha`,
`GET /panel/reportes?fecha` + `GET /panel/reportes/rango?desde&hasta`,
`GET/POST/PUT|PATCH /panel/usuarios/**` (+ `resumen`, `export.csv`), sobre la capa común de
la Fase 0 y los patrones de Fase 1/2 (`views/panel/api.js`, `useRecursoPanel`). Alcance extra
aprobado por el usuario: polling de `GET /panel/cambios?desde` y CRUD de promociones,
horarios y turnos. Limpieza final: quitar `src/lib/panelDemo.js` y stores muertos; README
(sección panel). Rama `feature/panel-calendario-reportes-usuarios-api` (PR #3 del plan).
Commits en rebanadas; push y PR solo cuando el usuario lo autorice tras revisar.

## Specs

- S3.1 (T3.1): "Vista mes/semana con datos del server; navegación entre meses repregunta al
  API; días pasados según el server" — `GET calendario?anio&mes` → `{anio, mes, celdas[]}`
  (42 celdas, lunes primero) y `GET calendario/semana?fecha` → `{desde, hasta, celdas[7]}`
  (`CeldaCalendario`: `fecha, dia, del_mes, pasado, es_hoy, reservas, personas,
  ocupacion{almuerzo, cena, promedio}, ocupadas_pico, mesas_activas`). El panel del día
  (franjas por slot + CTA "Reservar en HH:MM") consume además el endpoint público
  `GET /disponibilidad?fecha&personas` (`slots[{hora, turno, estado:
  disponible|alta-demanda|ocupado, mesas_libres, resumen, pico}]`) — decisión del
  usuario L3; lectura, sin editar superficie de A.
- S3.2 (T3.2): "KPIs y ocupación del server; rango >366 días → `422` con mensaje; CSV de
  reservas ya cubierto en Fase 1" — `GET reportes?fecha` → `Metricas` (`fecha, reservas,
  comensales, no_show, porcentaje_no_show, reservas_ayer, delta, mesas_activas,
  ocupacion{almuerzo, cena, promedio, por_turno}`) y `GET reportes/rango?desde&hasta` →
  `{desde, hasta, dias[{fecha, reservas, comensales, ocupacion}]}`. `Metricas` **no trae
  `capacidad`**: la línea "capacidad" se muestra con datos del server (`mesas_activas`) y
  la capacidad como tal se documenta como pedido al backend (decisión del usuario L3);
  cero cálculo local.
- S3.3 (T3.3): "Filtros `texto/rol/estado` + paginación `meta`; guardas del server:
  desactivar el último admin → `409 motivo: ultimo-admin` con el motivo **escrito**; rol
  switch y export vía blob" — `GET usuarios` (paginado), `POST usuarios`, `PUT|PATCH
  usuarios/{id}`, `PATCH activar|desactivar|rol`, `GET usuarios/resumen`,
  `GET usuarios/export.csv` (blob con token, nunca `<a href>` directo).
- S3.4 (T3.4, aprobado por el usuario): polling de `GET /panel/cambios?desde=<ISO>` —
  refresco automático de la lista de reservas, intervalo prudente (~30 s) respetando el
  throttle de 120 req/min; un error de red durante el polling no rompe la vista.
- S3.5 (T3.5, aprobado por el usuario — alcance extra): CRUD completo de promociones,
  horarios y turnos — `GET/POST/PUT|PATCH/DELETE` de cada recurso, `POST
  promociones/{promocion}/foto` (multipart), pantallas nuevas del panel para gestionarlos.
  Horario: `{ nombre, dias: [0–6], abre, cierra, activa }`; turno: slug string con `slots`;
  promoción: `{ id, nombre, slug, destacada, vigencia, categoria
  (desayunos|almuerzos|familia), condiciones[], codigo, precio_texto, foto, activa }`.
- S3.6 (T3.6): "Quitar `src/lib/panelDemo.js` (siembra demo) y stores muertos (avisar a A:
  sus vistas ya no dependen de ellos); README sección panel (credenciales admin demo, CSV,
  foto funcional); suite + lint verdes".
- S3.7 (coordenación): superficie restringida — sin editar capa común (`services/*`, slice
  sesión, `test/msw/server.js`, `package.json`) ni superficie de Junior A
  (`views/public|cliente`, `components/public|cliente`, `lib/{horario,cuenta,reservas,
  mesas,carta}.js`, sus tests y handlers). Cero paquetes nuevos. Cada endpoint consumido:
  caso feliz + error típico (`403` sesión → login, `422` por campo, `409` con motivo escrito,
  `429` "esperá un momento") + vacío y error de red con reintentar, vía handlers MSW con las
  formas exactas del contrato (`~/idat/huarike-api/docs/openapi.yaml` manda sobre el plan).

## Tasks

| ID | Spec | Ruta | Commit |
|---|---|---|---|
| T3.0 Preparación compartida: smoke fase 3 + handlers MSW nuevos + wrappers `api.js` + copy/nav/styles de soporte | S3.1–S3.5, S3.7 | inline | — |
| T3.1 Calendario mes/semana contra `GET calendario(+/semana)` + panel del día según contrato | S3.1 | pendiente | — |
| T3.2 Reportes (KPIs diarios + rango) contra `GET reportes(+/rango)` | S3.2 | pendiente | — |
| T3.3 Usuarios: filtros/paginación/CRUD/rol/activar + `resumen` + `export.csv` blob | S3.3 | pendiente | — |
| T3.4 Polling `GET cambios?desde` en la lista de reservas (~30 s) | S3.4 | pendiente | — |
| T3.5 Promociones: pantalla nueva + CRUD + foto multipart | S3.5 | pendiente | — |
| T3.5b Horarios y turnos: pantalla nueva + CRUD | S3.5 | pendiente | — |
| T3.6 Limpieza: quitar `panelDemo.js` + stores muertos + README sección panel | S3.6 | pendiente | — |
| T3.7 Tests: handlers MSW por endpoint + carga/vacío/error/reintentar por vista | S3.7 | distribuido en T3.1–T3.6 | — |
| T3.9 Cierre: suite + lint verdes, evidencia de commits, reporte; push/PR solo con autorización | S3.7 | pendiente | — |

## Log

- L1: "Ahora continua con la fase 3 de @docs/plan-junior-b-integracion-api-panel.md . Abre
  una nueva rama y haz los commits. Yo voy a verificar antes de hacer el push y el pr.
  Hazme todas las preguntas necesarias."
- L2 (2026-11-30, decisiones del usuario): T3.4 polling **sí** (30 s, respetando 120
  req/min); T3.5 CRUD de promociones/horarios/turnos **sí, completo** (alcance extra
  aprobado); Calendario: decidir el panel del día (franjas por slot) **después de ver el
  contrato exacto** del OpenAPI. Rama `feature/panel-calendario-reportes-usuarios-api`
  creada desde `main` (fases 1–2 mergeeadas: PR #18 y #20).
- L3 (2026-11-30, contrato y decisiones): el usuario autorizó la lectura directa de
  `~/idat/huarike-api/docs/openapi.yaml` y decidió: (a) panel del día del Calendario con
  franjas vía `GET /disponibilidad?fecha&personas` (endpoint público, solo lectura), (b)
  "capacidad" de Reportes **solo con datos del server** (`mesas_activas`; sin cálculo
  local), documentando la capacidad como pedido al backend. Contrato clave verificado:
  `calendario` y `calendario/semana` devuelven solo agregados por día (`CeldaCalendario`);
  `reportes/rango` → `dias[{fecha, reservas, comensales, ocupacion}]`; `cambios` →
  `{tipo, id, folio, numero, actualizado_en}`; `POST usuarios` exige `password` (mín. 8) +
  `password_confirmation`; `409` de usuarios → `{message, motivo:
  autodesactivacion|ultimo-admin}`; horarios/turnos `DELETE` → `409 motivo:
  franja-con-reservas|turno-con-reservas`; promociones con `POST/{id}/foto` multipart.
  Forma en vivo de `calendario`, `reportes` y `usuarios` ya capturada en
  `odd/tasks/evidencia/panel-smoke-fase1.txt`.
