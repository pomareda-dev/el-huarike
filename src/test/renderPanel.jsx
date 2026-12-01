import { MemoryRouter } from "react-router-dom";
import { render } from "@testing-library/react";

import { CartaProvider } from "@/store/CartaProvider";
import { CuentaProvider } from "@/store/CuentaProvider";
import { MesasProvider } from "@/store/MesasProvider";
import { ReservasProvider } from "@/store/ReservasProvider";

/**
 * Monta una vista del panel con router y todos los stores que usa, como lo hace
 * `App`. Los estados iniciales permiten arrancar con datos conocidos.
 */
export const renderPanel = (
  ui,
  {
    route = "/panel",
    entrada = null,
    cuenta = null,
    reservas = null,
    mesas = null,
    carta = null,
  } = {},
) =>
  render(
    <MemoryRouter initialEntries={[entrada ?? route]}>
      <CuentaProvider valorInicial={cuenta}>
        <ReservasProvider valorInicial={reservas}>
          <MesasProvider valorInicial={mesas}>
            <CartaProvider valorInicial={carta}>{ui}</CartaProvider>
          </MesasProvider>
        </ReservasProvider>
      </CuentaProvider>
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

/** Estado de reservas con las reservas indicadas. */
export const reservasPanel = (reservas = [], borrador = null) => ({
  version: 1,
  reservas,
  borrador: borrador ?? {
    fecha: null,
    hora: null,
    personas: 2,
    mesaId: null,
  },
  preorden: [],
});

/** Estado que una vista del panel dejó guardado. */
export const estadoMesasGuardado = () => {
  const crudo = window.localStorage.getItem("elhuarike.mesas.v1");
  return crudo ? JSON.parse(crudo) : null;
};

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

export const estadoCartaGuardado = () => {
  const crudo = window.localStorage.getItem("elhuarike.carta.v1");
  return crudo ? JSON.parse(crudo) : null;
};
