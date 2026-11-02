import { describe, expect, it } from "vitest";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Route, Routes, useLocation } from "react-router-dom";

import { hoyISO } from "@/lib/horario";
import { tituloMes } from "@/lib/panel";
import { fechaLarga } from "@/lib/reservas";
import { renderPanel, reservasPanel } from "@/test/renderPanel";
import { Calendario } from "./Calendario";

const hoy = hoyISO();
const reservaDeHoy = {
  folio: "HRK-9001",
  correo: "lucia.ramirez@correo.pe",
  nombre: "Lucía Ramírez",
  telefono: "+51 987 654 321",
  fecha: hoy,
  hora: "20:00",
  personas: 4,
  mesaId: "mesa-4",
  mesaNumero: 4,
  zona: "Salón",
  estado: "confirmada",
};

const Probe = () => {
  const ubicacion = useLocation();
  return <p>{`destino ${JSON.stringify(ubicacion.state ?? {})}`}</p>;
};

const App = () => (
  <Routes>
    <Route path="/panel/calendario" element={<Calendario />} />
    <Route path="/panel/reservas/nueva" element={<Probe />} />
    <Route path="/panel/reservas" element={<Probe />} />
  </Routes>
);

const montar = () =>
  renderPanel(<App />, {
    route: "/panel/calendario",
    reservas: reservasPanel([reservaDeHoy]),
  });

const dias = () =>
  screen.getAllByRole("button", { name: /ocupación/ });

describe("Calendario del panel", () => {
  it("pinta las 42 celdas del mes y el día seleccionado con sus reservas", () => {
    montar();

    expect(dias()).toHaveLength(42);
    const aside = screen.getByRole("complementary", { name: "Día seleccionado" });
    expect(within(aside).getByText(fechaLarga(hoy))).toBeInTheDocument();
    expect(within(aside).getByText(/1 reserva · 4 personas/)).toBeInTheDocument();
    expect(within(aside).getByText("Almuerzo")).toBeInTheDocument();
    expect(within(aside).getByText("Cena")).toBeInTheDocument();
    expect(within(aside).getAllByText("20:00").length).toBeGreaterThan(0);
  });

  it("cambia de mes con las flechas y deshabilita los días pasados", async () => {
    montar();
    expect(dias().some((dia) => dia.disabled)).toBe(true);

    const siguiente = new Date(
      Number(hoy.slice(0, 4)),
      Number(hoy.slice(5, 7)),
      1,
    );
    await userEvent
      .setup()
      .click(screen.getByRole("button", { name: "Mes siguiente" }));

    await waitFor(() => {
      expect(
        screen.getAllByText(tituloMes(siguiente.getFullYear(), siguiente.getMonth()))
          .length,
      ).toBeGreaterThan(0);
    });
  });

  it("selecciona otro día y actualiza el panel lateral", async () => {
    montar();
    const usuario = userEvent.setup();
    await usuario.click(screen.getByRole("button", { name: "Mes siguiente" }));
    await waitFor(() => expect(dias()).toHaveLength(42));

    const habilitado = dias().find((dia) => !dia.disabled);
    expect(habilitado).toBeTruthy();
    await usuario.click(habilitado);

    const aside = screen.getByRole("complementary", { name: "Día seleccionado" });
    expect(within(aside).getByText("0 reservas · 0 personas")).toBeInTheDocument();
  });

  it("lleva fecha y hora al formulario de nueva reserva", async () => {
    montar();
    const usuario = userEvent.setup();
    const cta = screen.getByRole("button", { name: /Reservar en \d{2}:\d{2}/ });
    const hora = cta.textContent.replace("Reservar en ", "");

    await usuario.click(cta);

    expect(screen.getByText(`destino {"fecha":"${hoy}","hora":"${hora}"}`)).toBeInTheDocument();
  });

  it("cambia a la vista de semana con siete días", async () => {
    montar();
    await userEvent.setup().click(screen.getByRole("button", { name: "Semana" }));

    const semana = screen.getAllByRole("button", { name: /% de ocupación/ });
    expect(semana).toHaveLength(7);
    expect(screen.getAllByText(/reservas/).length).toBeGreaterThan(0);
  });

  it("vuelve a hoy desde otro mes", async () => {
    montar();
    const usuario = userEvent.setup();
    await usuario.click(screen.getByRole("button", { name: "Mes siguiente" }));
    await usuario.click(screen.getByRole("button", { name: "Hoy" }));

    await waitFor(() => {
      const aside = screen.getByRole("complementary", { name: "Día seleccionado" });
      expect(within(aside).getByText(fechaLarga(hoy))).toBeInTheDocument();
    });
  });
});
