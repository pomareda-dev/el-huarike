import { beforeEach, describe, expect, it } from "vitest";
import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Route, Routes } from "react-router-dom";
import { http, HttpResponse } from "msw";

import { COPY_REPORTES, COPY_RESERVAS } from "@/content/panel";
import { hoyISO, sumarDias } from "@/lib/horario";
import { urlApi } from "@/services/api";
import { handlersPanel, reiniciarFixturasPanel } from "@/test/handlers-panel";
import { server } from "@/test/msw/server";
import { cuentaAdmin, conTokenPanel, renderPanel } from "@/test/renderPanel";
import { Reportes } from "./Reportes";

const base = urlApi();
const hoy = hoyISO();
const ayer = sumarDias(new Date(`${hoy}T00:00:00`), -1);

// Fixturas del API: hoy tiene 7 reservas vigentes (8 con una cancelada),
// 20 comensales, 12 mesas activas y ninguna reserva de ayer.
beforeEach(() => {
  reiniciarFixturasPanel();
  conTokenPanel();
  server.use(...handlersPanel);
});

const App = () => (
  <Routes>
    <Route path="/panel/reportes" element={<Reportes />} />
    <Route path="/login" element={<p>Pantalla de login</p>} />
  </Routes>
);

const montar = () =>
  renderPanel(<App />, { route: "/panel/reportes", cuenta: cuentaAdmin() });

const kpi = (nombre) =>
  screen.getByText(nombre, { selector: ".panel-kpi__label" }).closest("article");

/** Barras de la serie diaria: su nombre accesible es el del copy. */
const barrasSerie = () => screen.queryAllByRole("img", { name: / reservas?$/ });

const esperarKpis = () =>
  screen.findByText(COPY_REPORTES.kpis.reservas, {
    selector: ".panel-kpi__label",
  });

describe("Reportes del panel contra /panel/reportes", () => {
  it("pinta los KPI con las métricas del servidor", async () => {
    montar();
    await esperarKpis();

    expect(within(kpi(COPY_REPORTES.kpis.reservas)).getByText("7")).toBeInTheDocument();
    expect(
      within(kpi(COPY_REPORTES.kpis.reservas)).getByText(COPY_REPORTES.delta(7)),
    ).toBeInTheDocument();

    expect(
      within(kpi(COPY_REPORTES.kpis.comensales)).getByText("20"),
    ).toBeInTheDocument();

    // Ocupación calculada por el servidor (12 mesas activas, turnos del seeder).
    expect(
      within(kpi(COPY_REPORTES.kpis.ocupacion)).getByText("4 % · 6 %"),
    ).toBeInTheDocument();

    expect(
      within(kpi(COPY_REPORTES.kpis.noShow)).getByText("0 de 7"),
    ).toBeInTheDocument();
    expect(
      within(kpi(COPY_REPORTES.kpis.noShow)).getByText(
        COPY_REPORTES.noShowDetalle(0),
      ),
    ).toBeInTheDocument();
    expect(
      within(kpi(COPY_REPORTES.kpis.noShow)).queryByText("Revisar"),
    ).not.toBeInTheDocument();

    // La línea de capacidad del prototipo se reemplaza por las mesas activas.
    expect(
      screen.getByText(COPY_REPORTES.mesasActivas(12)),
    ).toBeInTheDocument();

    // El gráfico también sale del servidor: nada de simulación local.
    expect(
      screen.getByRole("img", { name: "Almuerzo: 4 % de ocupación" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("img", { name: "Cena: 6 % de ocupación" }),
    ).toBeInTheDocument();
  });

  it("repregunta al servidor al cambiar de fecha y muestra el vacío", async () => {
    montar();
    await esperarKpis();

    fireEvent.change(screen.getByLabelText(COPY_REPORTES.fecha), {
      target: { value: "2024-01-01" },
    });

    await waitFor(() => {
      expect(
        within(kpi(COPY_REPORTES.kpis.reservas)).getByText("0"),
      ).toBeInTheDocument();
    });
    expect(
      within(kpi(COPY_REPORTES.kpis.reservas)).getByText(COPY_REPORTES.delta(0)),
    ).toBeInTheDocument();
    expect(
      within(kpi(COPY_REPORTES.kpis.noShow)).getByText("0 de 0"),
    ).toBeInTheDocument();
    expect(screen.getByText("Sin reservas para esta fecha")).toBeInTheDocument();

    expect(
      await screen.findByText(COPY_REPORTES.vacioTitulo),
    ).toBeInTheDocument();
    expect(screen.getByText(COPY_REPORTES.vacioTexto)).toBeInTheDocument();
  });

  it("dibuja la serie diaria del rango y la recarga al cambiar de tramo", async () => {
    montar();

    expect(
      await screen.findByRole("img", {
        name: COPY_REPORTES.serieReservas(hoy, 7),
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("img", { name: COPY_REPORTES.serieReservas(ayer, 0) }),
    ).toBeInTheDocument();
    expect(barrasSerie()).toHaveLength(7);

    await userEvent.setup().click(screen.getByRole("button", { name: "30 días" }));

    await waitFor(() => expect(barrasSerie()).toHaveLength(30));
  });

  it("pinta el 422 del rango y se recupera al reintentar", async () => {
    server.use(
      http.get(`${base}/panel/reportes/rango`, () =>
        HttpResponse.json(
          {
            message: "Los datos enviados no son válidos.",
            errors: { hasta: ["El rango no puede pasar de 366 días."] },
          },
          { status: 422 },
        ),
      ),
    );
    montar();

    // El mensaje del servidor se pinta tal cual, sin traducción de la vista.
    expect(
      await screen.findByText("El rango no puede pasar de 366 días."),
    ).toBeInTheDocument();

    server.use(...handlersPanel);
    await userEvent.setup().click(
      screen.getByRole("button", { name: COPY_REPORTES.reintentar }),
    );

    expect(
      await screen.findByRole("img", {
        name: COPY_REPORTES.serieReservas(hoy, 7),
      }),
    ).toBeInTheDocument();
  });

  it("lista las reservas del día desde el servidor y confirma con el API", async () => {
    montar();

    const fila = (await screen.findByText("Jorge Mendoza")).closest(
      ".panel-reportes__fila",
    );
    expect(within(fila).getByText("Por confirmar")).toBeInTheDocument();

    await userEvent.setup().click(
      within(fila).getByRole("button", { name: COPY_REPORTES.confirmar }),
    );

    expect(await screen.findByText("Reserva confirmada")).toBeInTheDocument();
    await waitFor(() => {
      const actualizada = screen
        .getByText("Jorge Mendoza")
        .closest(".panel-reportes__fila");
      expect(within(actualizada).getByText("Confirmada")).toBeInTheDocument();
      expect(
        within(actualizada).queryByRole("button", {
          name: COPY_REPORTES.confirmar,
        }),
      ).not.toBeInTheDocument();
    });
  });

  it("pagina la lista del día con la meta del servidor", async () => {
    montar();

    expect(await screen.findByText("Lucía Ramírez")).toBeInTheDocument();
    // 8 reservas hoy con 6 por página: la segunda hoja la resuelve el API.
    expect(screen.getByText(COPY_RESERVAS.pagina(1, 2))).toBeInTheDocument();
    expect(screen.queryByText("Rocío Vega")).not.toBeInTheDocument();

    await userEvent
      .setup()
      .click(screen.getByRole("button", { name: COPY_RESERVAS.siguiente }));

    expect(await screen.findByText("Rocío Vega")).toBeInTheDocument();
    expect(screen.getByText(COPY_RESERVAS.pagina(2, 2))).toBeInTheDocument();
  });

  it("muestra el error de red con reintentar y se recupera", async () => {
    server.use(http.get(`${base}/panel/reportes`, () => HttpResponse.error()));
    montar();

    expect(
      await screen.findByText(COPY_REPORTES.errorTitulo),
    ).toBeInTheDocument();
    expect(
      screen.queryByText(COPY_REPORTES.kpis.reservas, {
        selector: ".panel-kpi__label",
      }),
    ).not.toBeInTheDocument();

    server.use(...handlersPanel);
    await userEvent.setup().click(
      screen.getByRole("button", { name: COPY_REPORTES.reintentar }),
    );

    await esperarKpis();
    expect(within(kpi(COPY_REPORTES.kpis.reservas)).getByText("7")).toBeInTheDocument();
  });

  it("vuelve al login cuando la sesión no tiene permiso (403)", async () => {
    server.use(
      http.get(`${base}/panel/reportes`, () =>
        HttpResponse.json({ message: "No tienes permiso." }, { status: 403 }),
      ),
    );
    montar();

    expect(await screen.findByText("Pantalla de login")).toBeInTheDocument();
  });
});
