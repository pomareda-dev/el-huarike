import { useEffect, useMemo, useReducer } from "react";

import { reservasDeEjemplo } from "@/lib/reservas";
import { CLAVE_RESERVAS, guardar, leer } from "@/services/storage";
import { ReservasContext } from "./reservasContexto";
import {
  ESTADO_RESERVAS_INICIAL,
  BORRADOR_INICIAL,
  hidratarReservas,
  reservasReducer,
} from "./reservasReducer";

const estadoInicialSeguro = () => {
  const estado = hidratarReservas(leer(CLAVE_RESERVAS, null));
  return {
    ...estado,
    borrador: { ...BORRADOR_INICIAL, ...estado.borrador },
    reservas: [...estado.reservas],
    preorden: [...estado.preorden],
  };
};

/**
 * Reservas, borrador del flujo y preorden.
 *
 * El estado vive en `useReducer` y se sincroniza con `localStorage` mediante un
 * `useEffect`: al recargar, el cliente vuelve al paso donde estaba.
 */
export const ReservasProvider = ({ children, valorInicial }) => {
  const [estado, dispatch] = useReducer(reservasReducer, valorInicial, (inicial) =>
    inicial
      ? hidratarReservas(inicial)
      : estadoInicialSeguro(),
  );

  useEffect(() => {
    guardar(CLAVE_RESERVAS, estado);
  }, [estado]);

  const valor = useMemo(
    () => ({
      reservas: estado.reservas,
      borrador: estado.borrador,
      preorden: estado.preorden,
      actualizarBorrador: (cambios) =>
        dispatch({ type: "borrador/actualizar", payload: cambios }),
      limpiarBorrador: () => dispatch({ type: "borrador/limpiar" }),
      crearReserva: (reserva) =>
        dispatch({ type: "reserva/crear", payload: reserva }),
      cancelarReserva: (folio) =>
        dispatch({ type: "reserva/cancelar", payload: { folio } }),
      actualizarReserva: (folio, cambios, { autor, texto, tipo, cuando } = {}) =>
        dispatch({
          type: "reserva/actualizar",
          payload: { folio, cambios, autor, texto, tipo, cuando },
        }),
      sembrarDemoPanel: (reservasDemo, hoy) =>
        dispatch({
          type: "reservas/demo-panel",
          payload: { reservas: reservasDemo, hoy },
        }),
      quitarReserva: (folio) =>
        dispatch({ type: "reserva/quitar", payload: { folio } }),
      sembrarReservas: ({ correo, nombre, telefono }) =>
        dispatch({
          type: "reservas/sembrar",
          payload: reservasDeEjemplo({ correo, nombre, telefono }),
        }),
      agregarPlato: (plato) =>
        dispatch({ type: "preorden/agregar", payload: plato }),
      quitarPlato: (id) => dispatch({ type: "preorden/quitar", payload: { id } }),
      limpiarPreorden: () => dispatch({ type: "preorden/limpiar" }),
    }),
    [estado],
  );

  return (
    <ReservasContext.Provider value={valor}>{children}</ReservasContext.Provider>
  );
};

export { ESTADO_RESERVAS_INICIAL };
