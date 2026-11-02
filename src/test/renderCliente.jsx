import { MemoryRouter } from "react-router-dom";
import { render } from "@testing-library/react";

import { CartaProvider } from "@/store/CartaProvider";
import { CuentaProvider } from "@/store/CuentaProvider";
import { MesasProvider } from "@/store/MesasProvider";
import { ReservasProvider } from "@/store/ReservasProvider";

/**
 * Monta una vista del area de cliente con router, cuentas, reservas, mesas y
 * carta, como lo hace `App`. Los estados iniciales permiten arrancar con datos
 * conocidos.
 */
export const renderCliente = (
  ui,
  { route = "/", cuenta = null, reservas = null, mesas = null, carta = null } = {},
) =>
  render(
    <MemoryRouter initialEntries={[route]}>
      <CuentaProvider valorInicial={cuenta}>
        <ReservasProvider valorInicial={reservas}>
          <MesasProvider valorInicial={mesas}>
            <CartaProvider valorInicial={carta}>{ui}</CartaProvider>
          </MesasProvider>
        </ReservasProvider>
      </CuentaProvider>
    </MemoryRouter>,
  );

/** Cuenta ya creada y con sesión iniciada, para las vistas protegidas. */
export const cuentaConSesion = ({
  nombre = "Lucía Ramírez",
  correo = "lucia.ramirez@correo.pe",
  rol = "cliente",
} = {}) => ({
  version: 1,
  cuentas: [
    {
      correo,
      nombre,
      clave: "0a1b2c3d",
      rol,
      activa: true,
      creadoEn: "2024-10-24T10:00:00.000Z",
    },
  ],
  sesion: { correo, nombre, rol },
});

/** Estado de reservas con un borrador ya elegido. */
export const reservasConBorrador = (borrador = {}) => ({
  version: 1,
  reservas: [],
  borrador: {
    fecha: "2024-10-24",
    hora: "20:00",
    personas: 4,
    mesaId: "mesa-4",
    ...borrador,
  },
  preorden: [],
});

/** Estado que la vista dejó guardado en `localStorage`. */
export const estadoCuentaGuardado = () => {
  const crudo = window.localStorage.getItem("elhuarike.cuenta.v1");
  return crudo ? JSON.parse(crudo) : null;
};

export const estadoReservasGuardado = () => {
  const crudo = window.localStorage.getItem("elhuarike.reservas.v1");
  return crudo ? JSON.parse(crudo) : null;
};
