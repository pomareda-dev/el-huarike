import { createContext, useContext } from "react";

/**
 * Contexto de cuentas de cliente. Vive fuera del componente para que el
 * archivo del provider solo exporte componentes (regla de Fast Refresh).
 */
export const CuentaContext = createContext(null);

/** Acceso a las cuentas y a la sesión activa. */
export const useCuenta = () => {
  const contexto = useContext(CuentaContext);
  if (!contexto) {
    throw new Error("useCuenta debe usarse dentro de <CuentaProvider>");
  }
  return contexto;
};
