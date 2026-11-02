import { useEffect } from "react";
import { useLocation } from "react-router-dom";

/**
 * Vuelve al inicio de la pagina al cambiar de ruta. Sin esto, navegar desde el
 * footer o desde una CTA deja al usuario a mitad de la pagina siguiente.
 */
export const ScrollToTop = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [pathname]);

  return null;
};
