import { createContext, useContext } from "react";

/**
 * Contexto de mesas. Vive fuera del componente para que el archivo del
 * provider solo exporte componentes (regla de Fast Refresh).
 */
export const MesasContext = createContext(null);

/** Acceso a las mesas editables y a sus acciones. */
export const useMesas = () => {
  const contexto = useContext(MesasContext);
  if (!contexto) {
    throw new Error("useMesas debe usarse dentro de <MesasProvider>");
  }
  return contexto;
};
