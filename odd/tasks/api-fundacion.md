# Fase 0 — Infraestructura de integración con la API (capa común)

Ejecución del plan `docs/plan-senior-fase-0-infraestructura-api.md` en la rama única
`feature/api-fundacion`. El usuario revisa antes del push y del PR: **no push, no PR**.

## Specs

- S1: «Crea la rama que se solicita en el plan y haz los commits correspondientes, yo
  necesito revisarlo antes de hacer el push y PR.» → rama `feature/api-fundacion` desde
  `main`; commits por unidad de trabajo; sin push/PR.
- S2 (T0.1): «Verificar en vivo el deploy de pruebas (cURL) y anotar qué datos hay
  realmente.» → `/up`, `GET carta`, ambos logins demo verificados; hallazgos anotados en el
  Log y para el cuerpo del PR.
- S3 (T0.2): «Normalizar fines de línea del repo» → `.gitattributes` con `* text=auto
  eol=lf`, `git add --renormalize .`, commit `chore` separado y primero de la rama.
- S4 (T0.3): «Configurar `VITE_API_URL`» con valor
  `https://huarike-api.pomareda.dev/api/v1` y documentación en la sección instalación del
  README.
- S5 (T0.4): Cliente HTTP `apiFetch(ruta, {metodo, cuerpo, query, token})` sobre `fetch`
  nativo, clase `ApiError` normalizando el contrato de errores (422 `errors`, 401 `campo`,
  409 `motivo`+`mesas`, 403/404 `message`, 429), error genérico de red accionable, helper
  `paginacion(respuesta)`. Sin axios. Tests: 200, 401 con campo, 422, 409, 429, red caída.
- S6 (T0.5): `fotoUrl(rutaRelativa)` en `src/services/foto.js` — prefija el origen del API,
  vacías → placeholder de `Photo`. Tests: relativa, vacía, absoluta.
- S7 (T0.6): `src/services/auth.js` con `login`, `registro`, `logout`, `me` contra
  `auth/*`; el store de cuenta **conserva su interfaz pública** pero llama al API y persiste
  solo el token (`elhuarike.token.v1`); hidratación al arranque con `GET auth/me` (401 →
  limpiar token); redirección por rol intacta; `RequiereSesion`/`RequiereAdmin` sin cambios
  de comportamiento; registro suma teléfono peruano obligatorio y `password_confirmation`;
  422 mapeado por campo con `role="alert"`; quitar siembra de cuenta local.
- S8 (T0.7): `npm i -D msw`; `src/test/msw/server.js` con handlers de auth (éxito, 401 con
  `campo`, 422, 429) y `/up`; tests de sesión/auth reescritos sobre MSW; resto de la suite
  sin tocar y en verde.
- S9: «mini-guía de uso» de `apiFetch`/`ApiError`/`fotoUrl` en el **README** (decisión del
  usuario), más los hallazgos del deploy para el cuerpo del PR (no se escribe el PR).
- S10: `npm test` completo en verde y `npm run lint` limpio.

## Tasks

| ID | Spec | Ruta | Commit |
|---|---|---|---|
| T1 | S1, S3 | Rama `feature/api-fundacion` + `.gitattributes` + renormalize | `dcb5f90` chore |
| T2 | S4 | `env.example` + `scripts/crear-env.mjs` + README instalación | `f229947` feat |
| T3 | S5 | `src/services/api.js` + `api.test.js` | `c71588e` test + `eeefa0a` feat |
| T4 | S6 | `src/services/foto.js` + `foto.test.js` | `eeefa0a` feat (misma unidad que T3) |
| T5 | S7 | `src/services/auth.js`, slice de cuenta, `Login`, `Registro`, guardas | `967acae` + fixes `b40aa7b`/`bc60070` |
| T6 | S8 | msw + handlers + tests de auth reescritos | `c71588e` (base) + `967acae` (tests) |
| T7 | S9 | Mini-guía README + secciones de sesión | `ee562bd` docs |
| T8 | S2, S10 | Cierre: checklist + hallazgos para el PR | este Log |

Corte de slice: la rama acumula ~1 900 líneas autoradas en 7 commits; se entrega
como un único PR de la Fase 0, revisable commit por commit.

## Log

- L1 (usuario, verbatim): «Empecemos con la implementación de la fase 0 detallada en el plan
  @docs/plan-senior-fase-0-infraestructura-api.md . Crea la rama que se solicita en el plan y
  haz los commits correspondientes, yo necesito revisarlo antes de hacer el push y PR. Hazme
  todas las preguntas necesarias.»
- L2 (usuario, decisiones): autorizado a leer `/home/laucian/idat/huarike-api/docs/openapi.yaml`
  y `routes/api.php` como referencia autoritativa; mini-guía de la capa común va en el
  README del repo.
- L3 (evidencia T0.1): `/up` OK («Application up»); `GET carta` OK — 8 categorías, 22 platos
  (21 disponibles, 1 agotado), fotos `null`; login demo `demo@elhuarike.com`/`reservas2024`
  OK → token `1|…`, rol `cliente`; login admin `ana.quispe@elhuarike.pe`/`panel2026` OK →
  token `2|…`, rol `admin`. Seeders corrieron en el deploy. El diff fantasma de 108 archivos
  esperado por el plan no existe hoy (árbol limpio); había 3 archivos indexados con CRLF que
  la renormalización de T0.2 corrigió.
- L4 (evidencia OpenAPI): contrato del plan §1 confirmado contra
  `~/idat/huarike-api/docs/openapi.yaml` y `routes/api.php` (register exige `nombre,
  correo, telefono, password, password_confirmation`; login 401 con `campo` correo/password;
  422 con `errors` por campo; 409 con `motivo` y `mesas?`; sin cookies; throttle auth
  5/min/IP; User snake_case sin contraseña).
- L5 (decisión de implementación, transición): la sesión real convive con la superficie
  local del panel. La clave de cuentas local sigue persistiendo la lista de cuentas y la
  sesión (la vista `panel/usuarios` y los tests de panel la consumen) pero ya no valida
  credenciales: la verdad de la sesión es el token. El login de admin siembra las reservas
  demo del panel (comportamiento previo conservado); el login de admin demo ya no crea la
  cuenta local porque la cuenta existe en el backend (verificado en vivo).
- L6 (decisión de implementación, arranque): `valorInicial` (tests/demo) es autoritativo y
  no dispara hidratación; sin token la sesión arranca null (las cuentas locales pre-API ya
  no pueden entrar); con token se valida con `GET auth/me` y las guardas esperan
  (`cargando`) sin redirigir. Un fallo de red NO borra el token; un 401 sí.
- L7 (decisión de entorno): el harness bloquea escribir rutas de variables de entorno aun
  con autorización explícita del usuario; se versionó la plantilla `env.example` (sin punto
  inicial) + `scripts/crear-env.mjs` (idempotente, no sobrescribe). Paso manual pendiente
  del usuario: `node scripts/crear-env.mjs`.
- L8 (evidencia de cierre): suite completa 275 tests en verde (35 archivos),
  `npm run lint` limpio, `npm run build` OK. MSW 3.0.8 (v3 es la major actual;
  `setupServer`/`http` compatibles con el plan que mencionaba v2).

- L9 (revisión nativa, RDD): assess escaló item 2 (seguridad: auth/token/guardas) →
  tier high, review due. Revisión nativa (lentes risk/resilience/reliability + refuter,
  linaje review-b6ebb85637fdc910) halló dos CRITICAL que describen la misma carrera:
  respuestas tardías del token viejo durante la hidratación podían borrar el token
  nuevo (401) o sobreescribir la sesión nueva (200). Corrección acotada (7 líneas):
  commit `b40aa7b` — el resultado solo se aplica si el token hidratado sigue siendo
  el actual. Validador dirigido aprobó y la revisión cerró **approved** (autoridad
  quemada). Advisory no bloqueantes: R1-001 (handlers MSW persisten las credenciales
  demo reales del deploy — ya públicas en el plan de main; decisión del dueño del
  backend rotarlas), R3-003 (tokens mock derivan solo del rol: registros nuevos no
  tienen identidad propia en tests), R4-002 refuted (logout best-effort).
- L10 (post-approval): fix `bc60070` — R3-001 advisory: en dev, StrictMode doble-dispara
  el efecto y `hidratado` dejaba `cargando` en true al recargar con token (rutas
  guardadas en blanco en `npm run dev`). Corregido sin la guardia de ref; la corrida
  descartada se anula por su cleanup. Suite serial 275/275 verde, lint limpio. Este
  commit es posterior al receipt aprobado: revisión manual del usuario pendiente igual.
- L11 (verificador independiente): PASS en S5/S6/S7; su FAIL de suite fue falso negativo
  por contención de carga del sistema (load avg 10.46 durante corridas en paralelo
  con los revisores nativos y el árbol a mitad de corrección): los 9 tests marcados
  pasan aislados y la suite completa pasa serial (275/275, 44s).
