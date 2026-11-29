import { describe, expect, it } from "vitest";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";

import { CUENTA_DEMO } from "@/content/cliente";
import { server } from "@/test/msw/server";
import {
  estadoCuentaGuardado,
  estadoReservasGuardado,
  renderCliente,
} from "@/test/renderCliente";
import { Login } from "./Login";
import { Registro } from "./Registro";

const sinSesion = (cuentas = []) => ({
  version: 1,
  cuentas,
  sesion: null,
});

const tokenGuardado = () => {
  const crudo = window.localStorage.getItem("elhuarike.token.v1");
  return crudo === null ? null : JSON.parse(crudo);
};

const escribirAcceso = async (correo, clave) => {
  const usuario = userEvent.setup();
  await usuario.type(screen.getByLabelText(/Correo electrónico/i), correo);
  await usuario.type(screen.getByLabelText(/Contraseña/i), clave);
  return usuario;
};

const escribirRegistro = async ({
  nombre = "Lucía Ramírez",
  correo = "lucia.ramirez@correo.pe",
  telefono = "987654321",
  clave = "reserva2024",
  confirmacion = clave,
} = {}) => {
  const usuario = userEvent.setup();
  await usuario.type(screen.getByLabelText(/Nombre completo/i), nombre);
  await usuario.type(screen.getByLabelText(/Correo electrónico/i), correo);
  await usuario.type(screen.getByLabelText(/Teléfono/i), telefono);
  await usuario.type(screen.getByLabelText(/^Contraseña/i), clave);
  await usuario.type(screen.getByLabelText(/Confirma tu contraseña/i), confirmacion);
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

  it("inicia la sesión con el token y el usuario que devuelve el API", async () => {
    renderCliente(<Login />, { route: "/login", cuenta: sinSesion() });
    const usuario = await escribirAcceso("demo@elhuarike.com", "reservas2024");

    await usuario.click(screen.getByRole("button", { name: "Ingresar" }));

    await waitFor(() => {
      expect(estadoCuentaGuardado().sesion).toMatchObject({
        correo: "demo@elhuarike.com",
        nombre: "Lucía Ramírez",
        rol: "cliente",
      });
    });
    expect(tokenGuardado()).toBe("mock-token-cliente");
  });

  it("muestra en el campo clave el 401 de contraseña del API", async () => {
    renderCliente(<Login />, { route: "/login", cuenta: sinSesion() });
    const usuario = await escribirAcceso("demo@elhuarike.com", "otraclave");

    await usuario.click(screen.getByRole("button", { name: "Ingresar" }));

    expect(screen.getByText("La contraseña no coincide.")).toBeInTheDocument();
    expect(estadoCuentaGuardado().sesion).toBeNull();
    expect(tokenGuardado()).toBeNull();
  });

  it("muestra en el campo correo el 401 de cuenta inexistente", async () => {
    renderCliente(<Login />, { route: "/login", cuenta: sinSesion() });
    const usuario = await escribirAcceso("nadie@elhuarike.com", "reservas2024");

    await usuario.click(screen.getByRole("button", { name: "Ingresar" }));

    expect(
      screen.getByText("No encontramos una cuenta con ese correo."),
    ).toBeInTheDocument();
    expect(tokenGuardado()).toBeNull();
  });

  it("avisa que hay que esperar ante el 429 de intentos", async () => {
    renderCliente(<Login />, { route: "/login", cuenta: sinSesion() });
    const usuario = await escribirAcceso("demo@elhuarike.com", "demasiadas");

    await usuario.click(screen.getByRole("button", { name: "Ingresar" }));

    expect(
      screen.getByText("Demasiados intentos. Espera un minuto antes de reintentar."),
    ).toBeInTheDocument();
    expect(tokenGuardado()).toBeNull();
  });

  it("convierte el fallo de red en un aviso accionable", async () => {
    const { urlApi } = await import("@/services/api");
    server.use(http.post(`${urlApi()}/auth/login`, () => HttpResponse.error()));
    renderCliente(<Login />, { route: "/login", cuenta: sinSesion() });
    const usuario = await escribirAcceso("demo@elhuarike.com", "reservas2024");

    await usuario.click(screen.getByRole("button", { name: "Ingresar" }));

    expect(
      screen.getByText(
        "No pudimos conectar con El Huarike. Revisa tu conexión e inténtalo de nuevo.",
      ),
    ).toBeInTheDocument();
    expect(tokenGuardado()).toBeNull();
  });

  it("entra con la cuenta de demostración desde Continuar con Google", async () => {
    renderCliente(<Login />, { route: "/login", cuenta: sinSesion() });
    const usuario = userEvent.setup();

    await usuario.click(screen.getByRole("button", { name: "Continuar con Google" }));

    await waitFor(() => {
      expect(estadoCuentaGuardado().sesion.correo).toBe(CUENTA_DEMO.correo);
    });
    expect(tokenGuardado()).toBe("mock-token-cliente");
  });
});

describe("Registro", () => {
  it("crea la cuenta con token, abre la sesión y siembra las reservas de ejemplo", async () => {
    renderCliente(<Registro />, { route: "/registro", cuenta: sinSesion() });
    const usuario = await escribirRegistro();

    await usuario.click(screen.getByRole("button", { name: "Crear cuenta" }));

    await waitFor(() => {
      expect(estadoCuentaGuardado().sesion.correo).toBe("lucia.ramirez@correo.pe");
    });
    expect(estadoCuentaGuardado().sesion).toMatchObject({
      nombre: "Lucía Ramírez",
      rol: "cliente",
    });
    expect(tokenGuardado()).toBe("mock-token-cliente");
    await waitFor(() => {
      expect(estadoReservasGuardado().reservas).toHaveLength(3);
    });
    expect(
      estadoReservasGuardado().reservas.every((r) => r.correo === "lucia.ramirez@correo.pe"),
    ).toBe(true);
  });

  it("mapea el 422 de correo duplicado al campo del formulario", async () => {
    renderCliente(<Registro />, { route: "/registro", cuenta: sinSesion() });
    const usuario = await escribirRegistro({ correo: "usado@elhuarike.com" });

    await usuario.click(screen.getByRole("button", { name: "Crear cuenta" }));

    expect(screen.getByText("El correo ya está registrado.")).toBeInTheDocument();
    expect(estadoCuentaGuardado().sesion).toBeNull();
    expect(tokenGuardado()).toBeNull();
  });

  it("no crea nada cuando el teléfono no es peruano válido", async () => {
    renderCliente(<Registro />, { route: "/registro", cuenta: sinSesion() });
    const usuario = await escribirRegistro({ telefono: "12345" });

    await usuario.click(screen.getByRole("button", { name: "Crear cuenta" }));

    expect(screen.getByText("El teléfono debe tener 9 dígitos")).toBeInTheDocument();
    expect(estadoCuentaGuardado().sesion).toBeNull();
    expect(tokenGuardado()).toBeNull();
  });

  it("no crea nada cuando la confirmación no coincide", async () => {
    renderCliente(<Registro />, { route: "/registro", cuenta: sinSesion() });
    const usuario = await escribirRegistro({ confirmacion: "otraclave" });

    await usuario.click(screen.getByRole("button", { name: "Crear cuenta" }));

    expect(screen.getByText("Las contraseñas no coinciden")).toBeInTheDocument();
    expect(estadoCuentaGuardado().sesion).toBeNull();
  });

  it("no crea nada cuando la contraseña es corta", async () => {
    renderCliente(<Registro />, { route: "/registro", cuenta: sinSesion() });
    const usuario = await escribirRegistro({ clave: "corta", confirmacion: "corta" });

    await usuario.click(screen.getByRole("button", { name: "Crear cuenta" }));

    expect(
      screen.getByText("La contraseña debe tener al menos 8 caracteres"),
    ).toBeInTheDocument();
    expect(estadoCuentaGuardado().sesion).toBeNull();
  });
});
