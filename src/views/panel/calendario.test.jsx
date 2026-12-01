import { beforeEach, describe, expect, it } from "vitest";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Route, Routes, useLocation } from "react-router-dom";
import { http, HttpResponse } from "msw";

import { COPY_CALENDARIO } from "@/content/panel";
import { hoyISO, sumarDias } from "@/lib/horario";
import { tituloMes } from "@/lib/panel";
import { fechaLarga } from "@/lib/reservas";
import { urlApi } from "@/services/api";
import { server } from "@/test/msw/server";
import {
  MESAS_PANEL,
  handlersPanel,
  reiniciarFixturasPanel,
  reservaApi,
  sembrarMesasPanel,
  sembrarReservasPanel,
} from "@/test/handlers-panel";
import { cuentaAdmin, conTokenPanel, renderPanel } from "@/test/renderPanel";
import { Calendario } from "./Calendario";

const hoy = hoyISO();
const base = urlApi();

const Probe = () => {
  const ubicacion = useLocation();
  return <p>{`destino ${JSON.stringify(ubicacion.state ?? {})}`}</p>;
};

const App = () => (
  <Routes>
    <Route path="/panel/calendario" element={<Calendario />} />
    <Route path="/panel/reservas" element={<Probe />} />
    <Route path="/panel/reservas/nueva" element={<Probe />} />
    <Route path="/login" element={<p>Pantalla de login</p>} />
  </Routes>
);

const montar = () =>
  renderPanel(<App />, { route: "/panel/calendario", cuenta: cuentaAdmin() });

const diasMes = () =>
  screen.queryAllByRole("button", { name: /% de ocupación/ });
// La vista de semana usa el mismo aria-label; cambia solo la cantidad (7).
const diasSemana = diasMes;
const aside = () =>
  screen.getByRole("complementary", { name: "Día seleccionado" });
const franja = (hora) =>
  screen.getByText(hora, { selector: ".panel-franja__hora" }).closest(".panel-franja");

/** Registra las peticiones a `ruta` para probar las re-consultas al API. */
const espiarPeticiones = (ruta) => {
  const consultas = [];
  const escuchar = ({ request }) => {
    const url = new URL(request.url);
    if (url.pathname.endsWith(ruta)) consultas.push(url.searchParams);
  };
  server.events.on("request:start", escuchar);
  return consultas;
};

beforeEach(() => {
  reiniciarFixturasPanel();
  conTokenPanel();
  server.use(...handlersPanel);
});

describe("Calendario del panel contra el API", () => {
  it("pinta las 42 celdas del mes y el resumen del día con datos del servidor", async () => {
    montar();

    await waitFor(() => expect(diasMes()).toHaveLength(42));

    const deHoy = diasMes().find((dia) =>
      (dia.getAttribute("aria-label") ?? "").startsWith(fechaLarga(hoy)),
    );
    expect(deHoy).toBeTruthy();
    // `ocupadas_pico` / `mesas_activas` de la celda del servidor.
    expect(within(deHoy).getByText("1/12")).toBeInTheDocument();

    expect(within(aside()).getByText(fechaLarga(hoy))).toBeInTheDocument();
    // Ocho reservas de hoy, una cancelada: el servidor cuenta 7 y 20 personas.
    expect(await within(aside()).findByText("7 reservas · 20 personas")).toBeInTheDocument();
  });

  it("deshabilita los días y marca hoy según lo que responde el servidor", async () => {
    server.use(
      http.get(`${base}/panel/calendario`, ({ request }) => {
        const url = new URL(request.url);
        const anio = Number(url.searchParams.get("anio"));
        const mes = Number(url.searchParams.get("mes"));
        // La segunda celda es hoy: el panel del día debe leerla del servidor.
        const celdas = Array.from({ length: 42 }, (_, indice) => {
          const fecha = sumarDias(new Date(`${hoy}T00:00:00`), indice - 1);
          return {
            fecha,
            dia: Number(fecha.slice(8, 10)),
            del_mes: true,
            // Solo la primera celda la reporta pasada el servidor.
            pasado: indice === 0,
            es_hoy: indice === 1,
            reservas: indice,
            personas: indice * 2,
            ocupacion: {
              almuerzo: 0,
              cena: 0,
              promedio: 0,
              por_turno: { almuerzo: 0, cena: 0 },
            },
            ocupadas_pico: 0,
            mesas_activas: 12,
          };
        });
        return HttpResponse.json({ anio, mes, celdas });
      }),
    );

    montar();

    await waitFor(() => expect(diasMes()).toHaveLength(42));
    expect(diasMes()[0]).toBeDisabled();
    expect(diasMes()[1]).toBeEnabled();
    expect(within(diasMes()[1]).getByText("hoy")).toBeInTheDocument();
    // La celda de hoy trae `reservas: 1` y `personas: 2` del servidor.
    expect(await within(aside()).findByText("1 reserva · 2 personas")).toBeInTheDocument();
  });

  it("repregunta al API al navegar entre meses", async () => {
    const consultas = espiarPeticiones("/panel/calendario");
    montar();
    await waitFor(() => expect(consultas).toHaveLength(1));

    const usuario = userEvent.setup();
    await usuario.click(screen.getByRole("button", { name: "Mes siguiente" }));

    await waitFor(() => expect(consultas).toHaveLength(2));
    const [primera, segunda] = consultas;
    const anio = Number(primera.get("anio"));
    const mes = Number(primera.get("mes"));
    const siguiente = new Date(anio, mes, 1);

    expect(segunda.get("anio")).toBe(String(siguiente.getFullYear()));
    expect(segunda.get("mes")).toBe(String(siguiente.getMonth() + 1));
    expect(
      await screen.findByText(
        new RegExp(tituloMes(siguiente.getFullYear(), siguiente.getMonth())),
      ),
    ).toBeInTheDocument();
  });

  it("pide la semana de la fecha elegida y pinta sus siete celdas", async () => {
    const consultas = espiarPeticiones("/panel/calendario/semana");
    montar();
    await waitFor(() => expect(diasMes()).toHaveLength(42));

    const usuario = userEvent.setup();
    await usuario.click(screen.getByRole("button", { name: "Semana" }));

    await waitFor(() => expect(diasSemana()).toHaveLength(7));
    expect(consultas[0].get("fecha")).toBe(hoy);

    await usuario.click(screen.getByRole("button", { name: "Semana siguiente" }));
    await waitFor(() => expect(consultas).toHaveLength(2));
    expect(consultas[1].get("fecha")).toBe(
      sumarDias(new Date(`${hoy}T00:00:00`), 7),
    );
  });

  it("pinta las franjas del día desde /disponibilidad y reserva en la primera libre", async () => {
    const mesas = MESAS_PANEL.slice(0, 4).map((mesa) => ({ ...mesa, capacidad: 4 }));
    sembrarMesasPanel(mesas);
    sembrarReservasPanel(reservasQueOcupan(mesas));

    montar();

    await waitFor(() =>
      expect(within(aside()).getByText("Alta demanda")).toBeInTheDocument(),
    );
    // Estados calculados por el servidor: 4 mesas, 2 ocupadas a las 12:30.
    expect(within(franja("12:00")).getByText("Libre")).toBeInTheDocument();
    expect(within(franja("12:30")).getByText("Alta demanda")).toBeInTheDocument();
    expect(within(franja("13:00")).getByText("Ocupado")).toBeInTheDocument();

    const cta = within(aside()).getByRole("button", { name: "Reservar en 12:00" });
    expect(within(aside()).getByText(COPY_CALENDARIO.mesasLibres(4, "12:00"))).toBeInTheDocument();

    await userEvent.setup().click(cta);
    expect(
      screen.getByText(`destino {"fecha":"${hoy}","hora":"12:00"}`),
    ).toBeInTheDocument();
  });

  it("cambia el número de personas y repregunta la disponibilidad", async () => {
    const mesas = MESAS_PANEL.slice(0, 4).map((mesa) => ({ ...mesa, capacidad: 4 }));
    sembrarMesasPanel(mesas);
    const consultas = espiarPeticiones("/disponibilidad");

    montar();
    await waitFor(() => expect(consultas).toHaveLength(1));
    expect(consultas[0].get("fecha")).toBe(hoy);
    expect(consultas[0].get("personas")).toBe("2");

    await userEvent.setup().click(
      within(aside()).getByRole("button", { name: "6" }),
    );

    await waitFor(() => expect(consultas).toHaveLength(2));
    expect(consultas[1].get("personas")).toBe("6");
    // Ninguna mesa admite 6 personas: el servidor no da franjas libres.
    expect(
      await within(aside()).findByText("Sin mesas libres ese día"),
    ).toBeInTheDocument();
    expect(
      within(aside()).queryByRole("button", { name: /Reservar en \d{2}:\d{2}/ }),
    ).not.toBeInTheDocument();
  });

  it("muestra el error de red con reintentar y se recupera", async () => {
    server.use(http.get(`${base}/panel/calendario`, () => HttpResponse.error()));
    montar();

    expect(await screen.findByText(COPY_CALENDARIO.errorTitulo)).toBeInTheDocument();

    // El último handler registrado gana: reintentar ya responde bien.
    server.use(...handlersPanel);
    await userEvent.setup().click(
      screen.getByRole("button", { name: COPY_CALENDARIO.reintentar }),
    );

    await waitFor(() => expect(diasMes()).toHaveLength(42));
  });

  it("vuelve al login cuando la sesión no tiene permiso (403)", async () => {
    server.use(
      http.get(`${base}/panel/calendario`, () =>
        HttpResponse.json({ message: "No tienes permiso." }, { status: 403 }),
      ),
    );
    montar();

    expect(await screen.findByText("Pantalla de login")).toBeInTheDocument();
  });
});

/** Reservas que dejan 2 mesas libres a las 12:30 y ninguna a las 13:00. */
const reservasQueOcupan = (mesas) => [
  reservaApi("HRK-7001", { mesa: mesas[0], hora: "12:30" }),
  reservaApi("HRK-7002", { mesa: mesas[1], hora: "12:30" }),
  ...mesas.map((mesa, indice) =>
    reservaApi(`HRK-710${indice}`, { mesa, hora: "13:00" }),
  ),
];
