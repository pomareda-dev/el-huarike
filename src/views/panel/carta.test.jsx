import { beforeEach, describe, expect, it } from "vitest";
import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Route, Routes } from "react-router-dom";
import { http, HttpResponse } from "msw";

import { urlApi } from "@/services/api";
import { server } from "@/test/msw/server";
import { handlersPanel, reiniciarFixturasPanel, sembrarCartaPanel } from "@/test/handlers-panel";
import { cuentaAdmin, conTokenPanel, renderPanel } from "@/test/renderPanel";
import { Carta } from "./Carta";

const base = urlApi();

beforeEach(() => {
  reiniciarFixturasPanel();
  conTokenPanel();
  server.use(...handlersPanel);
});

const montar = () =>
  renderPanel(<Carta />, {
    route: "/panel/carta",
    cuenta: cuentaAdmin(),
  });

const filaDe = (nombre) =>
  screen
    .getByRole("switch", { name: `Disponibilidad de ${nombre}` })
    .closest(".panel-carta__fila");

describe("Carta del panel contra /panel/carta", () => {
  it("agrupa por categoría y muestra el resumen del servidor", async () => {
    montar();

    expect(
      await screen.findByText("12 platos en 4 categorías · 11 disponibles · 1 agotado"),
    ).toBeInTheDocument();
    expect(screen.getByText("Cebiches y tiraditos")).toBeInTheDocument();
    expect(screen.getByText("Piqueos")).toBeInTheDocument();
    expect(
      screen.getByText("12 platos en 4 categorías · 11 disponibles · 1 agotado"),
    ).toBeInTheDocument();
    expect(screen.getByText("S/ 45")).toBeInTheDocument();
    expect(screen.getByText("1–10 de 12")).toBeInTheDocument();
    expect(
      within(filaDe("Chaufa de mariscos")).getAllByText("Agotado").length,
    ).toBeGreaterThan(0);
  });

  it("pagina las filas en el cliente (el endpoint no pagina)", async () => {
    montar();
    const usuario = userEvent.setup();
    await screen.findByText("12 platos en 4 categorías · 11 disponibles · 1 agotado");

    await usuario.click(screen.getByRole("button", { name: "Siguiente" }));

    expect(await screen.findByText("11–12 de 12")).toBeInTheDocument();
    expect(screen.getAllByText("Suspiro limeño").length).toBeGreaterThan(0);
    expect(screen.queryAllByText("Cebiche clásico")).toHaveLength(0);
  });

  it("filtra por texto y disponibilidad sin pedirle nada al servidor", async () => {
    montar();
    const usuario = userEvent.setup();
    await screen.findByText("12 platos en 4 categorías · 11 disponibles · 1 agotado");

    await usuario.type(
      screen.getByRole("searchbox", { name: "Buscar plato o categoría" }),
      "causa",
    );
    expect(screen.getByText("1–1 de 1")).toBeInTheDocument();
    expect(screen.queryAllByText("Cebiche clásico")).toHaveLength(0);

    await usuario.clear(
      screen.getByRole("searchbox", { name: "Buscar plato o categoría" }),
    );
    await usuario.click(screen.getByRole("button", { name: "Agotados" }));
    expect(screen.getByText("1–1 de 1")).toBeInTheDocument();
    expect(screen.getAllByText("Chaufa de mariscos").length).toBeGreaterThan(0);

    await usuario.type(
      screen.getByRole("searchbox", { name: "Buscar plato o categoría" }),
      "no-existe",
    );
    expect(
      screen.getByText("No encontramos platos con esos filtros"),
    ).toBeInTheDocument();
    await usuario.click(screen.getByRole("button", { name: "Limpiar filtros" }));
    expect(await screen.findByText("1–10 de 12")).toBeInTheDocument();
  });

  it("muestra la foto del plato con la URL completa del servidor", async () => {
    montar();

    const foto = await screen.findByAltText("Causa crocante");
    expect(foto.getAttribute("src")).toContain("storage/platos/causa.jpg");
  });

  it("agota un plato vía PUT y refresca el resumen del servidor", async () => {
    montar();
    const usuario = userEvent.setup();
    await screen.findByText("12 platos en 4 categorías · 11 disponibles · 1 agotado");

    await usuario.click(
      screen.getByRole("switch", { name: "Disponibilidad de Cebiche clásico" }),
    );

    expect(
      await screen.findByText("12 platos en 4 categorías · 10 disponibles · 2 agotados"),
    ).toBeInTheDocument();
    expect(
      within(filaDe("Cebiche clásico")).getAllByText("Agotado").length,
    ).toBeGreaterThan(0);
  });

  it("duplica un plato vía POST y muestra la copia del servidor", async () => {
    montar();
    const usuario = userEvent.setup();
    await screen.findByText("12 platos en 4 categorías · 11 disponibles · 1 agotado");

    const fila = filaDe("Cebiche clásico");
    await usuario.click(within(fila).getByLabelText("Más acciones de Cebiche clásico"));
    await usuario.click(within(fila).getByRole("button", { name: "Duplicar" }));

    expect(
      (await screen.findAllByText("Cebiche clásico (copia)")).length,
    ).toBeGreaterThan(0);
    expect(
      screen.getByText("13 platos en 4 categorías · 12 disponibles · 1 agotado"),
    ).toBeInTheDocument();
  });

  it("muestra el estado vacío cuando el servidor no tiene carta", async () => {
    sembrarCartaPanel([]);
    montar();

    expect(await screen.findByText("Todavía no hay platos en la carta")).toBeInTheDocument();
    expect(
      screen.getAllByRole("link", { name: "Nuevo plato" }).length,
    ).toBeGreaterThan(0);
  });

  it("muestra el error del servidor con reintentar y se recupera", async () => {
    server.use(http.get(`${base}/panel/carta`, () => HttpResponse.error()));
    montar();

    expect(await screen.findByText("No pudimos cargar la carta")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Reintentar" })).toBeInTheDocument();

    server.use(...handlersPanel);
    const usuario = userEvent.setup();
    await usuario.click(screen.getByRole("button", { name: "Reintentar" }));

    expect(
      await screen.findByText("12 platos en 4 categorías · 11 disponibles · 1 agotado"),
    ).toBeInTheDocument();
  });

  it("vuelve al login cuando la sesión no tiene permiso (403)", async () => {
    server.use(
      http.get(`${base}/panel/carta`, () =>
        HttpResponse.json({ message: "No tienes permiso." }, { status: 403 }),
      ),
    );
    renderPanel(
      <Routes>
        <Route path="/panel/carta" element={<Carta />} />
        <Route path="/login" element={<p>Pantalla de login</p>} />
      </Routes>,
      { route: "/panel/carta" },
    );

    expect(await screen.findByText("Pantalla de login")).toBeInTheDocument();
  });
});
