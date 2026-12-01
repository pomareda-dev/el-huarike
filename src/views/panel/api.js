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

/**
 * Mesas del panel: `{ mesas, asientos_activos }` (schema `MesaPanel`), cada
 * mesa con su `ocupacion` (`{ ocupada, libre_a, proxima_reserva }`) tal como
 * la calcula el servidor; el cliente solo la muestra.
 */
export const listarMesasPanel = (token) => apiFetch("panel/mesas", { token });

/** Crea una mesa; el número lo asigna el servidor. */
export const crearMesaPanel = (token, cuerpo) =>
  apiFetch("panel/mesas", { metodo: "POST", cuerpo, token });

/** Edita zona o capacidad de una mesa. */
export const editarMesaPanel = (token, id, cuerpo) =>
  apiFetch(`panel/mesas/${id}`, { metodo: "PUT", cuerpo, token });

/** Activa la mesa para que vuelva a recibir reservas. */
export const activarMesaPanel = (token, id) =>
  apiFetch(`panel/mesas/${id}/activar`, { metodo: "PATCH", token });

/** Desactiva la mesa sin borrar sus reservas existentes. */
export const desactivarMesaPanel = (token, id) =>
  apiFetch(`panel/mesas/${id}/desactivar`, { metodo: "PATCH", token });

/** Borra una mesa; el servidor la rechaza si tiene reservas activas. */
export const borrarMesaPanel = (token, id) =>
  apiFetch(`panel/mesas/${id}`, { metodo: "DELETE", token });

/** Crea un plato en una categoría; el id lo asigna el servidor. */
export const crearPlatoPanel = (token, cuerpo) =>
  apiFetch("panel/platos", { metodo: "POST", cuerpo, token });

/** Edita un plato (incluye agotarlo o moverlo de categoría). */
export const editarPlatoPanel = (token, id, cuerpo) =>
  apiFetch(`panel/platos/${id}`, { metodo: "PUT", cuerpo, token });

/** Borra un plato de la carta. */
export const borrarPlatoPanel = (token, id) =>
  apiFetch(`panel/platos/${id}`, { metodo: "DELETE", token });

/**
 * Sube la foto de un plato (`multipart/form-data`, campo `foto`).
 *
 * `apiFetch` siempre serializa el cuerpo a JSON, así que este endpoint usa
 * `fetch` directo como el CSV: el `Content-Type` con su boundary lo arma el
 * navegador, y acá solo viaja el header de autorización. Devuelve `{ foto }`
 * con la ruta que guardó el servidor.
 */
export async function subirFotoPlatoPanel(token, platoId, archivo) {
  const cuerpo = new FormData();
  cuerpo.append("foto", archivo);

  let respuesta;
  try {
    respuesta = await fetch(`${urlApi()}/panel/platos/${platoId}/foto`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: cuerpo,
      signal: AbortSignal.timeout(15000),
    });
  } catch {
    throw new ApiError({ status: 0 });
  }

  let datos = {};
  try {
    datos = await respuesta.json();
  } catch {
    // cuerpo no JSON: queda el error por estado
  }

  if (!respuesta.ok) throw ApiError.desdeRespuesta(respuesta.status, datos);
  return { foto: datos.foto };
}

/** Crea una categoría; la posición por defecto la resuelve el servidor. */
export const crearCategoriaPanel = (token, cuerpo) =>
  apiFetch("panel/categorias", { metodo: "POST", cuerpo, token });

/** Renombra una categoría. */
export const renombrarCategoriaPanel = (token, id, cuerpo) =>
  apiFetch(`panel/categorias/${id}`, { metodo: "PUT", cuerpo, token });

/** Edita posición/activación de una categoría (requiere nombre). */
export const editarCategoriaPanel = (token, id, cuerpo) =>
  apiFetch(`panel/categorias/${id}`, { metodo: "PUT", cuerpo, token });

/** Borra una categoría; el servidor la rechaza si tiene platos. */
export const borrarCategoriaPanel = (token, id) =>
  apiFetch(`panel/categorias/${id}`, { metodo: "DELETE", token });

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

// ── Fase 3: calendario, reportes y cambios ───────────────────────────

/** Calendario mensual: `{ anio, mes, celdas }` (42 celdas, lunes primero). */
export const listarCalendarioPanel = (token, { anio, mes }) =>
  apiFetch("panel/calendario", { token, query: { anio, mes } });

/** Calendario semanal: `{ fecha, desde, hasta, celdas }` desde el lunes. */
export const listarSemanaPanel = (token, fecha) =>
  apiFetch("panel/calendario/semana", { token, query: { fecha } });

/** Métricas del día (sin `fecha`, el servidor responde con hoy). */
export const verReportesPanel = (token, fecha) =>
  apiFetch("panel/reportes", { token, query: fecha ? { fecha } : {} });

/** Serie diaria para el gráfico; un rango >366 días → `422` del servidor. */
export const verRangoPanel = (token, { desde, hasta }) =>
  apiFetch("panel/reportes/rango", { token, query: { desde, hasta } });

/** Cambios para el polling: `{ desde, cambios }`. */
export const listarCambiosPanel = (token, desde) =>
  apiFetch("panel/cambios", { token, query: { desde } });

/**
 * Disponibilidad por franja del día (endpoint público, sin token) para el
 * panel del día del calendario: `slots[{hora, turno, estado, mesas_libres,
 * resumen, pico}]`. El estado lo calcula el servidor; el panel solo lo pinta.
 */
export const verDisponibilidad = (fecha, personas) =>
  apiFetch("disponibilidad", { query: { fecha, personas } });

// ── Fase 3: usuarios ─────────────────────────────────────────────────

/** Usuarios filtrados y paginados: `{ data, meta }` (meta sin resumen). */
export const listarUsuariosPanel = (token, query) =>
  apiFetch("panel/usuarios", { token, query });

/** Totales del header de usuarios: `{ total, administradores, inactivas }`. */
export const verResumenUsuariosPanel = (token) =>
  apiFetch("panel/usuarios/resumen", { token });

/** Crea una cuenta (cliente o admin); el id lo asigna el servidor. */
export const crearUsuarioPanel = (token, cuerpo) =>
  apiFetch("panel/usuarios", { metodo: "POST", cuerpo, token });

/** Edita nombre, correo, teléfono y rol de una cuenta. */
export const editarUsuarioPanel = (token, id, cuerpo) =>
  apiFetch(`panel/usuarios/${id}`, { metodo: "PUT", cuerpo, token });

/** Activa la cuenta. */
export const activarUsuarioPanel = (token, id) =>
  apiFetch(`panel/usuarios/${id}/activar`, { metodo: "PATCH", token });

/**
 * Desactiva la cuenta y revoca sus tokens; el servidor aplica las guardas
 * R1 (propia) y R2 (último admin) y responde `409` con su `motivo`.
 */
export const desactivarUsuarioPanel = (token, id) =>
  apiFetch(`panel/usuarios/${id}/desactivar`, { metodo: "PATCH", token });

/** Cambia el rol respetando la guarda del último admin activo. */
export const cambiarRolUsuarioPanel = (token, id, rol) =>
  apiFetch(`panel/usuarios/${id}/rol`, { metodo: "PATCH", cuerpo: { rol }, token });

/** Descarga el CSV de usuarios con el token (blob + `<a download>`). */
export async function descargarCsvUsuariosPanel(token) {
  let respuesta;
  try {
    respuesta = await fetch(`${urlApi()}/panel/usuarios/export.csv`, {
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
  enlace.download = "usuarios.csv";
  enlace.click();
  URL.revokeObjectURL(enlace.href);
}

// ── Fase 3: promociones ──────────────────────────────────────────────

/** Todas las promociones, incluidas inactivas: `{ promociones }`. */
export const listarPromocionesPanel = (token) =>
  apiFetch("panel/promociones", { token });

/** Crea una promoción; el slug lo deriva el servidor del nombre. */
export const crearPromocionPanel = (token, cuerpo) =>
  apiFetch("panel/promociones", { metodo: "POST", cuerpo, token });

/** Edita, destaca o activa/desactiva una promoción. */
export const editarPromocionPanel = (token, id, cuerpo) =>
  apiFetch(`panel/promociones/${id}`, { metodo: "PUT", cuerpo, token });

/** Borra una promoción (soft-delete). */
export const borrarPromocionPanel = (token, id) =>
  apiFetch(`panel/promociones/${id}`, { metodo: "DELETE", token });

/** Sube la foto de una promoción (multipart, campo `foto`, ≤4 MB). */
export async function subirFotoPromocionPanel(token, promocionId, archivo) {
  const cuerpo = new FormData();
  cuerpo.append("foto", archivo);

  let respuesta;
  try {
    respuesta = await fetch(`${urlApi()}/panel/promociones/${promocionId}/foto`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: cuerpo,
      signal: AbortSignal.timeout(15000),
    });
  } catch {
    throw new ApiError({ status: 0 });
  }

  let datos = {};
  try {
    datos = await respuesta.json();
  } catch {
    // cuerpo no JSON: queda el error por estado
  }

  if (!respuesta.ok) throw ApiError.desdeRespuesta(respuesta.status, datos);
  return { foto: datos.foto };
}

// ── Fase 3: horarios y turnos ────────────────────────────────────────

/** Todas las franjas de atención, incluidas inactivas: `{ horarios }`. */
export const listarHorariosPanel = (token) =>
  apiFetch("panel/horarios", { token });

/** Crea una franja de atención (`dias` 0–6, `abre`/`cierra` HH:MM). */
export const crearHorarioPanel = (token, cuerpo) =>
  apiFetch("panel/horarios", { metodo: "POST", cuerpo, token });

/** Edita o activa/desactiva una franja. */
export const editarHorarioPanel = (token, id, cuerpo) =>
  apiFetch(`panel/horarios/${id}`, { metodo: "PUT", cuerpo, token });

/** Borra una franja; el servidor la rechaza si tiene reservas futuras. */
export const borrarHorarioPanel = (token, id) =>
  apiFetch(`panel/horarios/${id}`, { metodo: "DELETE", token });

/** Todos los turnos, incluidos inactivos: `{ turnos }`. */
export const listarTurnosPanel = (token) =>
  apiFetch("panel/turnos", { token });

/** Crea un turno (id slug string, slots únicos y ordenados). */
export const crearTurnoPanel = (token, cuerpo) =>
  apiFetch("panel/turnos", { metodo: "POST", cuerpo, token });

/** Edita slots o activa/desactiva un turno (id string en la ruta). */
export const editarTurnoPanel = (token, id, cuerpo) =>
  apiFetch(`panel/turnos/${encodeURIComponent(id)}`, {
    metodo: "PUT",
    cuerpo,
    token,
  });

/** Borra un turno; el servidor lo rechaza si tiene reservas futuras. */
export const borrarTurnoPanel = (token, id) =>
  apiFetch(`panel/turnos/${encodeURIComponent(id)}`, { metodo: "DELETE", token });
