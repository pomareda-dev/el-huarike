// Cliente HTTP de El Huarike sobre `fetch` nativo.
//
// Contrato del API (ver ~/idat/huarike-api/docs/openapi.yaml):
// - Base: VITE_API_URL, sin barra final (p. ej. https://huarike-api.pomareda.dev/api/v1).
// - Autenticación: `Authorization: Bearer <token>` (Sanctum, sin cookies).
// - Errores: 422 { message, errors }, 401 login { message, campo },
//   409 { message, motivo, mesas? }, 403/404/429 { message }.
// - Listas paginadas: { data: [...], meta: {...} }; recursos sueltos: { data: {...} }.

const MENSAJE_RED =
  "No pudimos conectar con El Huarike. Revisa tu conexión e inténtalo de nuevo.";

const MENSAJES_POR_ESTADO = {
  400: "La solicitud no es válida.",
  401: "Tu sesión expiró o las credenciales no son válidas.",
  403: "No tienes permiso para hacer esto.",
  404: "No encontramos lo que buscabas.",
  409: "La operación no se pudo completar.",
  422: "Los datos enviados no son válidos.",
  429: "Hiciste muchas solicitudes seguidas. Esperá un momento y volvé a intentar.",
  500: "El servidor tuvo un problema. Intentá de nuevo en unos instantes.",
};

/** Base URL del API, normalizada (sin barra final). Lanza si falta configurar. */
export function urlApi() {
  const base = import.meta.env.VITE_API_URL;
  if (!base) {
    throw new Error(
      "Falta configurar VITE_API_URL. Copiá la plantilla con: node scripts/crear-env.mjs",
    );
  }
  return String(base).replace(/\/+$/, "");
}

/**
 * Error normalizado del API. `status` es el HTTP (0 = fallo de red/timeout).
 * Solo los campos que el backend manda vienen distintos de null.
 */
export class ApiError extends Error {
  constructor({
    status = 0,
    message = MENSAJE_RED,
    errors = null,
    campo = null,
    motivo = null,
    mesas = null,
  } = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    /** 422: { campo: [mensajes] } */
    this.errors = errors;
    /** 401 de login: "correo" | "password" */
    this.campo = campo;
    /** 409: conflicto | capacidad | mesa-inactiva | plato-no-disponible | ultimo-admin */
    this.motivo = motivo;
    /** 409 de reservas: mesas alternativas sugeridas */
    this.mesas = mesas;
  }

  /** True cuando el fallo fue de red/timeout (nunca llegó respuesta). */
  get deRed() {
    return this.status === 0;
  }

  /** Construye el error desde el cuerpo JSON del API (tolerante a cuerpo vacío). */
  static desdeRespuesta(status, cuerpo = {}) {
    const mensaje =
      cuerpo.message ??
      MENSAJES_POR_ESTADO[status] ??
      (status >= 500 ? MENSAJES_POR_ESTADO[500] : MENSAJE_RED);
    return new ApiError({
      status,
      message: mensaje,
      errors: status === 422 ? (cuerpo.errors ?? {}) : null,
      campo: status === 401 ? (cuerpo.campo ?? null) : null,
      motivo: status === 409 ? (cuerpo.motivo ?? null) : null,
      mesas: status === 409 ? (cuerpo.mesas ?? null) : null,
    });
  }
}

/**
 * Llama al API y devuelve el cuerpo JSON ya parseado.
 * Cualquier falla (HTTP de error o red) lanza `ApiError`.
 *
 * @param {string} ruta - relativa a la base, con o sin barra inicial ("auth/login").
 * @param {object} [opciones]
 * @param {string} [opciones.metodo] - HTTP method, default "GET".
 * @param {object} [opciones.cuerpo] - se envía como JSON.
 * @param {object} [opciones.query] - parámetros de query; null/undefined se omiten.
 * @param {string} [opciones.token] - token Bearer de Sanctum.
 */
export async function apiFetch(ruta, { metodo = "GET", cuerpo, query, token } = {}) {
  const url = new URL(`${urlApi()}/${String(ruta).replace(/^\/+/, "")}`);
  if (query) {
    for (const [clave, valor] of Object.entries(query)) {
      if (valor !== undefined && valor !== null) {
        url.searchParams.set(clave, String(valor));
      }
    }
  }

  const cabeceras = {};
  if (cuerpo !== undefined) cabeceras["Content-Type"] = "application/json";
  if (token) cabeceras.Authorization = `Bearer ${token}`;

  let respuesta;
  try {
    respuesta = await fetch(url, {
      method: metodo,
      headers: cabeceras,
      body: cuerpo !== undefined ? JSON.stringify(cuerpo) : undefined,
      signal: AbortSignal.timeout(15000),
    });
  } catch {
    // Fallo de red, DNS, timeout o abort: mismo error genérico y accionable.
    throw new ApiError({ status: 0, message: MENSAJE_RED });
  }

  let cuerpoRespuesta = {};
  try {
    cuerpoRespuesta = await respuesta.json();
  } catch {
    // Cuerpo no JSON (p. ej. HTML de un proxy): que no rompa la normalización.
  }

  if (!respuesta.ok) {
    throw ApiError.desdeRespuesta(respuesta.status, cuerpoRespuesta);
  }
  return cuerpoRespuesta;
}

/**
 * Lee una respuesta paginada `{ data, meta }` sin repetir lógica en las vistas.
 * Devuelve `{ datos, meta }`; `meta` es null si la respuesta no trae.
 */
export function paginacion(respuesta) {
  return {
    datos: respuesta?.data ?? [],
    meta: respuesta?.meta ?? null,
  };
}
