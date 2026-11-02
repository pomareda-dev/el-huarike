import { createContext, useContext } from "react";

/**
 * Contexto de reservas del cliente. Vive fuera del componente para que el
 * archivo del provider solo exporte componentes (regla de Fast Refresh).
 */
export const ReservasContext = createContext(null);

/** Acceso a las reservas, al borrador del flujo y a la preorden. */
export const useReservas = () => {
  const contexto = useContext(ReservasContext);
  if (!contexto) {
    throw new Error("useReservas debe usarse dentro de <ReservasProvider>");
  }
  return contexto;
};
