import { useEffect, useMemo, useReducer } from "react";

import {
  CLAVE_BORRADOR_WIDGET,
  CLAVE_MENSAJES_CONTACTO,
  guardar,
  leer,
} from "@/services/storage";
import { ESTADO_INICIAL, hidratarEstado, siteReducer } from "./siteReducer";
import { SiteContext } from "./siteContexto";

const estadoInicialSeguro = () => {
  const estado = hidratarEstado({
    borrador: leer(CLAVE_BORRADOR_WIDGET, null),
    mensajes: leer(CLAVE_MENSAJES_CONTACTO, []),
  });

  // `hidratarEstado` puede devolver objetos congelados: se clona para que el
  // reducer siempre trabaje sobre una copia propia.
  return {
    ...estado,
    borrador: { ...ESTADO_INICIAL.borrador, ...estado.borrador },
    mensajes: [...estado.mensajes],
  };
};

/**
 * Estado compartido de todo el sitio publico.
 *
 * `useReducer` concentra las acciones y un `useEffect` sincroniza el estado con
 * `localStorage`: solo persisten el borrador del widget y el historial de
 * Contacto. La promoción elegida se mantiene únicamente durante la sesión.
 */
export const SiteProvider = ({ children, valorInicial }) => {
  const [estado, dispatch] = useReducer(siteReducer, valorInicial, (inicial) =>
    inicial ? hidratarEstado(inicial) : estadoInicialSeguro(),
  );

  useEffect(() => {
    guardar(CLAVE_BORRADOR_WIDGET, estado.borrador);
  }, [estado.borrador]);

  useEffect(() => {
    guardar(CLAVE_MENSAJES_CONTACTO, estado.mensajes);
  }, [estado.mensajes]);

  const valor = useMemo(
    () => ({
      ...estado,
      seleccionarPromocion: (codigo, nombre) =>
        dispatch({ type: "promo/seleccionar", payload: { codigo, nombre } }),
      quitarPromocion: () => dispatch({ type: "promo/quitar" }),
      actualizarBorrador: (cambios) =>
        dispatch({ type: "borrador/actualizar", payload: cambios }),
      limpiarBorrador: () => dispatch({ type: "borrador/limpiar" }),
      agregarMensaje: (mensaje) =>
        dispatch({ type: "mensajes/agregar", payload: mensaje }),
      limpiarMensajes: () => dispatch({ type: "mensajes/limpiar" }),
    }),
    [estado],
  );

  return <SiteContext.Provider value={valor}>{children}</SiteContext.Provider>;
};
