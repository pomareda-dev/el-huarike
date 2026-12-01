import { beforeEach, describe, expect, it, vi } from "vitest";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Route, Routes } from "react-router-dom";
import { http, HttpResponse } from "msw";

import { hoyISO, sumarDias } from "@/lib/horario";
import { urlApi } from "@/services/api";
import { server } from "@/test/msw/server";
import {
  handlersPanel,
  reiniciarFixturasPanel,
  reservaApi,
  sembrarReservasPanel,
} from "@/test/handlers-panel";
import { conTokenPanel, renderPanel } from "@/test/renderPanel";
import { Reservas } from "./Reservas";

const base = urlApi();
const hoy = hoyISO();
const manana = sumarDias(new Date(`${hoy}T00:00:00`), 1);

beforeEach(() => {
  reiniciarFixturasPanel();
  conTokenPanel();
  server.use(...handlersPanel);
});

const montar = (opciones = {}) =>
  renderPanel(<Reservas />, {
    route: "/panel/reservas",
    ...opciones,
  });

const filas = () =>
  within(screen.getByRole("table")).getAllByRole("row").slice(1);

describe("Lista de reservas del panel", () => {
  it("muestra la primera página, el total y el resumen del servidor", async () => {
    montar();

    expect(await screen.findByText("Lucía Ramírez")).toBeInTheDocument();
    expect(screen.getByText("8 reservas")).toBeInTheDocument();
    expect(filas()).toHaveLength(6);
    expect(screen.getByText("Página 1 de 2")).toBeInTheDocument();
    expect(screen.getByText("8 reservas · 22 personas")).toBeInTheDocument();
  });

  it("pagina pidiendo la página 2 al servidor", async () => {
    montar();
    const usuario = userEvent.setup();
    await screen.findByText("Lucía Ramírez");
    expect(
      screen.getByRole("button", { name: "Anterior" }),
    ).toBeDisabled();

    await usuario.click(screen.getByRole("button", { name: "Siguiente" }));

    expect(await screen.findByText("Ana Torres")).toBeInTheDocument();
    expect(filas()).toHaveLength(2);
    expect(screen.getByText("Página 2 de 2")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Siguiente" }),
    ).toBeDisabled();
  });

  it("filtra por estado, turno y texto pidiéndoselo al servidor", async () => {
    montar();
    const usuario = userEvent.setup();
    await screen.findByText("Lucía Ramírez");

    await usuario.click(screen.getByRole("button", { name: "Cancelada" }));
    expect(await screen.findByText("Carlos Ayala")).toBeInTheDocument();
    expect(filas()).toHaveLength(1);
    expect(screen.getByText("1 reserva · 2 personas")).toBeInTheDocument();

    await usuario.click(screen.getByRole("button", { name: "Todas" }));
    await usuario.selectOptions(screen.getByLabelText("Turno"), "almuerzo");
    expect(await screen.findByText("Jorge Mendoza")).toBeInTheDocument();
    expect(filas()).toHaveLength(2);
    expect(screen.queryByText("Rosa Ttito")).not.toBeInTheDocument();

    await usuario.selectOptions(screen.getByLabelText("Turno"), "todos");
    await usuario.type(screen.getByLabelText("Buscar reserva"), "jorge");
    await waitFor(
      () => {
        expect(filas()).toHaveLength(1);
        expect(screen.getByText("Jorge Mendoza")).toBeInTheDocument();
      },
      { timeout: 3000 },
    );
  });

  it("muestra el estado vacío y lo limpia", async () => {
    montar();
    const usuario = userEvent.setup();
    await screen.findByText("Lucía Ramírez");

    await usuario.type(screen.getByLabelText("Buscar reserva"), "zzz");
    expect(await screen.findByText("Sin reservas para este filtro", {}, { timeout: 3000 })).toBeInTheDocument();
    expect(screen.queryByRole("table")).not.toBeInTheDocument();

    await usuario.click(screen.getByRole("button", { name: "Limpiar filtros" }));

    expect(await screen.findByText("Lucía Ramírez")).toBeInTheDocument();
    expect(filas()).toHaveLength(6);
  });

  it("muestra el estado de error con reintentar y se recupera", async () => {
    server.use(
      http.get(`${base}/panel/reservas`, () => HttpResponse.error()),
    );
    montar();

    expect(
      await screen.findByText("No pudimos cargar las reservas"),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Reintentar" }),
    ).toBeInTheDocument();

    // El último handler registrado gana: reintentar ya responde bien.
    server.use(...handlersPanel);
    const usuario = userEvent.setup();
    await usuario.click(screen.getByRole("button", { name: "Reintentar" }));

    expect(await screen.findByText("Lucía Ramírez")).toBeInTheDocument();
  });

  it("vuelve al login cuando la sesión no tiene permiso (403)", async () => {
    server.use(
      http.get(`${base}/panel/reservas`, () =>
        HttpResponse.json({ message: "No tienes permiso." }, { status: 403 }),
      ),
    );
    renderPanel(
      <Routes>
        <Route path="/panel/reservas" element={<Reservas />} />
        <Route path="/login" element={<p>Pantalla de login</p>} />
      </Routes>,
      { route: "/panel/reservas" },
    );

    expect(await screen.findByText("Pantalla de login")).toBeInTheDocument();
  });

  it("descarga el CSV con el token de la sesión", async () => {
    const crearObjetoUrl = vi.fn(() => "blob:mock");
    const revocarObjetoUrl = vi.fn();
    window.URL.createObjectURL = crearObjetoUrl;
    window.URL.revokeObjectURL = revocarObjetoUrl;

    montar();
    const usuario = userEvent.setup();
    await screen.findByText("Lucía Ramírez");

    await usuario.click(screen.getByRole("button", { name: "Exportar CSV" }));

    expect(await screen.findByText("CSV descargado")).toBeInTheDocument();
    expect(crearObjetoUrl).toHaveBeenCalledTimes(1);
    expect(revocarObjetoUrl).toHaveBeenCalledTimes(1);
  });

  it("enlaza Ver y Editar con el folio de cada reserva", async () => {
    montar();
    await screen.findByText("Lucía Ramírez");

    expect(screen.getAllByRole("link", { name: "Ver" })[0]).toHaveAttribute(
      "href",
      "/panel/reservas/HRK-2481",
    );
    expect(screen.getAllByRole("link", { name: "Editar" })[0]).toHaveAttribute(
      "href",
      "/panel/reservas/HRK-2481/editar",
    );
  });

  it("arranca con la fecha que envía el calendario", async () => {
    sembrarReservasPanel([
      reservaApi("HRK-2499", {
        nombre: "Reserva de mañana",
        fecha: manana,
        hora: "19:00",
      }),
    ]);
    renderPanel(<Reservas />, {
      route: "/panel/reservas",
      entrada: { pathname: "/panel/reservas", state: { fecha: manana } },
    });

    expect(await screen.findByText("Reserva de mañana")).toBeInTheDocument();
    expect(screen.queryByText("Lucía Ramírez")).not.toBeInTheDocument();
  });

  it("cambia el día desde el filtro y pide esa fecha al servidor", async () => {
    sembrarReservasPanel([
      reservaApi("HRK-2481", { nombre: "Lucía Ramírez" }),
      reservaApi("HRK-2501", {
        nombre: "Reserva de mañana",
        fecha: manana,
        hora: "19:00",
      }),
    ]);
    montar();
    const usuario = userEvent.setup();
    await screen.findByText("Lucía Ramírez");

    const dia = screen.getByLabelText(/Día/);
    await usuario.clear(dia);
    await usuario.type(dia, manana);

    expect(
      await screen.findByText("Reserva de mañana", {}, { timeout: 3000 }),
    ).toBeInTheDocument();
    expect(screen.queryByText("Lucía Ramírez")).not.toBeInTheDocument();
    expect(screen.getByText("1 reserva")).toBeInTheDocument();
  });
});
