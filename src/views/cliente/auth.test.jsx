import { describe, expect, it } from "vitest";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { CUENTA_DEMO } from "@/content/cliente";
import { huellaClave } from "@/lib/cuenta";
import {
  estadoCuentaGuardado,
  estadoReservasGuardado,
  renderCliente,
} from "@/test/renderCliente";
import { Login } from "./Login";
import { Registro } from "./Registro";

const cuentaLucia = (cambios = {}) => ({
  correo: "lucia.ramirez@correo.pe",
  nombre: "Lucía Ramírez",
  clave: huellaClave("reserva2024"),
  rol: "cliente",
  creadoEn: "2024-10-24T10:00:00.000Z",
  ...cambios,
});

const sinSesion = (cuentas = [cuentaLucia()]) => ({
  version: 1,
  cuentas,
  sesion: null,
});

const escribirAcceso = async (correo, clave) => {
  const usuario = userEvent.setup();
  await usuario.type(screen.getByLabelText(/Correo electrónico/i), correo);
  await usuario.type(screen.getByLabelText(/Contraseña/i), clave);
  return usuario;
};

describe("Login", () => {
  it("al enviar vacío marca el correo y lleva el foco al campo", async () => {
    renderCliente(<Login />, { route: "/login", cuenta: sinSesion() });
    const usuario = userEvent.setup();

    await usuario.click(screen.getByRole("button", { name: "Ingresar" }));

    expect(screen.getByText("Escribe tu correo electrónico")).toBeInTheDocument();
    expect(screen.getByText("Escribe tu contraseña")).toBeInTheDocument();
    expect(document.activeElement).toBe(screen.getByLabelText(/Correo electrónico/i));
  });

  it("explica qué le falta al correo cuando no tiene arroba", async () => {
    renderCliente(<Login />, { route: "/login", cuenta: sinSesion() });
    const usuario = await escribirAcceso("lucia.ramirez.correo.pe", "reserva2024");

    await usuario.click(screen.getByRole("button", { name: "Ingresar" }));

    expect(screen.getByText("Revisa el correo: falta el @")).toBeInTheDocument();
  });

  it("inicia la sesión y la deja guardada con las credenciales correctas", async () => {
    renderCliente(<Login />, { route: "/login", cuenta: sinSesion() });
    const usuario = await escribirAcceso("Lucia.Ramirez@correo.pe", "reserva2024");

    await usuario.click(screen.getByRole("button", { name: "Ingresar" }));

    await waitFor(() => {
      expect(estadoCuentaGuardado().sesion).toEqual({
        correo: "lucia.ramirez@correo.pe",
        nombre: "Lucía Ramírez",
        rol: "cliente",
      });
    });
  });

  it("no deja entrar con una contraseña que no coincide", async () => {
    renderCliente(<Login />, { route: "/login", cuenta: sinSesion() });
    const usuario = await escribirAcceso("lucia.ramirez@correo.pe", "otraclave");

    await usuario.click(screen.getByRole("button", { name: "Ingresar" }));

    expect(
      screen.getByText("La contraseña no coincide con la de esta cuenta"),
    ).toBeInTheDocument();
    expect(estadoCuentaGuardado().sesion).toBeNull();
  });

  it("entra con la cuenta de demostración desde Continuar con Google", async () => {
    renderCliente(<Login />, { route: "/login", cuenta: sinSesion() });
    const usuario = userEvent.setup();

    await usuario.click(screen.getByRole("button", { name: "Continuar con Google" }));

    await waitFor(() => {
      expect(estadoCuentaGuardado().sesion.correo).toBe(CUENTA_DEMO.correo);
    });
  });
});

describe("Registro", () => {
  it("rechaza un correo que ya tiene cuenta", async () => {
    renderCliente(<Registro />, { route: "/registro", cuenta: sinSesion() });
    const usuario = userEvent.setup();

    await usuario.type(screen.getByLabelText(/Nombre completo/i), "Lucía Ramírez");
    await usuario.type(screen.getByLabelText(/Correo electrónico/i), "lucia.ramirez@correo.pe");
    await usuario.type(screen.getByLabelText(/Contraseña/i), "reserva2024");
    await usuario.click(screen.getByRole("button", { name: "Crear cuenta" }));

    expect(
      screen.getByText("Ya existe una cuenta con ese correo. Ingresa con tu contraseña."),
    ).toBeInTheDocument();
    expect(estadoCuentaGuardado().cuentas).toHaveLength(1);
  });

  it("crea la cuenta, abre la sesión y siembra las reservas de ejemplo", async () => {
    renderCliente(<Registro />, { route: "/registro", cuenta: sinSesion([]) });
    const usuario = userEvent.setup();

    await usuario.type(screen.getByLabelText(/Nombre completo/i), "Lucía Ramírez");
    await usuario.type(screen.getByLabelText(/Correo electrónico/i), "lucia.ramirez@correo.pe");
    await usuario.type(screen.getByLabelText(/Contraseña/i), "reserva2024");
    await usuario.click(screen.getByRole("button", { name: "Crear cuenta" }));

    await waitFor(() => {
      expect(estadoCuentaGuardado().sesion.correo).toBe("lucia.ramirez@correo.pe");
    });
    await waitFor(() => {
      expect(estadoReservasGuardado().reservas).toHaveLength(3);
    });
    expect(estadoReservasGuardado().reservas.every((r) => r.correo === "lucia.ramirez@correo.pe")).toBe(true);
  });

  it("no crea nada cuando la contraseña es corta", async () => {
    renderCliente(<Registro />, { route: "/registro", cuenta: sinSesion([]) });
    const usuario = userEvent.setup();

    await usuario.type(screen.getByLabelText(/Nombre completo/i), "Lucía Ramírez");
    await usuario.type(screen.getByLabelText(/Correo electrónico/i), "lucia.ramirez@correo.pe");
    await usuario.type(screen.getByLabelText(/Contraseña/i), "corta");
    await usuario.click(screen.getByRole("button", { name: "Crear cuenta" }));

    expect(
      screen.getByText("La contraseña debe tener al menos 8 caracteres"),
    ).toBeInTheDocument();
    expect(estadoCuentaGuardado().cuentas).toHaveLength(0);
  });
});
