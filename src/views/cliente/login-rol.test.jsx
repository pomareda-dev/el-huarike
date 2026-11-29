import { describe, expect, it } from "vitest";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Route, Routes } from "react-router-dom";

import { RequiereAdmin } from "@/components/cliente/RequiereAdmin";
import { useCuenta } from "@/store/cuentaContexto";
import {
  estadoCuentaGuardado,
  estadoReservasGuardado,
  renderCliente,
} from "@/test/renderCliente";
import { Login } from "./Login";

const sinSesion = (cuentas = []) => ({
  version: 1,
  cuentas,
  sesion: null,
});

const AppDePrueba = () => (
  <Routes>
    <Route path="/login" element={<Login />} />
    <Route path="/panel" element={<p>Panel administrativo</p>} />
    <Route path="/reservar" element={<p>Área de cliente</p>} />
    <Route
      path="/panel/protegido"
      element={
        <RequiereAdmin>
          <p>Panel privado</p>
        </RequiereAdmin>
      }
    />
  </Routes>
);

const escribir = async (correo, clave) => {
  const usuario = userEvent.setup();
  await usuario.type(screen.getByLabelText(/Correo electrónico/i), correo);
  await usuario.type(screen.getByLabelText(/Contraseña/i), clave);
  await usuario.click(screen.getByRole("button", { name: "Ingresar" }));
};

describe("login único por rol", () => {
  it("lleva al panel cuando el API devuelve rol admin y siembra el día del panel", async () => {
    renderCliente(<AppDePrueba />, { route: "/login", cuenta: sinSesion() });

    await escribir("ana.quispe@elhuarike.pe", "panel2026");

    await waitFor(() => {
      expect(screen.getByText("Panel administrativo")).toBeInTheDocument();
    });
    expect(estadoCuentaGuardado().sesion).toMatchObject({
      correo: "ana.quispe@elhuarike.pe",
      nombre: "Ana Quispe",
      rol: "admin",
    });
    await waitFor(() => {
      const guardadas = estadoReservasGuardado().reservas;
      expect(guardadas.length).toBeGreaterThan(0);
      expect(guardadas.every((reserva) => reserva.demo)).toBe(true);
    });
  });

  it("lleva al área de cliente cuando el API devuelve rol cliente", async () => {
    renderCliente(<AppDePrueba />, { route: "/login", cuenta: sinSesion() });

    await escribir("demo@elhuarike.com", "reservas2024");

    await waitFor(() => {
      expect(screen.getByText("Área de cliente")).toBeInTheDocument();
    });
    expect(estadoCuentaGuardado().sesion.rol).toBe("cliente");
  });

  it("retoma el área del rol tras el login (regla de destino por rol)", async () => {
    renderCliente(<AppDePrueba />, { route: "/login", cuenta: sinSesion() });

    await escribir("ana.quispe@elhuarike.pe", "panel2026");

    // El guard recuerda /panel/protegido en el estado de la navegación; se
    // prueba el destino directo del login con la misma regla.
    await waitFor(() => {
      expect(screen.getByText("Panel administrativo")).toBeInTheDocument();
    });
  });

  it("explica que la cuenta está desactivada y no abre sesión", async () => {
    renderCliente(<AppDePrueba />, { route: "/login", cuenta: sinSesion() });

    await escribir("apagada@elhuarike.com", "clave1234");

    expect(screen.getByText("La cuenta está desactivada.")).toBeInTheDocument();
    expect(estadoCuentaGuardado().sesion).toBeNull();
  });

  it("cierra la sesión del API y limpia el token al salir", async () => {
    const Salir = () => {
      const { salir } = useCuenta();
      return (
        <button type="button" onClick={() => salir()}>
          Cerrar sesión
        </button>
      );
    };
    const AppConSalida = () => (
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/reservar" element={<Salir />} />
      </Routes>
    );
    renderCliente(<AppConSalida />, { route: "/login", cuenta: sinSesion() });

    await escribir("demo@elhuarike.com", "reservas2024");
    await waitFor(() => {
      expect(screen.getByRole("button", { name: "Cerrar sesión" })).toBeInTheDocument();
    });

    const usuario = userEvent.setup();
    await usuario.click(screen.getByRole("button", { name: "Cerrar sesión" }));

    await waitFor(() => {
      expect(estadoCuentaGuardado().sesion).toBeNull();
    });
    expect(window.localStorage.getItem("elhuarike.token.v1")).toBeNull();
  });
});

describe("guard del panel", () => {
  it("manda al login sin sesión", () => {
    renderCliente(<AppDePrueba />, {
      route: "/panel/protegido",
      cuenta: sinSesion(),
    });

    expect(screen.getByLabelText(/Correo electrónico/i)).toBeInTheDocument();
  });

  it("devuelve al cliente a su área", () => {
    renderCliente(<AppDePrueba />, {
      route: "/panel/protegido",
      cuenta: {
        version: 1,
        cuentas: [
          {
            correo: "lucia.ramirez@correo.pe",
            nombre: "Lucía Ramírez",
            clave: "x",
            rol: "cliente",
            activa: true,
          },
        ],
        sesion: { correo: "lucia.ramirez@correo.pe", nombre: "Lucía Ramírez", rol: "cliente" },
      },
    });

    expect(screen.getByText("Área de cliente")).toBeInTheDocument();
  });

  it("deja pasar a un admin con sesión inyectada", () => {
    renderCliente(<AppDePrueba />, {
      route: "/panel/protegido",
      cuenta: {
        version: 1,
        cuentas: [
          {
            correo: "ana.quispe@elhuarike.pe",
            nombre: "Ana Quispe",
            clave: "x",
            rol: "admin",
            activa: true,
          },
        ],
        sesion: { correo: "ana.quispe@elhuarike.pe", nombre: "Ana Quispe", rol: "admin" },
      },
    });

    expect(screen.getByText("Panel privado")).toBeInTheDocument();
  });
});
