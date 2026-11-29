import { Navigate, useLocation } from "react-router-dom";

import { useCuenta } from "@/store/cuentaContexto";

/**
 * Guarda de las pantallas del cliente.
 *
 * Sin sesión no se puede reservar ni ver «Mis reservas»: se vuelve al login y
 * se recuerda la ruta pedida para retomarla después de ingresar.
 */
export const RequiereSesion = ({ children }) => {
  const { estaLogueado, cargando } = useCuenta();
  const ubicacion = useLocation();

  // Mientras se valida el token guardado no se decide nada: la sesión
  // todavía puede hidratarse desde el API.
  if (cargando) return null;

  if (!estaLogueado) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ desde: `${ubicacion.pathname}${ubicacion.search}` }}
      />
    );
  }

  return children;
};
