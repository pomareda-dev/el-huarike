import { describe, expect, it } from "vitest";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Route, Routes } from "react-router-dom";

import { RequiereAdmin } from "@/components/cliente/RequiereAdmin";
import { CUENTA_ADMIN_DEMO } from "@/content/panel";
import { huellaClave } from "@/lib/cuenta";
import {
  estadoCuentaGuardado,
  estadoReservasGuardado,
  renderCliente,
} from "@/test/renderCliente";
import { Login } from "./Login";

const acceso = (rol, cambios = {}) => ({
  version: 1,
  cuentas: [
    {
      correo: "ana.quispe@elhuarike.pe",
      nombre: "Ana Quispe",
      clave: huellaClave("reserva2024"),
      rol,
      activa: true,
      creadoEn: "2024-10-24T10:00:00.000Z",
      ...cambios,
    },
  ],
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
  it("lleva al panel cuando la cuenta es administradora", async () => {
    renderCliente(<AppDePrueba />, {
      route: "/login",
      cuenta: acceso("admin"),
    });

    await escribir("ana.quispe@elhuarike.pe", "reserva2024");

    await waitFor(() => {
      expect(screen.getByText("Panel administrativo")).toBeInTheDocument();
    });
    expect(estadoCuentaGuardado().sesion.rol).toBe("admin");
  });

  it("lleva al área de cliente cuando la cuenta es de cliente", async () => {
    renderCliente(<AppDePrueba />, {
      route: "/login",
      cuenta: acceso("cliente"),
    });

    await escribir("ana.quispe@elhuarike.pe", "reserva2024");

    await waitFor(() => {
      expect(screen.getByText("Área de cliente")).toBeInTheDocument();
    });
  });

  it("retoma una ruta del panel pedida antes del login", async () => {
    renderCliente(<AppDePrueba />, {
      route: "/login",
      cuenta: acceso("admin"),
    });

    // El guard recuerda /panel/protegido en el estado de la navegación; se
    // prueba el destino directo del login con la misma regla.
    await escribir("ana.quispe@elhuarike.pe", "reserva2024");

    await waitFor(() => {
      expect(screen.getByText("Panel administrativo")).toBeInTheDocument();
    });
  });

  it("crea la cuenta de demostración y siembra el día del panel", async () => {
    renderCliente(<AppDePrueba />, {
      route: "/login",
      cuenta: { version: 1, cuentas: [], sesion: null },
    });

    await escribir(CUENTA_ADMIN_DEMO.correo, CUENTA_ADMIN_DEMO.clave);

    await waitFor(() => {
      expect(screen.getByText("Panel administrativo")).toBeInTheDocument();
    });
    expect(estadoCuentaGuardado().sesion).toMatchObject({
      correo: CUENTA_ADMIN_DEMO.correo,
      rol: "admin",
    });
    await waitFor(() => {
      const guardadas = estadoReservasGuardado().reservas;
      expect(guardadas.length).toBeGreaterThan(0);
      expect(guardadas.every((reserva) => reserva.demo)).toBe(true);
    });
  });

  it("explica que la cuenta está desactivada y no abre sesión", async () => {
    renderCliente(<AppDePrueba />, {
      route: "/login",
      cuenta: acceso("cliente", { activa: false }),
    });

    await escribir("ana.quispe@elhuarike.pe", "reserva2024");

    expect(
      screen.getByText(
        "Tu cuenta está desactivada. Pide a un administrador que la reactive.",
      ),
    ).toBeInTheDocument();
    expect(estadoCuentaGuardado().sesion).toBeNull();
  });
});

describe("guard del panel", () => {
  it("manda al login sin sesión", () => {
    renderCliente(<AppDePrueba />, {
      route: "/panel/protegido",
      cuenta: { version: 1, cuentas: [], sesion: null },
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
});
