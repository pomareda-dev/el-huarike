# Plan de trabajo — Senior: Fase 0, infraestructura de integración con la API

> Objetivo: construir y mergear la **capa común** que conecta el frontend de El Huarike con el
> backend real (`https://huarike-api.pomareda.dev`), de modo que los dos juniors arranquen en
> paralelo **sobre una base ya fusionada y sin depender el uno del otro**. Este PR es la
> **puerta de arranque**: los juniors no abren sus ramas hasta que su responsable (senior) dé
> el visto bueno. Planes dependientes:
> [`plan-junior-a-integracion-api-publico-cliente.md`](./plan-junior-a-integracion-api-publico-cliente.md)
> y [`plan-junior-b-integracion-api-panel.md`](./plan-junior-b-integracion-api-panel.md).

## Camino rápido

1. Verificar en vivo el deploy de pruebas (cURL) y anotar qué datos hay realmente.
2. Normalizar fines de línea del repo (hay un diff fantasma de 108 archivos esperando).
3. Configurar `VITE_API_URL` (`.env.example` / `.env.development`).
4. Construir cliente HTTP (`apiFetch` + `ApiError`), resolutor de fotos y sesión real
   (login, registro, `me`, logout, guardas por rol).
5. Instalar MSW y dejar la base de mocks; dejar la suite en verde.
6. Merge a `main` → **visto bueno** → los juniors se ramifican.

Duración estimada: **1–2 días**. Una sola rama: `feature/api-fundacion`, un PR.

---

## 0. Contexto: por qué esta fase existe

Hoy el sitio es una maqueta completa **sin backend**: cuentas, sesión, reservas, mesas y carta
viven en `localStorage` (claves `elhuarike.*.v1`), sembradas desde el frontend, con 251 tests
que validan esas reglas locales. El backend ya existe: **Laravel 12 + Sanctum**, todo bajo
`/api/v1`, con las reglas de negocio en el servidor.

Ambos juniors necesitan exactamente la misma base (cliente HTTP con token, sesión por rol,
normalización de errores, resolutor de fotos, mocks de tests). Si la construyen por separado
chocan; si la construye uno, el otro queda bloqueado. Por eso la construye el senior, se
mergea a `main`, y **recién entonces** ambos se ramifican sobre superficies disjuntas.

Ámbito de la Fase 0 (lo que queda hecho al merge):

| Pieza | Archivos | Qué queda |
|---|---|---|
| Cliente HTTP | `src/services/api.js` | `apiFetch(ruta, {metodo, cuerpo, query, token})` sobre `fetch` nativo + clase `ApiError` que normaliza el contrato de errores del API + helper de paginación |
| Fotos | `src/services/foto.js` | `fotoUrl(rutaRelativa)` → prefija el origen del API; fallback al placeholder de `Photo` |
| Autenticación | `src/services/auth.js` | `login`, `registro`, `logout`, `me` contra `auth/*` |
| Sesión | `src/store/` (slice de cuenta) | Token Bearer en `localStorage` (`elhuarike.token.v1`), usuario hidratado con `GET auth/me`, redirección por rol intacta, guardas `RequiereSesion`/`RequiereAdmin` funcionando |
| Config | `.env.example`, `.env.development` | `VITE_API_URL=https://huarike-api.pomareda.dev/api/v1` |
| Tests | `src/test/msw/server.js` + handlers de auth, `npm i -D msw` | Base de mocks para toda la suite; tests de sesión/auth reescritos; suite en verde |

Fuera de ámbito (las hacen los juniors): migrar las vistas del sitio público (Junior A),
el flujo de reservas de cliente (Junior A), todo el panel (Junior B), la limpieza de código
muerto y el README de cada área.

---

## 1. Contrato del API relevante a la Fase 0

Referencia autoritativa: `~/idat/huarike-api/docs/openapi.yaml` y
`~/idat/huarike-api/routes/api.php`. Si algo de este plan contradice al OpenAPI, manda el
OpenAPI. Base URL: `https://huarike-api.pomareda.dev/api/v1`; health:
`https://huarike-api.pomareda.dev/up`.

### Autenticación

- **Sanctum con token Bearer. No hay cookies ni sesión web** (CORS con
  `supports_credentials=false`). Header: `Authorization: Bearer <token>`. Sin expiración
  configurada.
- `POST auth/login` con `{ correo, password }` → `200 { token, user }`. Fallo:
  `401 { message, campo }` (`campo` distingue correo de contraseña). **Throttle 5/min/IP**
  → `429 { message }`.
- `POST auth/register` con `{ nombre (3–120), correo (único), password (mín. 8, requiere
  `password_confirmation`), telefono (obligatorio, formato peruano) }` → `201 { token, user }`.
  Rol siempre `cliente`, cuenta activa. Correo duplicado → `422` con `errors.correo`.
- `GET auth/me` → `{ data: user }`; `POST auth/logout` (con token) revoca el token actual.
- Existen `POST auth/password/email` y `POST auth/password/reset` (campos exactos en el
  OpenAPI): fuera del ámbito de la Fase 0; el Junior A puede integrarlos como opcional.

`User` (snake_case): `id, nombre, correo, telefono, rol (admin|cliente), activa, creado_en,
actualizado_en`. Nunca incluye contraseña.

### Contrato de errores que `ApiError` debe normalizar

| Situación | Respuesta | Campo de `ApiError` |
|---|---|---|
| Validación | `422 { message: "Los datos enviados no son válidos", errors: { campo: [msgs] } }` | `errors` |
| Credenciales | `401 { message, campo }` | `campo` |
| Regla de negocio | `409 { message, motivo: conflicto\|capacidad\|mesa-inactiva\|plato-no-disponible\|ultimo-admin, mesas? }` | `motivo`, `mesas` |
| Sin permiso / no encontrado | `403` / `404` `{ message }` | `message` |
| Exceso de requests | `429 { message }` | — |

### Convenciones transversales

- **Paginación** (6 por página): `{ data: [...], meta: { pagina, por_pagina, total,
  total_paginas, desde, hasta, resumen? } }`; recursos sueltos como `{ data: {...} }`;
  varias listas públicas como arrays nombrados (`{ mesas, asientos_activos }`). El cliente no
  debe asumir un solo formato: exponer un helper `paginacion(respuesta)`.
- **Fotos relativas** (`storage/platos/abc.jpg`) → prefijar `https://huarike-api.pomareda.dev/`.
- **Rate limits**: auth 5/min/IP, público 60/min/IP, panel 120/min/usuario; reservas de
  cliente sin throttle.
- **CORS**: permitidos `localhost:5173`, `127.0.0.1:5173`, `localhost:4173` + `FRONTEND_URL`
  del backend. Si el frontend se despliega a otro origen, hay que pedir el cambio en el
  backend. Nada de cookies.
- **Cuentas demo del seeder** (verificarlas en vivo en T0.1): admin
  `ana.quispe@elhuarike.pe` / `panel2026`; cliente `demo@elhuarike.com` / `reservas2024`.
  El `DemoSeeder` (reservas `HRK-9001…`) está documentado como "solo local".

---

## 2. Tareas

### T0.1 — Verificación en vivo del deploy (antes de escribir una línea)

```bash
curl -s https://huarike-api.pomareda.dev/up                        # health
curl -s https://huarike-api.pomareda.dev/api/v1/carta | head -40  # carta pública
curl -s -X POST https://huarike-api.pomareda.dev/api/v1/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"correo":"demo@elhuarike.com","password":"reservas2024"}'
curl -s -X POST https://huarike-api.pomareda.dev/api/v1/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"correo":"ana.quispe@elhuarike.pe","password":"panel2026"}'
```

- Si `/up` o `carta` fallan → parar: el problema es del backend.
- Si algún login demo da `401` → los seeders no corrieron en el deploy: correrlos ahí
  (es responsabilidad del backend) y re-verificar; mientras tanto el resto de la fase se
  puede construir con mocks.
- ✅ Criterio: los comandos responden; anotar en el PR qué datos reales existen
  (¿hay reservas demo? ¿cuántas mesas/categorías?).

### T0.2 — Normalización de fines de línea (commit separado, primero de la rama)

El árbol de trabajo tiene un diff fantasma de **108 archivos** (~21 000 líneas) que es solo
CRLF→LF (`git diff --stat --ignore-all-space` es vacío). Si no se normaliza antes de
ramificar, cada PR de los juniors traerá ese ruido y las revisiones serán imposibles:

```bash
printf '* text=auto eol=lf\n' > .gitattributes
git add --renormalize .
git commit -m "chore: normalizar fines de linea (LF)"
```

### T0.3 — Configuración

`.env.example` y `.env.development` con
`VITE_API_URL=https://huarike-api.pomareda.dev/api/v1`. (`*.local` ya está ignorado por el
`.gitignore` actual.) Documentar la variable en el README (sección instalación) en el mismo PR.

### T0.4 — Cliente HTTP (`src/services/api.js`)

- `apiFetch(ruta, { metodo, cuerpo, query, token })` sobre `fetch` nativo. **No instalar
  axios**: el wrapper centraliza todo y la suite ya usa Vitest.
- Clase `ApiError { status, message, errors, motivo, campo, mesas }` traduciendo la tabla de
  errores de §1; fallo de red/timeout → error genérico con mensaje accionable.
- Helper `paginacion(respuesta)` para leer `{ data, meta }` sin repetir lógica en las vistas.
- ✅ Criterio: tests unitarios del wrapper: 200, 401 con `campo`, 422 con `errors`, 409 con
  `motivo` y `mesas`, 429, error de red.

### T0.5 — Fotos (`src/services/foto.js`)

`fotoUrl(rutaRelativa)` → prefija el origen del API; rutas vacías → fallback al placeholder
de `Photo`. ✅ Criterio: test con ruta relativa, vacía y absoluta.

### T0.6 — Sesión real (`src/services/auth.js` + slice de cuenta en `src/store/`)

- `login(correo, password)`, `registro(datos)`, `logout()`, `me()`.
- El store de cuenta **conserva su interfaz pública** (acciones de login/registro/logout y el
  objeto de sesión) pero cambia la implementación: en lugar de cuentas locales con huella,
  llama al API y persiste **solo el token** (`elhuarike.token.v1`) en `localStorage`.
- Al arrancar la app: si hay token → hidratar con `GET auth/me`; `401` → limpiar token y
  tratar como sin sesión.
- Redirección por rol intacta (`admin` → `/panel`, `cliente` → `/reservar`);
  `RequiereSesion` y `RequiereAdmin` consumen la nueva sesión sin cambios de comportamiento.
- **Login y registro migran juntos** (no dejar registro local: las cuentas locales dejarían
  de poder entrar). El formulario de registro gana dos campos que el API exige:
  **teléfono (obligatorio, formato peruano)** y **confirmación de contraseña**
  (`password_confirmation`). Mapear `422 errors` por campo como hoy (`role="alert"`).
- Quitar la siembra de la cuenta local (la contraseña con huella ya no existe). La **siembra
  de reservas de ejemplo** al registrarse es del store de reservas (superficie del Junior A):
  se deja viva durante la transición — ver "estado transicional" abajo.
- ✅ Criterio: login demo redirige por rol; credencial mala → error en el campo correcto;
  `429` → mensaje de espera; registro real crea cuenta y entra; refresco mantiene sesión;
  logout limpia token; cuenta inactiva → error del server mostrado.

**Estado transicional documentado** (dejarlo escrito en el PR): entre este merge y la Fase 2
del Junior A, `MisReservas` sigue leyendo el store local, así que una cuenta recién registrada
verá sus reservas de ejemplo locales hasta que A migre esa vista a `GET mis-reservas`. Es
incoherencia conocida y acotada; no simular datos del server en el cliente.

### T0.7 — Base de tests con MSW + suite en verde

- `npm install -D msw`; `src/test/msw/server.js` con arranque/reset en el setup de Vitest;
  handlers de `auth/login`, `auth/register`, `auth/me`, `auth/logout` (éxito, 401 con
  `campo`, 422, 429) y el `/up`.
- Reescribir los tests de sesión/auth afectados (`views/cliente/auth.test.jsx`,
  `login-rol.test.jsx`, reducers de cuenta) para que usen MSW en vez de sembrar cuentas.
- El resto de la suite (vistas que siguen sobre stores locales) no se toca: debe seguir
  verde.
- ✅ Criterio: `npm test` completo en verde y `npm run lint` limpio.

### T0.8 — Merge y visto bueno

Merge del PR a `main` y comunicación explícita del visto bueno a ambos juniors con: el
contrato de `apiFetch`/`ApiError`/`fotoUrl` (mini-guía de uso en el PR o en el README), las
credenciales demo verificadas, y los hallazgos del deploy (datos reales existentes).

---

## 3. Gobernanza de la capa común (después del merge)

| Regla | Detalle |
|---|---|
| Propiedad | `src/services/api.js`, `src/services/auth.js`, `src/services/foto.js`, el slice de sesión de `src/store/`, `src/test/msw/server.js` y `package.json` quedan **a cargo del senior**. Los juniors los consumen **de solo lectura** |
| Cambios pedidos | Si un junior necesita algo nuevo en la capa común (helper, header, manejo de error), lo pide por comentario en su PR o de palabra: lo implementa el senior (o lo autoriza explícitamente) |
| `package.json` | Solo el senior instala dependencias. Un junior que instala algo en paralelo rompe el merge |
| Conflictos de README | El senior toca la sección de instalación; A la de público/cliente; B la del panel. El que llega último rebasa |

## 4. Paquetes a instalar

| Paquete | Tipo | Para qué |
|---|---|---|
| `msw` | devDependency | Mock Service Worker v2: intercepta `fetch` en los tests de Vitest para simular el API (base para los tres planes) |

Nada más: sin axios (el wrapper sobre `fetch` nativo lo reemplaza), sin librerías de fechas
ni de estado global (el Context + `useReducer` actual alcanza).

```bash
npm install -D msw
```

## 5. Riesgos y decisiones

| # | Tema | Decisión |
|---|---|---|
| R1 | **Seeders del deploy desconocidos** | T0.1 lo verifica en vivo; si faltan, correrlos es tarea del backend, no del frontend |
| R2 | **Token sin expiración en `localStorage`** | Aceptable para este proyecto; documentarlo como límite conocido en el README |
| R3 | **"Continuar con Google"** no existe en el backend | No tocarlo en la Fase 0: sigue como atajo que llama al login demo (lo documenta A en su plan) |
| R4 | **Estado transicional de MisReservas** | Documentado en §2 T0.6; lo cierra A en su Fase 2 |
| R5 | **CORS si el frontend se despliega** fuera de localhost | Pedir al backend que agregue el origen en `FRONTEND_URL`; en desarrollo no hay problema |

## 6. Checklist de visto bueno (gate para los juniors)

- [ ] `/up`, `carta` y ambos logins demo verificados en vivo; hallazgos anotados.
- [ ] Fines de línea normalizados (commit `chore` separado, `main` limpio de diffs fantasma).
- [ ] `VITE_API_URL` configurado y documentado.
- [ ] `apiFetch` + `ApiError` + `paginacion` con tests; mini-guía de uso escrita para los juniors.
- [ ] `fotoUrl` con fallback.
- [ ] Login/registro reales con token, guardas por rol y redirección intacta.
- [ ] MSW instalado con handlers de auth; `npm test` completo en verde; `npm run lint` limpio.
- [ ] PR mergeado a `main` y visto bueno comunicado: **recién ahí los juniors abren sus ramas**.
