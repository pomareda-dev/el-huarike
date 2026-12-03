/**
 * Acceso a `localStorage` a prueba de fallos.
 *
 * El almacenamiento puede no existir (SSR, tests) o lanzar (modo privado de
 * algunos navegadores, cuota excedida, politicas de cookies). Ninguna de esas
 * situaciones debe romper la interfaz: si algo falla, se devuelve el respaldo.
 */

/** Borrador del widget público de reserva. */
const CLAVE_BORRADOR_WIDGET = "elhuarike.widget-reserva.v1";
/** Selección lista para /reservar: la escribe el widget al pedir "Reservar mesa". */
const CLAVE_SELECCION_RESERVA = "elhuarike.seleccion-reserva.v1";
/** Historial local de mensajes enviados desde Contacto. */
const CLAVE_MENSAJES_CONTACTO = "elhuarike.contacto.v1";
/** Cuentas de demostración del área de cliente y sesión activa. */
const CLAVE_CUENTA = "elhuarike.cuenta.v1";
/** Token Bearer de Sanctum: la única credencial persistida de la sesión. */
const CLAVE_TOKEN = "elhuarike.token.v1";
/** Reservas y borrador del flujo de reserva del cliente. */
const CLAVE_RESERVAS = "elhuarike.reservas.v1";
/** Mesas del salon editables por el panel administrativo. */
const CLAVE_MESAS = "elhuarike.mesas.v1";
/** Carta editable compartida por el sitio, la preorden y el panel. */
const CLAVE_CARTA = "elhuarike.carta.v1";

const almacenamientoDisponible = () => {
  try {
    return typeof window !== "undefined" && Boolean(window.localStorage);
  } catch {
    return false;
  }
};

/**
 * Lee y deserializa una clave. Devuelve `respaldo` si no existe, si el
 * contenido no es JSON válido o si el almacenamiento falla.
 */
export const leer = (clave, respaldo = null) => {
  if (!almacenamientoDisponible()) return respaldo;

  try {
    const crudo = window.localStorage.getItem(clave);
    if (crudo === null) return respaldo;
    return JSON.parse(crudo);
  } catch {
    return respaldo;
  }
};

/**
 * Serializa y guarda un valor. Devuelve `true` si se guardó.
 */
export const guardar = (clave, valor) => {
  if (!almacenamientoDisponible()) return false;

  try {
    window.localStorage.setItem(clave, JSON.stringify(valor));
    return true;
  } catch {
    return false;
  }
};

/** Borra una clave. Nunca lanza. */
export const borrar = (clave) => {
  if (!almacenamientoDisponible()) return;

  try {
    window.localStorage.removeItem(clave);
  } catch {
    // sin almacenamiento no hay nada que borrar
  }
};

export {
  CLAVE_BORRADOR_WIDGET,
  CLAVE_SELECCION_RESERVA,
  CLAVE_MENSAJES_CONTACTO,
  CLAVE_CUENTA,
  CLAVE_TOKEN,
  CLAVE_RESERVAS,
  CLAVE_MESAS,
  CLAVE_CARTA,
};
