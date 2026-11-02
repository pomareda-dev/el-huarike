import { createContext, useContext } from "react";

/**
 * Contexto del sitio publico. Vive fuera del componente para que el archivo de
 * `SiteProvider` solo exporte componentes (regla de Fast Refresh).
 */
export const SiteContext = createContext(null);

/** Acceso al estado compartido del sitio. */
export const useSite = () => {
  const contexto = useContext(SiteContext);
  if (!contexto) {
    throw new Error("useSite debe usarse dentro de <SiteProvider>");
  }
  return contexto;
};
