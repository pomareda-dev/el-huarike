# Indicador de ocupación por mesa en el panel (pre-Fase 3)

Reponer en `/panel/mesas` el indicador que la Fase 2 quitó (S8 de
`odd/tasks/panel-carta-mesas-api.md`), leyendo **solo** el campo `ocupacion` que el
backend ya expone en `GET /panel/mesas` (PR pomareda-dev/huarike-api#16, schema
`MesaPanel`). Fuente de verdad del alcance:
`docs/requisitos-ocupacion-por-mesa.md`; el contrato manda y vive en
`huarike-api/docs/openapi.yaml`. Rama `feature/panel-mesas-ocupacion`; commits en
rebanadas; push y PR solo cuando el usuario lo autorice tras revisar.

## Specs

- S1 (contrato): "`GET /api/v1/panel/mesas` ahora devuelve cada mesa con un campo
  extra `ocupacion`" — shape `{ ocupada: boolean, libre_a: "HH:MM" | null,
  proxima_reserva: "HH:MM" | null }`; "Los strings vienen listos (`"13:30"`); se
  muestran tal cual". Mesa sin reservas relevantes → `{ "ocupada": false,
  "libre_a": null, "proxima_reserva": null }`.
- S2 (render puro): `ocupada: true` → `Ocupada ahora · libre {libre_a}`;
  `ocupada: false` con `proxima_reserva` → `Próxima reserva {proxima_reserva}`;
  sin `proxima_reserva` → sin indicador (fila en estado base).
- S3 (prohibición): "Prohibido en el cliente: calcular ventanas, filtrar por
  estado de reserva, hacer aritmética de horas o mirar `reservas` para deducir
  ocupación." El indicador se refresca con el `GET /panel/mesas` que la vista ya
  hace (incluido su reintento manual ante error).
- S4 (superficie): handlers MSW (`src/test/handlers-panel.js`), vista de mesas del
  panel y tipos/dtos del recurso mesa (JSDoc de `listarMesasPanel`). "Sin tocar la
  capa común (`services/*`, slice sesión, `test/msw/server.js`, `package.json`),
  las vistas públicas/de cliente ni los stores". El payload público (`GET /mesas`,
  `GET /disponibilidad/mesas`) sigue siendo la `Mesa` plana sin `ocupacion`
  (handler público intacto; la regresión de §5 es condicional a tocarlo).
- S5 (pruebas): por estado del indicador (ocupada / próxima / sin indicador, con
  los strings exactos del handler) + carga y error con reintentar (el indicador no
  aparece antes de que lleguen datos); "`npm test` y `npm run lint` en verde antes
  de reportar".
- S6 (decisiones del usuario, 2026-12-05): rama `feature/panel-mesas-ocupacion`;
  saldar de paso la deuda de la Fase 2 "los skeletons `panel-mesa__skeleton` aún
  no tienen reglas CSS" en un commit propio de esta rama; indicador **solo texto**
  (sin icono clock de la Fase 1), sobre la clase `.panel-mesa__estado` existente.

## Tasks

| ID | Spec | Ruta | Commit |
|---|---|---|---|
| T1 Handlers MSW: `GET /panel/mesas` con `ocupacion` determinista (fijos ocupada/próxima/vacía) | S1, S4 | inline | 9279793 |
| T2 Vista: indicador por fila (solo texto, `.panel-mesa__estado`) + JSDoc del dto | S2, S3, S4 | inline | 9279793 |
| T3 Tests por estado + carga/error con los strings del handler | S5 | inline | 9279793 |
| T4 Deuda CSS: reglas para `.panel-mesa__skeleton` | S6 | inline | f845164 |
| T5 Cierre: suite + lint verdes, commits en rebanadas, reporte; push/PR solo con autorización | S5, S6 | inline | (docs de cierre) |

## Log

- L1: "Antes de continuar con la fase 3, necesito implementar la funcion del
  indicador de ocupacion por mesa en el panel que está detallado en el plan
  @docs/requisitos-ocupacion-por-mesa.md . Crea una nueva rama y haz los commits
  para poder revisarlo primero antes de enviar el PR. Hazme todas las preguntas
  necesarias."
- L2 (2026-12-05, decisiones del usuario): rama `feature/panel-mesas-ocupacion`;
  saldar la deuda del skeleton de mesas en esta rama; indicador solo texto (sin
  icono de la Fase 1). Los copy `COPY_MESAS.ocupada/proxima` ya existen en
  `src/content/panel.js` y la clase `.panel-mesa__estado` sobrevive en
  `src/styles/panel-mesas.css` (patrón visual restaurado sobre ese estilo).
- L3 (cierre, 2026-12-05): implementado en 2 commits sobre
  `feature/panel-mesas-ocupacion`: 9279793 (handler MSW con `ocupacion`
  determinista vía `AHORA_FIXTURA = "13:15"` + render puro de la vista + JSDoc
  del dto + 5 tests por estado/carga/error, TDD con RED observado) y f845164
  (deuda CSS del skeleton). `npm test` 298/298 y `npm run lint` limpios en el
  HEAD de la rama. El handler público (`GET /mesas`, `GET /disponibilidad/mesas`)
  no se tocó: la regresión de §5 era condicional y no aplica. Sin push ni PR:
  el usuario revisa primero, como en las fases anteriores.
