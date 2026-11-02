import { useEffect, useMemo, useReducer } from "react";

import { CUENTA_DEMO } from "@/content/cliente";
import { huellaClave } from "@/lib/cuenta";
import { CLAVE_CUENTA, guardar, leer } from "@/services/storage";
import { CuentaContext } from "./cuentaContexto";
import { hidratarCuentas, cuentaReducer } from "./cuentaReducer";

const estadoInicialSeguro = () => {
  const estado = hidratarCuentas(leer(CLAVE_CUENTA, null));
  return { ...estado, cuentas: [...estado.cuentas] };
};

/**
 * Cuentas de cliente y sesión activa.
 *
 * `useReducer` concentra las acciones y un `useEffect` sincroniza el estado con
 * `localStorage`, de modo que la sesión sobrevive a una recarga de página.
 */
export const CuentaProvider = ({ children, valorInicial }) => {
  const [estado, dispatch] = useReducer(cuentaReducer, valorInicial, (inicial) =>
    inicial ? hidratarCuentas(inicial) : estadoInicialSeguro(),
  );

  useEffect(() => {
    guardar(CLAVE_CUENTA, estado);
  }, [estado]);

  const valor = useMemo(
    () => ({
      cuentas: estado.cuentas,
      sesion: estado.sesion,
      estaLogueado: Boolean(estado.sesion),
      registrar: ({ nombre, correo, clave }) =>
        dispatch({
          type: "cuenta/registrar",
          payload: {
            nombre,
            correo,
            clave: huellaClave(clave),
            creadoEn: new Date().toISOString(),
          },
        }),
      entrar: (correo) => dispatch({ type: "sesion/iniciar", payload: { correo } }),
      entrarConAdminDemo: ({ correo, nombre, clave }) =>
        dispatch({ type: "cuenta/admin-demo", payload: { correo, nombre, clave } }),
      cambiarRol: (correo, rol) =>
        dispatch({ type: "cuenta/rol", payload: { correo, rol } }),
      cambiarEstado: (correo, activa) =>
        dispatch({ type: "cuenta/estado", payload: { correo, activa } }),
      entrarConDemo: () =>
        dispatch({
          type: "cuenta/demo",
          payload: {
            correo: CUENTA_DEMO.correo,
            nombre: CUENTA_DEMO.nombre,
            clave: huellaClave(CUENTA_DEMO.clave),
          },
        }),
      salir: () => dispatch({ type: "sesion/cerrar" }),
    }),
    [estado],
  );

  return <CuentaContext.Provider value={valor}>{children}</CuentaContext.Provider>;
};
