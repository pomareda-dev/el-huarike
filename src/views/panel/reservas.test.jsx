import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, screen, waitFor, within } from "@testing-library/react";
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

/** Instante que el servidor reporta como cambio (forma de `panel/cambios`). */
const CAMBIO_DE_RESERVA = {
  tipo: "reserva",
  id: 2,
  folio: "HRK-2482",
  numero: null,
  actualizado_en: "2026-01-01T10:00:00.000-05:00",
};

/**
 * Avanza el reloj del polling sin tocar `setTimeout`: los `waitFor` de la
 * suite siguen usando temporizadores reales.
 */
const avanzarRefresco = async (ms = 30000) => {
  await act(async () => {
    vi.advanceTimersByTime(ms);
    // Deja que las peticiones del tick resuelvan dentro del act.
    for (let vuelta = 0; vuelta < 5; vuelta += 1) await Promise.resolve();
  });
};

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

describe("Refresco automático de la lista (polling de cambios)", () => {
  beforeEach(() => {
    // Solo los temporizadores del intervalo: `waitFor` sigue con reloj real.
    vi.useFakeTimers({ toFake: ["setInterval", "clearInterval"] });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  /** Handler de `panel/cambios` que registra cada consulta del polling. */
  const servirCambios = (cuerpo) => {
    const consultas = [];
    server.use(
      http.get(`${base}/panel/cambios`, ({ request }) => {
        consultas.push(new URL(request.url).searchParams.get("desde"));
        return HttpResponse.json(cuerpo(consultas.length));
      }),
    );
    return consultas;
  };

  it("recarga la lista cuando el servidor reporta cambios", async () => {
    const consultas = servirCambios(() => ({
      desde: CAMBIO_DE_RESERVA.actualizado_en,
      cambios: [CAMBIO_DE_RESERVA],
    }));
    montar();
    await screen.findByText("Lucía Ramírez");

    // El servidor cambia entre el primer render y el tick del polling.
    sembrarReservasPanel([
      reservaApi("HRK-2601", { nombre: "Reserva nueva del polling", hora: "19:00" }),
    ]);
    await avanzarRefresco();

    expect(
      await screen.findByText("Reserva nueva del polling"),
    ).toBeInTheDocument();
    expect(screen.queryByText("Lucía Ramírez")).not.toBeInTheDocument();
    expect(consultas).toHaveLength(1);
    // El polling manda un instante ISO como `desde`.
    expect(consultas[0]).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
  });

  it("no recarga la lista cuando no hay cambios", async () => {
    const consultas = servirCambios(() => ({
      desde: CAMBIO_DE_RESERVA.actualizado_en,
      cambios: [],
    }));
    montar();
    await screen.findByText("Lucía Ramírez");

    sembrarReservasPanel([
      reservaApi("HRK-2602", { nombre: "No debería aparecer", hora: "19:00" }),
    ]);
    await avanzarRefresco();

    await waitFor(() => expect(consultas).toHaveLength(1));
    expect(screen.getByText("Lucía Ramírez")).toBeInTheDocument();
    expect(screen.queryByText("No debería aparecer")).not.toBeInTheDocument();
  });

  it("un error de red en el polling no rompe la vista y el siguiente tick reintenta", async () => {
    // El primer tick falla; el siguiente ya responde bien.
    server.use(
      http.get(`${base}/panel/cambios`, () => HttpResponse.error()),
    );
    montar();
    await screen.findByText("Lucía Ramírez");

    await avanzarRefresco();

    expect(screen.getByText("Lucía Ramírez")).toBeInTheDocument();
    expect(
      screen.queryByText("No pudimos cargar las reservas"),
    ).not.toBeInTheDocument();

    // El siguiente tick vuelve a consultar: el refresco sigue vivo.
    sembrarReservasPanel([
      reservaApi("HRK-2603", { nombre: "Reserva del segundo tick", hora: "20:00" }),
    ]);
    server.use(
      http.get(`${base}/panel/cambios`, () =>
        HttpResponse.json({
          desde: CAMBIO_DE_RESERVA.actualizado_en,
          cambios: [CAMBIO_DE_RESERVA],
        }),
      ),
    );
    await avanzarRefresco();

    expect(await screen.findByText("Reserva del segundo tick")).toBeInTheDocument();
  });

  it("deja de consultar cuando la vista se desmonta", async () => {
    const consultas = servirCambios(() => ({
      desde: CAMBIO_DE_RESERVA.actualizado_en,
      cambios: [],
    }));
    const errorConsola = vi.spyOn(console, "error");
    const { unmount } = montar();
    await screen.findByText("Lucía Ramírez");

    unmount();
    await avanzarRefresco();

    expect(consultas).toHaveLength(0);
    expect(
      errorConsola.mock.calls.some(([mensaje]) =>
        String(mensaje).includes("not wrapped in act"),
      ),
    ).toBe(false);
  });

  it("pausa el polling mientras la pestaña está oculta", async () => {
    const consultas = servirCambios(() => ({
      desde: CAMBIO_DE_RESERVA.actualizado_en,
      cambios: [],
    }));
    montar();
    await screen.findByText("Lucía Ramírez");

    await avanzarRefresco();
    await waitFor(() => expect(consultas).toHaveLength(1));

    const oculto = vi.spyOn(document, "hidden", "get").mockReturnValue(true);
    await act(async () => {
      document.dispatchEvent(new Event("visibilitychange"));
    });
    await avanzarRefresco();
    expect(consultas).toHaveLength(1);

    oculto.mockReturnValue(false);
    await act(async () => {
      document.dispatchEvent(new Event("visibilitychange"));
    });
    await avanzarRefresco();
    expect(consultas).toHaveLength(2);
  });
});
