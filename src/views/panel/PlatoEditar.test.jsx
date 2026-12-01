import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Route, Routes } from "react-router-dom";

import { server } from "@/test/msw/server";
import { handlersPanel, reiniciarFixturasPanel } from "@/test/handlers-panel";
import { cuentaAdmin, conTokenPanel, renderPanel } from "@/test/renderPanel";
import { Carta } from "./Carta";
import { PlatoEditar } from "./PlatoEditar";

const App = () => (
  <Routes>
    <Route path="/panel/carta" element={<Carta />} />
    <Route path="/panel/carta/nueva" element={<PlatoEditar />} />
    <Route path="/panel/carta/:platoId" element={<PlatoEditar />} />
  </Routes>
);

beforeEach(() => {
  reiniciarFixturasPanel();
  conTokenPanel();
  server.use(...handlersPanel);
});

// Los listeners de MSW son globales al servidor: cada test deja el suyo limpio.
afterEach(() => {
  server.events.removeAllListeners();
});

/** Registra método, URL y cuerpo (JSON) de cada petición de la vista al API. */
const registrarPeticiones = () => {
  const peticiones = [];
  server.events.on("request:start", ({ request }) => {
    peticiones.push({
      metodo: request.method,
      url: new URL(request.url),
      cuerpo: request
        .clone()
        .json()
        .catch(() => null),
    });
  });
  return peticiones;
};

const montar = (route) =>
  renderPanel(<App />, { route, cuenta: cuentaAdmin() });

const esperarFormulario = async (nombre) => {
  const campoNombre = await screen.findByLabelText(/Nombre del plato/);
  expect(campoNombre).toHaveValue(nombre);
  return campoNombre;
};

const checkDestacado = () => screen.getByRole("switch", { name: "Destacado" });

const filaCarta = (nombre) =>
  screen
    .getByRole("switch", { name: `Disponibilidad de ${nombre}` })
    .closest(".panel-carta__fila");

describe("Destacado en el formulario de plato", () => {
  it("muestra el check de Destacado marcado cuando el plato lo está", async () => {
    montar("/panel/carta/1");

    await esperarFormulario("Cebiche clásico");
    expect(checkDestacado()).toBeChecked();
  });

  it("deja el check apagado cuando el plato no está destacado", async () => {
    montar("/panel/carta/2");

    await esperarFormulario("Cebiche mixto");
    expect(checkDestacado()).not.toBeChecked();
  });

  it("manda destacado en el PUT y la carta deja de mostrarlo", async () => {
    montar("/panel/carta/1");
    const usuario = userEvent.setup();
    const peticiones = registrarPeticiones();

    await esperarFormulario("Cebiche clásico");
    await usuario.click(checkDestacado());
    expect(checkDestacado()).not.toBeChecked();
    await usuario.click(screen.getByRole("button", { name: "Guardar cambios" }));

    const edicion = peticiones.find(
      ({ metodo, url }) =>
        metodo === "PUT" && url.pathname.endsWith("/panel/platos/1"),
    );
    expect(edicion).toBeDefined();
    expect(await edicion.cuerpo).toMatchObject({ destacado: false });

    // El formulario vuelve a la carta, que ya lee el plato sin destacado.
    await screen.findByText(
      "12 platos en 4 categorías · 11 disponibles · 1 agotado",
    );
    await waitFor(() =>
      expect(
        within(filaCarta("Cebiche clásico")).queryAllByText("Destacado"),
      ).toHaveLength(0),
    );
  });

  it("crea un plato destacado con el POST", async () => {
    montar("/panel/carta/nueva");
    const usuario = userEvent.setup();
    const peticiones = registrarPeticiones();

    await esperarFormulario("");
    await usuario.type(screen.getByLabelText(/Nombre del plato/), "Causa limeña");
    await usuario.type(screen.getByLabelText(/Precio/), "28");
    await usuario.click(checkDestacado());
    await usuario.click(screen.getByRole("button", { name: "Crear plato" }));

    const alta = peticiones.find(
      ({ metodo, url }) =>
        metodo === "POST" && url.pathname.endsWith("/panel/platos"),
    );
    expect(alta).toBeDefined();
    expect(await alta.cuerpo).toMatchObject({
      nombre: "Causa limeña",
      destacado: true,
    });

    await screen.findByText(
      "13 platos en 4 categorías · 12 disponibles · 1 agotado",
    );
    expect(
      within(filaCarta("Causa limeña")).getAllByText("Destacado").length,
    ).toBeGreaterThan(0);
  });
});
