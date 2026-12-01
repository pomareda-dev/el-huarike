import { beforeEach, describe, expect, it } from "vitest";
import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Route, Routes } from "react-router-dom";
import { http, HttpResponse } from "msw";

import { urlApi } from "@/services/api";
import { server } from "@/test/msw/server";
import {
  handlersPanel,
  reiniciarFixturasPanel,
  sembrarMesasPanel,
} from "@/test/handlers-panel";
import { cuentaAdmin, conTokenPanel, renderPanel } from "@/test/renderPanel";
import { Mesas } from "./Mesas";

const base = urlApi();

beforeEach(() => {
  reiniciarFixturasPanel();
  conTokenPanel();
  server.use(...handlersPanel);
});

const montar = () =>
  renderPanel(<Mesas />, {
    route: "/panel/mesas",
    cuenta: cuentaAdmin(),
  });

const tarjeta = (numero) =>
  screen.getByRole("heading", { name: `Mesa ${numero}` }).closest("article");

describe("Mesas del panel contra /panel/mesas", () => {
  it("muestra las mesas con el resumen del servidor y filtra por zona", async () => {
    montar();

    expect(await screen.findByRole("heading", { name: "Mesa 1" })).toBeInTheDocument();
    expect(screen.getAllByRole("heading", { level: 2 })).toHaveLength(12);
    expect(screen.getByText("12 mesas · 38 asientos · 0 inactivas")).toBeInTheDocument();

    const usuario = userEvent.setup();
    await usuario.click(screen.getByRole("button", { name: "Terraza" }));
    expect(screen.getByText("5 de 12 mesas")).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Mesa 1" })).not.toBeInTheDocument();
  });

  it("muestra el estado vacío cuando el servidor no tiene mesas", async () => {
    sembrarMesasPanel([]);
    montar();

    expect(await screen.findByText("Todavía no hay mesas")).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: "Agregar mesa" }).length).toBe(
      2,
    );
  });

  it("muestra el error del servidor con reintentar y se recupera", async () => {
    server.use(http.get(`${base}/panel/mesas`, () => HttpResponse.error()));
    montar();

    expect(await screen.findByText("No pudimos cargar las mesas")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Reintentar" })).toBeInTheDocument();

    // El último handler registrado gana: reintentar ya responde bien.
    server.use(...handlersPanel);
    const usuario = userEvent.setup();
    await usuario.click(screen.getByRole("button", { name: "Reintentar" }));

    expect(await screen.findByRole("heading", { name: "Mesa 1" })).toBeInTheDocument();
  });

  it("vuelve al login cuando la sesión no tiene permiso (403)", async () => {
    server.use(
      http.get(`${base}/panel/mesas`, () =>
        HttpResponse.json({ message: "No tienes permiso." }, { status: 403 }),
      ),
    );
    renderPanel(
      <Routes>
        <Route path="/panel/mesas" element={<Mesas />} />
        <Route path="/login" element={<p>Pantalla de login</p>} />
      </Routes>,
      { route: "/panel/mesas" },
    );

    expect(await screen.findByText("Pantalla de login")).toBeInTheDocument();
  });

  it("desactiva una mesa vía PATCH y refresca el resumen del servidor", async () => {
    montar();
    await screen.findByText("12 mesas · 38 asientos · 0 inactivas");

    const usuario = userEvent.setup();

    await usuario.click(
      screen.getByRole("switch", { name: "Recibe reservas de la mesa 2" }),
    );

    expect(await within(tarjeta(2)).findByText("Inactiva")).toBeInTheDocument();
    expect(
      await screen.findByText("12 mesas · 34 asientos · 1 inactiva"),
    ).toBeInTheDocument();
  });

  it("agrega una mesa con el número que asigna el servidor", async () => {
    montar();
    await screen.findByText("12 mesas · 38 asientos · 0 inactivas");

    const usuario = userEvent.setup();

    await usuario.click(screen.getByRole("button", { name: "Agregar mesa" }));
    const dialogo = within(screen.getByRole("dialog"));
    await usuario.selectOptions(dialogo.getByLabelText("Zona"), "Terraza");
    await usuario.clear(dialogo.getByLabelText("Capacidad"));
    await usuario.type(dialogo.getByLabelText("Capacidad"), "4");
    await usuario.click(
      within(screen.getByRole("dialog")).getByRole("button", { name: "Agregar mesa" }),
    );

    expect(await screen.findByRole("heading", { name: "Mesa 13" })).toBeInTheDocument();
    expect(
      screen.getByText("13 mesas · 42 asientos · 0 inactivas"),
    ).toBeInTheDocument();
  });

  it("pinta el 422 del servidor al crear una mesa con capacidad inválida", async () => {
    montar();
    await screen.findByText("12 mesas · 38 asientos · 0 inactivas");

    const usuario = userEvent.setup();

    await usuario.click(screen.getByRole("button", { name: "Agregar mesa" }));
    const dialogo = within(screen.getByRole("dialog"));
    await usuario.clear(dialogo.getByLabelText("Capacidad"));
    await usuario.type(dialogo.getByLabelText("Capacidad"), "99");
    await usuario.click(dialogo.getByRole("button", { name: "Agregar mesa" }));

    expect(
      await within(screen.getByRole("dialog")).findByText(
        "La capacidad debe ser un número entre 1 y 8.",
      ),
    ).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Mesa 13" })).not.toBeInTheDocument();
  });

  it("edita la capacidad de una mesa y refresca la tarjeta", async () => {
    montar();
    await screen.findByText("12 mesas · 38 asientos · 0 inactivas");

    const usuario = userEvent.setup();

    await usuario.click(within(tarjeta(1)).getByRole("button", { name: "Editar" }));
    const dialogo = within(screen.getByRole("dialog"));
    await usuario.clear(dialogo.getByLabelText("Capacidad"));
    await usuario.type(dialogo.getByLabelText("Capacidad"), "5");
    await usuario.click(dialogo.getByRole("button", { name: "Guardar cambios" }));

    expect(await within(tarjeta(1)).findByText("Salón · 5 asientos")).toBeInTheDocument();
    expect(
      await screen.findByText("12 mesas · 41 asientos · 0 inactivas"),
    ).toBeInTheDocument();
  });

  it("borra una mesa sin reservas activas", async () => {
    montar();
    await screen.findByText("12 mesas · 38 asientos · 0 inactivas");

    const usuario = userEvent.setup();

    await usuario.click(within(tarjeta(12)).getByRole("button", { name: "Borrar" }));
    expect(
      await screen.findByText("¿Borrar la mesa 12?"),
    ).toBeInTheDocument();
    await usuario.click(screen.getByRole("button", { name: "Borrar mesa" }));

    expect(
      screen.queryByRole("heading", { name: "Mesa 12" }),
    ).not.toBeInTheDocument();
    expect(
      await screen.findByText("11 mesas · 36 asientos · 0 inactivas"),
    ).toBeInTheDocument();
  });

  it("muestra el 409 del servidor al borrar una mesa con reservas", async () => {
    montar();
    await screen.findByText("12 mesas · 38 asientos · 0 inactivas");

    const usuario = userEvent.setup();

    await usuario.click(within(tarjeta(4)).getByRole("button", { name: "Borrar" }));
    await usuario.click(screen.getByRole("button", { name: "Borrar mesa" }));

    expect(
      await screen.findByText(
        "La mesa 4 tiene reservas activas. Desactívala para que no reciba nuevas.",
      ),
    ).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Mesa 4" })).toBeInTheDocument();
    expect(
      screen.getByText("12 mesas · 38 asientos · 0 inactivas"),
    ).toBeInTheDocument();
  });
});

describe("Indicador de ocupación por mesa (campo `ocupacion` del servidor)", () => {
  it("muestra «Ocupada ahora · libre HH:MM» en las mesas con reserva en curso", async () => {
    montar();
    await screen.findByRole("heading", { name: "Mesa 1" });

    // Con el «ahora» fijo del mock (13:15): la reserva de las 12:30 (mesa 4)
    // libera a las 14:00 y la de las 13:00 (mesa 2) a las 14:30.
    expect(
      await within(tarjeta(4)).findByText("Ocupada ahora · libre 14:00"),
    ).toBeInTheDocument();
    expect(
      within(tarjeta(2)).getByText("Ocupada ahora · libre 14:30"),
    ).toBeInTheDocument();
  });

  it("muestra «Próxima reserva HH:MM» en la mesa libre con reserva después", async () => {
    montar();
    await screen.findByRole("heading", { name: "Mesa 1" });

    expect(
      within(tarjeta(3)).getByText("Próxima reserva 19:00"),
    ).toBeInTheDocument();
  });

  it("no muestra indicador en mesas sin reservas que cuenten", async () => {
    montar();
    await screen.findByRole("heading", { name: "Mesa 1" });

    // Mesa 1: sin reservas. Mesa 5: su única reserva está cancelada (no cuenta).
    for (const numero of [1, 5]) {
      expect(
        within(tarjeta(numero)).queryByText(/Ocupada ahora|Próxima reserva/),
      ).not.toBeInTheDocument();
    }
  });

  it("no aparece el indicador antes de que lleguen los datos (carga)", async () => {
    montar();

    // Durante el skeleton todavía no hay datos ni indicador.
    expect(
      screen.queryByText(/Ocupada ahora|Próxima reserva/),
    ).not.toBeInTheDocument();

    await screen.findByRole("heading", { name: "Mesa 1" });
    expect(
      within(tarjeta(4)).getByText("Ocupada ahora · libre 14:00"),
    ).toBeInTheDocument();
  });

  it("no aparece el indicador si la carga falla", async () => {
    server.use(http.get(`${base}/panel/mesas`, () => HttpResponse.error()));
    montar();

    expect(await screen.findByText("No pudimos cargar las mesas")).toBeInTheDocument();
    expect(
      screen.queryByText(/Ocupada ahora|Próxima reserva/),
    ).not.toBeInTheDocument();
  });
});
