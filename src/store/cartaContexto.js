import { createContext, useContext } from "react";

/**
 * Contexto de la carta. Vive fuera del componente para que el archivo del
 * provider solo exporte componentes (regla de Fast Refresh).
 */
export const CartaContext = createContext(null);

/** Acceso a la carta editable y a sus acciones. */
export const useCarta = () => {
  const contexto = useContext(CartaContext);
  if (!contexto) {
    throw new Error("useCarta debe usarse dentro de <CartaProvider>");
  }
  return contexto;
};
