import { Navigate, useLocation } from "react-router-dom";

import { useCuenta } from "@/store/cuentaContexto";

/**
 * Guarda de las pantallas del panel administrativo.
 *
 * Sin sesión vuelve al login recordando la ruta pedida. Con sesión de cliente
 * vuelve a su área: el panel no es una pantalla que el cliente pueda ver.
 */
export const RequiereAdmin = ({ children }) => {
  const { sesion, cargando } = useCuenta();
  const ubicacion = useLocation();

  // Mientras se valida el token guardado no se decide nada: la sesión
  // todavía puede hidratarse desde el API.
  if (cargando) return null;

  if (!sesion) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ desde: `${ubicacion.pathname}${ubicacion.search}` }}
      />
    );
  }

  if (sesion.rol !== "admin") {
    return <Navigate to="/reservar" replace />;
  }

  return children;
};
