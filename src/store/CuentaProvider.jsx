import { useEffect, useMemo, useReducer, useState } from "react";

import { CUENTA_DEMO } from "@/content/cliente";
import { normalizarCorreo, sesionDeUsuario } from "@/lib/cuenta";
import { ApiError } from "@/services/api";
import { login as loginApi } from "@/services/auth";
import { logout as logoutApi } from "@/services/auth";
import { me as meApi } from "@/services/auth";
import { registro as registroApi } from "@/services/auth";
import { CLAVE_CUENTA, CLAVE_TOKEN, borrar, guardar, leer } from "@/services/storage";
import { CuentaContext } from "./cuentaContexto";
import { cuentaReducer, hidratarCuentas } from "./cuentaReducer";

/**
 * Sesión real contra el API + cuentas locales de transición.
 *
 * La sesión vive en el backend: `entrar`/`registrar` llaman al API, guardan
 * solo el token (`elhuarike.token.v1`) y dejan la sesión hidratada. Al
 * arrancar, un token existente se valida con `GET auth/me`; si el token murió
 * se borra y la app queda sin sesión.
 *
 * `elhuarike.cuenta.v1` sigue guardando la lista local de cuentas y la sesión
 * activa: es la superficie de transición que el panel aún consume (usuarios,
 * roles y estado) hasta que migre al API en la fase del panel.
 *
 * `valorInicial` (usado por los tests) inyecta estado directamente y es
 * autoritativo: no se consulta el token ni el API al arrancar.
 */
export const CuentaProvider = ({ children, valorInicial, persistir = true }) => {
  const [estado, dispatch] = useReducer(cuentaReducer, valorInicial, (inicial) =>
    inicial
      ? hidratarCuentas(inicial)
      : {
        ...hidratarCuentas(persistir ? leer(CLAVE_CUENTA, null) : null),
        sesion: null,
      },
  );
  // Sin token no hay sesión: la sesión guardada en la cuenta local ya no
  // autoriza nada (las claves locales no existen en el backend).

  const [cargando, setCargando] = useState(
    () => !valorInicial && Boolean(leer(CLAVE_TOKEN, null)),
  );
  // Sin `hidratado`: en desarrollo StrictMode re-dispara el efecto y la
  // segunda corrida debe volver a hidratar (la primera se descarta por su
  // cleanup). Sin eso, `cargando` queda en true y las guardas no renderizan.
  useEffect(() => {
    if (valorInicial) return;

    // Sin token, `cargando` ya nació en false: no hay nada que validar.
    const token = leer(CLAVE_TOKEN, null);
    if (!token) return;

    let vigente = true;
    // Solo se aplica el resultado si el token hidratado sigue siendo el
    // actual: un login nuevo durante la hidratación no debe ser deshecho.
    const sigueSiendoElToken = () => leer(CLAVE_TOKEN, null) === token;
    meApi(token)
      .then((respuesta) => {
        if (!vigente || !sigueSiendoElToken()) return;
        dispatch({
          type: "sesion/establecer",
          payload: sesionDeUsuario(respuesta.data),
        });
      })
      .catch((error) => {
        if (!sigueSiendoElToken()) return;
        // Token inválido o expirado: se descarta y la app queda sin sesión.
        // Un fallo de red NO borra el token: el próximo arranque reintenta.
        if (error instanceof ApiError && (error.status === 401 || error.status === 403)) {
          borrar(CLAVE_TOKEN);
        }
      })
      .finally(() => {
        if (vigente) setCargando(false);
      });

    return () => {
      vigente = false;
    };
  }, [valorInicial]);

  useEffect(() => {
    if (persistir) guardar(CLAVE_CUENTA, estado);
  }, [estado, persistir]);

  const valor = useMemo(() => {
    const abrirSesion = (token, usuario) => {
      guardar(CLAVE_TOKEN, token);
      dispatch({ type: "sesion/establecer", payload: sesionDeUsuario(usuario) });
      return sesionDeUsuario(usuario);
    };

    const entrar = async (correo, clave) => {
      const { token, user } = await loginApi(normalizarCorreo(correo), clave);
      return abrirSesion(token, user);
    };

    return {
      cuentas: estado.cuentas,
      sesion: estado.sesion,
      estaLogueado: Boolean(estado.sesion),
      /** True mientras se valida el token guardado al arrancar. */
      cargando,
      registrar: async ({ nombre, correo, telefono, clave, confirmacion }) => {
        const { token, user } = await registroApi({
          nombre: String(nombre ?? "").trim(),
          correo: normalizarCorreo(correo),
          telefono: String(telefono ?? "").trim(),
          password: clave,
          password_confirmation: confirmacion,
        });
        return abrirSesion(token, user);
      },
      entrar,
      entrarConAdminDemo: ({ correo, nombre, clave }) =>
        dispatch({ type: "cuenta/admin-demo", payload: { correo, nombre, clave } }),
      cambiarRol: (correo, rol) =>
        dispatch({ type: "cuenta/rol", payload: { correo, rol } }),
      cambiarEstado: (correo, activa) =>
        dispatch({ type: "cuenta/estado", payload: { correo, activa } }),
      entrarConDemo: () => entrar(CUENTA_DEMO.correo, CUENTA_DEMO.clave),
      salir: () => {
        const token = leer(CLAVE_TOKEN, null);
        borrar(CLAVE_TOKEN);
        dispatch({ type: "sesion/cerrar" });
        if (token) logoutApi(token).catch(() => {});
      },
    };
  }, [estado, cargando]);

  return <CuentaContext.Provider value={valor}>{children}</CuentaContext.Provider>;
};
