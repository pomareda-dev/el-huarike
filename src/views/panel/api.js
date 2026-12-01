// Acceso al grupo /panel/** del API desde las vistas del panel.
//
// Consume la capa común de la Fase 0 (`apiFetch`/`ApiError`) sin editarla:
// el token Bearer de Sanctum se lee del almacenamiento que mantiene el slice
// de sesión. Las reglas de negocio (conflictos de mesa, capacidad, último
// admin) las valida el servidor: las vistas solo muestran la respuesta o el
// `ApiError` que devuelva.

import { ApiError, apiFetch, urlApi } from "@/services/api";
import { CLAVE_TOKEN, leer } from "@/services/storage";

/** Token de la sesión activa (cadena vacía si no hay sesión). */
export const tokenPanel = () => leer(CLAVE_TOKEN, "");

/** 401/403 de sesión: la vista debe volver al login, como RequiereAdmin. */
export const esSinSesion = (error) =>
  error instanceof ApiError && (error.status === 401 || error.status === 403);

/** Lista de reservas filtrada y paginada: `{ data, meta }`. */
export const listarReservasPanel = (token, query) =>
  apiFetch("panel/reservas", { token, query });

/** Detalle de una reserva por folio: `{ data }` o 404. */
export const verReservaPanel = (token, folio) =>
  apiFetch(`panel/reservas/${encodeURIComponent(folio)}`, { token });

/** Cambia el estado de una reserva; el servidor agrega el historial. */
export const cambiarEstadoReservaPanel = (token, folio, estado) =>
  apiFetch(`panel/reservas/${encodeURIComponent(folio)}/estado`, {
    metodo: "PATCH",
    cuerpo: { estado },
    token,
  });

/** Alta telefónica: body de reserva + datos del cliente; folio del server. */
export const crearReservaPanel = (token, cuerpo) =>
  apiFetch("panel/reservas", { metodo: "POST", cuerpo, token });

/** Edición de fecha, hora, personas, mesa o contacto. */
export const editarReservaPanel = (token, folio, cuerpo) =>
  apiFetch(`panel/reservas/${encodeURIComponent(folio)}`, {
    metodo: "PATCH",
    cuerpo,
    token,
  });

/** Mesas del salón para el select del alta: `{ mesas, asientos_activos }`. */
export const listarMesasPanel = (token) => apiFetch("panel/mesas", { token });

/**
 * Descarga el CSV de reservas con el token (blob + `<a download>`): un
 * `<a href>` directo no llevaría el header de autorización. Los fallos se
 * normalizan a `ApiError` igual que `apiFetch`.
 */
export async function descargarCsvReservasPanel(token, query = {}) {
  const url = new URL(`${urlApi()}/panel/reservas/export.csv`);
  for (const [clave, valor] of Object.entries(query)) {
    if (valor !== undefined && valor !== null && valor !== "") {
      url.searchParams.set(clave, String(valor));
    }
  }

  let respuesta;
  try {
    respuesta = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(15000),
    });
  } catch {
    throw new ApiError({ status: 0 });
  }

  if (!respuesta.ok) {
    let cuerpo = {};
    try {
      cuerpo = await respuesta.json();
    } catch {
      // cuerpo vacío: ApiError ya trae mensaje por estado
    }
    throw ApiError.desdeRespuesta(respuesta.status, cuerpo);
  }

  const blob = await respuesta.blob();
  const enlace = document.createElement("a");
  enlace.href = URL.createObjectURL(blob);
  enlace.download = `reservas-${query.fecha ?? "hoy"}.csv`;
  enlace.click();
  URL.revokeObjectURL(enlace.href);
}
