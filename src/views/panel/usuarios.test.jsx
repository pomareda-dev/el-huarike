import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Route, Routes } from "react-router-dom";
import { http, HttpResponse } from "msw";

import { urlApi } from "@/services/api";
import { server } from "@/test/msw/server";
import {
  handlersPanel,
  reiniciarFixturasPanel,
  sembrarUsuariosPanel,
} from "@/test/handlers-panel";
import { conTokenPanel, cuentaAdmin, renderPanel } from "@/test/renderPanel";
import { Usuarios } from "./Usuarios";

const base = urlApi();

/** Usuario con la forma exacta del recurso del API (snake_case). */
const usuarioApi = (id, cambios = {}) => ({
  id,
  nombre: `Persona ${id}`,
  correo: `persona${id}@correo.pe`,
  telefono: "+51 987 654 321",
  rol: "cliente",
  activa: true,
  creado_en: `2026-11-${String(10 + id).padStart(2, "0")}T02:04:00.000-05:00`,
  actualizado_en: "2026-11-30T02:04:00.000-05:00",
  ...cambios,
});

const ana = () =>
  usuarioApi(1, {
    nombre: "Ana Quispe",
    correo: "ana.quispe@elhuarike.pe",
    rol: "admin",
    creado_en: "2026-11-11T01:04:00.000-05:00",
  });

const lucia = () =>
  usuarioApi(2, {
    nombre: "Lucía Ramírez",
    correo: "demo@elhuarike.com",
    creado_en: "2026-11-12T02:04:00.000-05:00",
  });

const maria = () =>
  usuarioApi(3, {
    nombre: "María Fernández",
    correo: "maria.fernandez@correo.com",
    activa: false,
    creado_en: "2026-11-13T02:04:00.000-05:00",
  });

const urlOriginal = {
  crear: window.URL.createObjectURL,
  revocar: window.URL.revokeObjectURL,
};

beforeEach(() => {
  reiniciarFixturasPanel();
  conTokenPanel();
  server.use(...handlersPanel);
});

afterEach(() => {
  server.events.removeAllListeners();
  vi.restoreAllMocks();
  window.URL.createObjectURL = urlOriginal.crear;
  window.URL.revokeObjectURL = urlOriginal.revocar;
});

// `cuentaAdmin` inyecta el estado de sesión: así `CuentaProvider` no valida el
// token de prueba con `GET auth/me` (que lo borraría por no ser un token real)
// y la vista conserva el Bearer para sus peticiones, incluido el CSV.
const montar = () =>
  renderPanel(<Usuarios />, {
    route: "/panel/usuarios",
    cuenta: cuentaAdmin(),
  });

const filas = () =>
  within(screen.getByRole("table")).getAllByRole("row").slice(1);

const fila = (nombre) => screen.getByText(nombre).closest("tr");

const dialogo = () => within(screen.getByRole("dialog"));

/** Registra método y URL de cada petición que la vista hace al API. */
const registrarPeticiones = () => {
  const peticiones = [];
  server.events.on("request:start", ({ request }) => {
    peticiones.push({ metodo: request.method, url: new URL(request.url) });
  });
  return peticiones;
};

const pedidosA = (peticiones, sufijo) =>
  peticiones.filter(({ url }) => url.pathname.endsWith(sufijo));

const pedidosConMetodo = (peticiones, metodo, sufijo) =>
  pedidosA(peticiones, sufijo).filter((peticion) => peticion.metodo === metodo);

const abrirAlta = async (usuario) => {
  await usuario.click(screen.getByRole("button", { name: "Nuevo usuario" }));
  return dialogo();
};

const llenarAlta = async (usuario, cambios = {}) => {
  const campos = {
    nombre: "Rosa Ttito",
    correo: "rosa.ttito@correo.pe",
    telefono: "+51 900 000 111",
    password: "secreta123",
    confirmacion: "secreta123",
    ...cambios,
  };
  await usuario.type(dialogo().getByLabelText(/Nombre completo/), campos.nombre);
  await usuario.type(dialogo().getByLabelText(/^Correo/), campos.correo);
  await usuario.type(dialogo().getByLabelText(/^Teléfono/), campos.telefono);
  await usuario.type(dialogo().getByLabelText(/^Contraseña/), campos.password);
  await usuario.type(
    dialogo().getByLabelText(/^Confirmar contraseña/),
    campos.confirmacion,
  );
};

describe("Usuarios del panel contra /panel/usuarios", () => {
  it("pinta la lista y el resumen que devuelve el servidor", async () => {
    montar();

    expect(await screen.findByText("Ana Quispe")).toBeInTheDocument();
    expect(screen.getByText("Lucía Ramírez")).toBeInTheDocument();
    expect(filas()).toHaveLength(2);
    expect(
      screen.getAllByText(
        "2 cuentas registradas · 1 administradores · 0 inactivas",
      ).length,
    ).toBeGreaterThan(0);
    expect(screen.getByText("Página 1 de 1")).toBeInTheDocument();
    expect(within(fila("Ana Quispe")).getByText("Admin")).toBeInTheDocument();
    expect(within(fila("Ana Quispe")).getByText("Activa")).toBeInTheDocument();
    expect(
      within(fila("Ana Quispe")).getByText("ana.quispe@elhuarike.pe"),
    ).toBeInTheDocument();
  });

  it("filtra por texto, rol y estado pidiéndoselo al servidor", async () => {
    sembrarUsuariosPanel([ana(), lucia(), maria()]);
    montar();
    const usuario = userEvent.setup();
    const peticiones = registrarPeticiones();
    await screen.findByText("Ana Quispe");
    expect(filas()).toHaveLength(3);

    // El texto se debounce y viaja como `texto`.
    await usuario.type(screen.getByLabelText(/Buscar cuenta/), "lucia");
    await waitFor(
      () => {
        expect(filas()).toHaveLength(1);
        expect(screen.getByText("Lucía Ramírez")).toBeInTheDocument();
      },
      { timeout: 3000 },
    );
    expect(
      pedidosA(peticiones, "/panel/usuarios").some(
        ({ url }) => url.searchParams.get("texto") === "lucia",
      ),
    ).toBe(true);

    await usuario.clear(screen.getByLabelText(/Buscar cuenta/));
    await usuario.selectOptions(screen.getByLabelText("Rol"), "cliente");
    await waitFor(() => expect(filas()).toHaveLength(2));
    expect(
      pedidosA(peticiones, "/panel/usuarios").some(
        ({ url }) => url.searchParams.get("rol") === "cliente",
      ),
    ).toBe(true);

    await usuario.click(screen.getByRole("button", { name: "Inactivas" }));
    await waitFor(() => {
      expect(filas()).toHaveLength(1);
      expect(screen.getByText("María Fernández")).toBeInTheDocument();
    });
    expect(
      pedidosA(peticiones, "/panel/usuarios").some(
        ({ url }) => url.searchParams.get("estado") === "inactiva",
      ),
    ).toBe(true);

    // El chip "Administradores" se traduce en `rol=admin`.
    await usuario.click(screen.getByRole("button", { name: "Administradores" }));
    await waitFor(() => {
      expect(filas()).toHaveLength(1);
      expect(screen.getByText("Ana Quispe")).toBeInTheDocument();
    });
    expect(
      pedidosA(peticiones, "/panel/usuarios").some(
        ({ url }) =>
          url.searchParams.get("rol") === "admin" &&
          url.searchParams.get("estado") === "todas",
      ),
    ).toBe(true);
  });

  it("pagina con el meta del servidor", async () => {
    sembrarUsuariosPanel(
      Array.from({ length: 8 }, (_, indice) => usuarioApi(indice + 1)),
    );
    montar();
    const usuario = userEvent.setup();
    const peticiones = registrarPeticiones();

    expect(await screen.findByText("Persona 8")).toBeInTheDocument();
    expect(filas()).toHaveLength(6);
    expect(screen.getByText("Página 1 de 2")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Anterior" }),
    ).toBeDisabled();

    await usuario.click(screen.getByRole("button", { name: "Siguiente" }));

    expect(await screen.findByText("Persona 1")).toBeInTheDocument();
    expect(filas()).toHaveLength(2);
    expect(screen.getByText("Página 2 de 2")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Siguiente" }),
    ).toBeDisabled();
    expect(
      pedidosA(peticiones, "/panel/usuarios").some(
        ({ url }) => url.searchParams.get("page") === "2",
      ),
    ).toBe(true);
  });

  it("asciende a un cliente con PATCH rol y recarga la lista", async () => {
    montar();
    const usuario = userEvent.setup();
    const peticiones = registrarPeticiones();
    await screen.findByText("Lucía Ramírez");

    await usuario.click(
      within(fila("Lucía Ramírez")).getByRole("button", { name: "Hacer admin" }),
    );

    expect(await screen.findByText("Rol actualizado")).toBeInTheDocument();
    await waitFor(() => {
      expect(
        within(fila("Lucía Ramírez")).getByRole("button", { name: "Quitar admin" }),
      ).toBeInTheDocument();
    });
    expect(within(fila("Lucía Ramírez")).getByText("Admin")).toBeInTheDocument();
    expect(
      pedidosConMetodo(peticiones, "PATCH", "/panel/usuarios/2/rol"),
    ).toHaveLength(1);
  });

  it("desactiva y reactiva una cuenta con PATCH y refresca el resumen", async () => {
    montar();
    const usuario = userEvent.setup();
    const peticiones = registrarPeticiones();
    await screen.findByText("Lucía Ramírez");

    await usuario.click(
      within(fila("Lucía Ramírez")).getByRole("button", { name: "Desactivar" }),
    );

    expect(
      await screen.findByText("Estado de la cuenta actualizado"),
    ).toBeInTheDocument();
    await waitFor(() => {
      expect(
        within(fila("Lucía Ramírez")).getByText("Inactiva"),
      ).toBeInTheDocument();
    });
    expect(
      (
        await screen.findAllByText(
          "2 cuentas registradas · 1 administradores · 1 inactivas",
        )
      ).length,
    ).toBeGreaterThan(0);
    expect(
      pedidosConMetodo(peticiones, "PATCH", "/panel/usuarios/2/desactivar"),
    ).toHaveLength(1);

    await usuario.click(
      within(fila("Lucía Ramírez")).getByRole("button", { name: "Activar" }),
    );

    await waitFor(() => {
      expect(
        within(fila("Lucía Ramírez")).getByText("Activa"),
      ).toBeInTheDocument();
    });
    expect(
      (
        await screen.findAllByText(
          "2 cuentas registradas · 1 administradores · 0 inactivas",
        )
      ).length,
    ).toBeGreaterThan(0);
    expect(
      pedidosConMetodo(peticiones, "PATCH", "/panel/usuarios/2/activar"),
    ).toHaveLength(1);
  });

  it("pinta el 409 del último administrador tal como lo escribe el servidor", async () => {
    // El admin de la sesión (id 1) no es administrador en esta siembra: así la
    // guarda que responde es la del último admin, no la de la propia cuenta.
    sembrarUsuariosPanel([
      usuarioApi(1, {
        nombre: "Ana Quispe",
        correo: "ana.quispe@elhuarike.pe",
        rol: "cliente",
      }),
      usuarioApi(2, {
        nombre: "Jorge Salas",
        correo: "jorge@elhuarike.pe",
        rol: "admin",
      }),
    ]);
    montar();
    const usuario = userEvent.setup();
    const peticiones = registrarPeticiones();
    await screen.findByText("Jorge Salas");

    await usuario.click(
      within(fila("Jorge Salas")).getByRole("button", { name: "Desactivar" }),
    );

    expect(
      await screen.findByText(
        "No podés dejar el panel sin administradores activos.",
      ),
    ).toBeInTheDocument();
    expect(
      pedidosConMetodo(peticiones, "PATCH", "/panel/usuarios/2/desactivar"),
    ).toHaveLength(1);
    // Nada cambió: la cuenta sigue activa.
    expect(within(fila("Jorge Salas")).getByText("Activa")).toBeInTheDocument();
  });

  it("muestra el 409 de autodesactivación de la cuenta propia", async () => {
    montar();
    const usuario = userEvent.setup();
    await screen.findByText("Ana Quispe");

    await usuario.click(
      within(fila("Ana Quispe")).getByRole("button", { name: "Desactivar" }),
    );

    expect(
      await screen.findByText("No podés desactivar tu propia cuenta."),
    ).toBeInTheDocument();
    expect(within(fila("Ana Quispe")).getByText("Activa")).toBeInTheDocument();
  });

  it("crea un usuario desde el modal y refresca la lista", async () => {
    montar();
    const usuario = userEvent.setup();
    const peticiones = registrarPeticiones();
    await screen.findByText("Ana Quispe");

    await abrirAlta(usuario);
    await llenarAlta(usuario);
    await usuario.click(screen.getByRole("button", { name: "Guardar usuario" }));

    expect(await screen.findByText("Usuario creado")).toBeInTheDocument();
    expect(await screen.findByText("Rosa Ttito")).toBeInTheDocument();
    expect(
      within(fila("Rosa Ttito")).getByText("rosa.ttito@correo.pe"),
    ).toBeInTheDocument();
    expect(
      pedidosConMetodo(peticiones, "POST", "/panel/usuarios"),
    ).toHaveLength(1);
    // Tras el alta la vista vuelve a pedir la primera página al servidor.
    expect(
      pedidosA(peticiones, "/panel/usuarios").some(
        ({ url }) => url.searchParams.get("page") === "1",
      ),
    ).toBe(true);
  });

  it("pinta el 422 por campo del alta y deja el diálogo abierto", async () => {
    montar();
    const usuario = userEvent.setup();
    await screen.findByText("Ana Quispe");

    await abrirAlta(usuario);
    await llenarAlta(usuario, { password: "corta", confirmacion: "corta" });
    await usuario.click(screen.getByRole("button", { name: "Guardar usuario" }));

    expect(
      await dialogo().findByText(
        "La contraseña debe tener al menos 8 caracteres.",
      ),
    ).toBeInTheDocument();

    await usuario.clear(dialogo().getByLabelText(/^Contraseña/));
    await usuario.type(dialogo().getByLabelText(/^Contraseña/), "secreta123");
    await usuario.clear(dialogo().getByLabelText(/^Confirmar contraseña/));
    await usuario.type(
      dialogo().getByLabelText(/^Confirmar contraseña/),
      "secreta124",
    );
    await usuario.click(screen.getByRole("button", { name: "Guardar usuario" }));

    expect(
      await dialogo().findByText("Las contraseñas no coinciden."),
    ).toBeInTheDocument();
    expect(
      dialogo().queryByText("La contraseña debe tener al menos 8 caracteres."),
    ).not.toBeInTheDocument();

    await usuario.clear(dialogo().getByLabelText(/^Confirmar contraseña/));
    await usuario.type(
      dialogo().getByLabelText(/^Confirmar contraseña/),
      "secreta123",
    );
    await usuario.clear(dialogo().getByLabelText(/^Correo/));
    await usuario.type(dialogo().getByLabelText(/^Correo/), "demo@elhuarike.com");
    await usuario.click(screen.getByRole("button", { name: "Guardar usuario" }));

    expect(
      await dialogo().findByText("Ese correo ya está registrado."),
    ).toBeInTheDocument();
  });

  it("edita un usuario con PUT y recarga la lista", async () => {
    montar();
    const usuario = userEvent.setup();
    const peticiones = registrarPeticiones();
    await screen.findByText("Lucía Ramírez");

    await usuario.click(
      within(fila("Lucía Ramírez")).getByRole("button", {
        name: "Editar usuario",
      }),
    );
    const nombre = dialogo().getByLabelText(/Nombre completo/);
    await usuario.clear(nombre);
    await usuario.type(nombre, "Lucía R. Ramírez");
    await usuario.click(screen.getByRole("button", { name: "Guardar usuario" }));

    expect(await screen.findByText("Usuario actualizado")).toBeInTheDocument();
    expect(await screen.findByText("Lucía R. Ramírez")).toBeInTheDocument();
    expect(
      pedidosConMetodo(peticiones, "PUT", "/panel/usuarios/2"),
    ).toHaveLength(1);
  });

  it("muestra el vacío cuando el servidor no encuentra coincidencias", async () => {
    montar();
    const usuario = userEvent.setup();
    await screen.findByText("Ana Quispe");

    await usuario.type(screen.getByLabelText(/Buscar cuenta/), "zzz");

    expect(
      await screen.findByText(
        "No encontramos cuentas con esos filtros",
        {},
        { timeout: 3000 },
      ),
    ).toBeInTheDocument();
    expect(screen.queryByRole("table")).not.toBeInTheDocument();

    await usuario.click(screen.getByRole("button", { name: "Limpiar filtros" }));
    expect(await screen.findByText("Ana Quispe")).toBeInTheDocument();
  });

  it("exporta el CSV con el token de la sesión", async () => {
    const crearObjetoUrl = vi.fn(() => "blob:mock");
    const revocarObjetoUrl = vi.fn();
    window.URL.createObjectURL = crearObjetoUrl;
    window.URL.revokeObjectURL = revocarObjetoUrl;

    montar();
    const usuario = userEvent.setup();
    const pedidos = [];
    server.events.on("request:start", ({ request }) => pedidos.push(request));
    await screen.findByText("Ana Quispe");

    await usuario.click(screen.getByRole("button", { name: "Exportar lista" }));

    expect(await screen.findByText("CSV descargado")).toBeInTheDocument();
    expect(crearObjetoUrl).toHaveBeenCalledTimes(1);
    expect(revocarObjetoUrl).toHaveBeenCalledTimes(1);
    // El CSV viaja con el token de la sesión, nunca con un `<a href>` directo.
    expect(
      pedidos.some(
        (request) =>
          new URL(request.url).pathname.endsWith("/panel/usuarios/export.csv") &&
          request.headers.get("authorization") === "Bearer token-panel-prueba",
      ),
    ).toBe(true);
  });

  it("muestra el error de red con reintentar y se recupera", async () => {
    server.use(http.get(`${base}/panel/usuarios`, () => HttpResponse.error()));
    montar();

    expect(
      await screen.findByText("No pudimos cargar las cuentas"),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Reintentar" })).toBeInTheDocument();

    // El último handler registrado gana: reintentar ya responde bien.
    server.use(...handlersPanel);
    const usuario = userEvent.setup();
    await usuario.click(screen.getByRole("button", { name: "Reintentar" }));

    expect(await screen.findByText("Ana Quispe")).toBeInTheDocument();
  });

  it("vuelve al login cuando la sesión no tiene permiso (403)", async () => {
    server.use(
      http.get(`${base}/panel/usuarios`, () =>
        HttpResponse.json({ message: "No tienes permiso." }, { status: 403 }),
      ),
    );
    renderPanel(
      <Routes>
        <Route path="/panel/usuarios" element={<Usuarios />} />
        <Route path="/login" element={<p>Pantalla de login</p>} />
      </Routes>,
      { route: "/panel/usuarios", cuenta: cuentaAdmin() },
    );

    expect(await screen.findByText("Pantalla de login")).toBeInTheDocument();
  });
});
