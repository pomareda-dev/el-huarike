import { MemoryRouter } from "react-router-dom";
import { render } from "@testing-library/react";

import { CuentaProvider } from "@/store/CuentaProvider";

/**
 * Monta una vista del panel con router y la cuenta, como lo hace `App`: las
 * vistas leen el resto de los datos del API con el token de la sesión.
 */
export const renderPanel = (
  ui,
  { route = "/panel", entrada = null, cuenta = null } = {},
) =>
  render(
    <MemoryRouter initialEntries={[entrada ?? route]}>
      <CuentaProvider valorInicial={cuenta}>{ui}</CuentaProvider>
    </MemoryRouter>,
  );

/** Cuenta de administrador con sesión iniciada. */
export const cuentaAdmin = ({
  nombre = "Ana Quispe",
  correo = "ana.quispe@elhuarike.pe",
  activa = true,
} = {}) => ({
  version: 1,
  cuentas: [
    {
      correo,
      nombre,
      clave: "0a1b2c3d",
      rol: "admin",
      activa,
      creadoEn: "2024-10-24T10:00:00.000Z",
    },
  ],
  sesion: { correo, nombre, rol: "admin" },
});

/**
 * Siembra el token de sesión para que las vistas del panel (que leen el
 * token del almacenamiento) llamen al API en los tests.
 */
export const conTokenPanel = () => {
  window.localStorage.setItem(
    "elhuarike.token.v1",
    JSON.stringify("token-panel-prueba"),
  );
  return "token-panel-prueba";
};
