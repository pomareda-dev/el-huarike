import { apiFetch } from "@/services/api";
import { CLAVE_TOKEN, leer } from "@/services/storage";

const tokenActual = () => leer(CLAVE_TOKEN, null);

const conSesion = (opciones = {}) => ({ ...opciones, token: tokenActual() });

/** Convierte el recurso snake_case del backend al formato que ya usan las cards. */
export const adaptarReserva = (reserva) => {
  if (!reserva) return null;
  const mesa = reserva.mesa ?? null;
  return {
    ...reserva,
    mesaId: mesa?.id ?? reserva.mesa_id ?? null,
    mesaNumero: mesa?.numero ?? reserva.mesa_numero ?? null,
    zona: mesa?.zona ?? null,
  };
};

export const cargarTurnos = () => apiFetch("turnos");
export const cargarDisponibilidad = (fecha, personas) =>
  apiFetch("disponibilidad", { query: { fecha, personas } });
export const cargarMesasDisponibles = (fecha, hora, personas) =>
  apiFetch("disponibilidad/mesas", { query: { fecha, hora, personas } });
export const cargarCartaCliente = () => apiFetch("carta");

export const crearReservaApi = (cuerpo) =>
  apiFetch("reservas", conSesion({ metodo: "POST", cuerpo }));
export const cargarReservaApi = (folio) =>
  apiFetch(`reservas/${encodeURIComponent(folio)}`, conSesion());
export const cargarMisReservasApi = () => apiFetch("mis-reservas", conSesion());
export const cancelarReservaApi = (folio) =>
  apiFetch(`reservas/${encodeURIComponent(folio)}/cancelar`, conSesion({ metodo: "PATCH" }));
