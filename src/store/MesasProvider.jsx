import { useEffect, useMemo, useReducer } from "react";

import { asientosActivos } from "@/lib/mesas";
import { CLAVE_MESAS, guardar, leer } from "@/services/storage";
import { MesasContext } from "./mesasContexto";
import { ESTADO_MESAS_INICIAL, hidratarMesas, mesasReducer } from "./mesasReducer";

const estadoInicialSeguro = () => {
  const estado = hidratarMesas(leer(CLAVE_MESAS, null));
  return { ...estado, mesas: [...estado.mesas] };
};

/**
 * Mesas del salon compartidas por el panel y el flujo del cliente.
 *
 * `useReducer` concentra las acciones y un `useEffect` sincroniza el estado con
 * `localStorage`, igual que los demas stores de la aplicacion.
 */
export const MesasProvider = ({ children, valorInicial }) => {
  const [estado, dispatch] = useReducer(mesasReducer, valorInicial, (inicial) =>
    inicial ? hidratarMesas(inicial) : estadoInicialSeguro(),
  );

  useEffect(() => {
    guardar(CLAVE_MESAS, estado);
  }, [estado]);

  const valor = useMemo(
    () => ({
      mesas: estado.mesas,
      mesasActivas: estado.mesas.filter((mesa) => mesa.activa !== false),
      asientos: asientosActivos(estado.mesas),
      agregarMesa: (datos) => dispatch({ type: "mesa/agregar", payload: datos }),
      actualizarMesa: (id, cambios) =>
        dispatch({ type: "mesa/actualizar", payload: { id, cambios } }),
      cambiarActiva: (id, activa) =>
        dispatch({ type: "mesa/activa", payload: { id, activa } }),
    }),
    [estado],
  );

  return <MesasContext.Provider value={valor}>{children}</MesasContext.Provider>;
};

export { ESTADO_MESAS_INICIAL };
