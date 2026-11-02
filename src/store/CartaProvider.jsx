import { useEffect, useMemo, useReducer } from "react";

import { contarCarta } from "@/lib/carta";
import { CLAVE_CARTA, guardar, leer } from "@/services/storage";
import { CartaContext } from "./cartaContexto";
import { ESTADO_CARTA_INICIAL, cartaReducer, hidratarCarta } from "./cartaReducer";

const estadoInicialSeguro = () => {
  const estado = hidratarCarta(leer(CLAVE_CARTA, null));
  return { ...estado, categorias: [...estado.categorias] };
};

/**
 * Carta editable compartida por el sitio publico, la preorden y el panel.
 */
export const CartaProvider = ({ children, valorInicial }) => {
  const [estado, dispatch] = useReducer(cartaReducer, valorInicial, (inicial) =>
    inicial ? hidratarCarta(inicial) : estadoInicialSeguro(),
  );

  useEffect(() => {
    guardar(CLAVE_CARTA, estado);
  }, [estado]);

  const valor = useMemo(() => {
    const categorias = estado.categorias;
    return {
      categorias,
      categoriasActivas: categorias.filter(
        (categoria) => categoria.activa !== false,
      ),
      platos: categorias.flatMap((categoria) =>
        categoria.platos.map((plato) => ({
          ...plato,
          categoriaId: categoria.id,
          categoriaNombre: categoria.nombre,
          categoriaActiva: categoria.activa !== false,
        })),
      ),
      resumen: contarCarta(categorias),
      actualizarPlato: (categoriaId, platoId, cambios) =>
        dispatch({
          type: "plato/actualizar",
          payload: { categoriaId, platoId, cambios },
        }),
      agregarPlato: (categoriaId, plato) =>
        dispatch({ type: "plato/agregar", payload: { categoriaId, plato } }),
      duplicarPlato: (categoriaId, platoId) =>
        dispatch({ type: "plato/duplicar", payload: { categoriaId, platoId } }),
      moverPlato: (origenId, destinoId, platoId, cambios) =>
        dispatch({
          type: "plato/mover",
          payload: { origenId, destinoId, platoId, cambios },
        }),
      agregarCategoria: (nombre) =>
        dispatch({ type: "categoria/agregar", payload: { nombre } }),
      renombrarCategoria: (id, nombre) =>
        dispatch({ type: "categoria/renombrar", payload: { id, nombre } }),
      moverCategoria: (id, direccion) =>
        dispatch({ type: "categoria/mover", payload: { id, direccion } }),
      activarCategoria: (id, activa) =>
        dispatch({ type: "categoria/activa", payload: { id, activa } }),
    };
  }, [estado]);

  return <CartaContext.Provider value={valor}>{children}</CartaContext.Provider>;
};

export { ESTADO_CARTA_INICIAL };
