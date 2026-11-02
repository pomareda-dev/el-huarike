import { describe, expect, it } from "vitest";
import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Route, Routes, useLocation } from "react-router-dom";

import { hoyISO, sumarDias } from "@/lib/horario";
import { estadoReservasGuardado } from "@/test/renderCliente";
import { cuentaAdmin, renderPanel, reservasPanel } from "@/test/renderPanel";
import { Reportes } from "./Reportes";

const hoy = hoyISO();
const ayer = sumarDias(new Date(`${hoy}T00:00:00`), -1);

const reserva = (indice, cambios = {}) => ({
  folio: `HRK-${9001 + indice}`,
  correo: `persona${indice}@correo.pe`,
  nombre: `Persona ${indice}`,
  telefono: "+51 987 654 321",
  fecha: hoy,
  hora: "20:00",
  personas: 2,
  mesaId: "mesa-4",
  mesaNumero: 4,
  zona: "Salón",
  estado: "confirmada",
  ...cambios,
});

const reservas = () => [
  reserva(0, { nombre: "Lucía Ramírez", personas: 4 }),
  reserva(1, { nombre: "Jorge Mendoza", personas: 2, estado: "por-confirmar" }),
  reserva(2, { nombre: "Rosa Ttito", personas: 6, estado: "cancelada" }),
  reserva(3, { nombre: "Carlos Ayala", personas: 2, estado: "no-show" }),
  reserva(4, { nombre: "Ayer", fecha: ayer, personas: 4 }),
];

const Probe = () => {
  const ubicacion = useLocation();
  return <p>{`destino ${JSON.stringify(ubicacion.state ?? {})}`}</p>;
};

const App = () => (
  <Routes>
    <Route path="/panel/reportes" element={<Reportes />} />
    <Route path="/panel/reservas" element={<Probe />} />
    <Route path="/panel/reservas/:folio/editar" element={<Probe />} />
  </Routes>
);

const montar = () =>
  renderPanel(<App />, {
    route: "/panel/reportes",
    cuenta: cuentaAdmin(),
    reservas: reservasPanel(reservas()),
  });

const kpi = (nombre) =>
  screen.getByText(nombre, { selector: ".panel-kpi__label" }).closest("article");

describe("Reportes del panel", () => {
  it("muestra los cuatro KPI del día y el aviso de no-show", () => {
    montar();

    expect(within(kpi("Reservas de hoy")).getByText("4")).toBeInTheDocument();
    expect(within(kpi("Reservas de hoy")).getByText("+3 vs. ayer")).toBeInTheDocument();
    expect(within(kpi("Comensales esperados")).getByText("6")).toBeInTheDocument();
    expect(within(kpi("No-show y cancelaciones")).getByText("2 de 4")).toBeInTheDocument();
    expect(within(kpi("No-show y cancelaciones")).getByText("50 % del día")).toBeInTheDocument();
    expect(within(kpi("No-show y cancelaciones")).getByText("Revisar")).toBeInTheDocument();
  });

  it("recalcula los KPI al cambiar de fecha", () => {
    montar();

    fireEvent.change(screen.getByLabelText("Fecha"), {
      target: { value: ayer },
    });

    expect(within(kpi("Reservas de hoy")).getByText("1")).toBeInTheDocument();
    expect(within(kpi("No-show y cancelaciones")).getByText("0 de 1")).toBeInTheDocument();
  });

  it("dibuja el gráfico con una cifra por turno y el vacío del día sin reservas", () => {
    montar();

    expect(
      screen.getByRole("img", { name: /Almuerzo: \d+ % de ocupación/ }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("img", { name: /Cena: \d+ % de ocupación/ }),
    ).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Fecha"), {
      target: { value: "2024-01-01" },
    });

    expect(screen.getByText("Sin reservas para esta fecha")).toBeInTheDocument();
    expect(screen.getByText("No hay reservas registradas")).toBeInTheDocument();
  });

  it("confirma una reserva pendiente desde el listado", async () => {
    montar();
    const usuario = userEvent.setup();

    await usuario.click(screen.getByRole("button", { name: "Confirmar" }));

    expect(screen.getByText("Reserva confirmada")).toBeInTheDocument();
    await waitFor(() => {
      expect(
        estadoReservasGuardado().reservas.find((item) => item.folio === "HRK-9002")
          .estado,
      ).toBe("confirmada");
    });
  });

  it("enlaza Detalle y Ver todas con la fecha", async () => {
    montar();

    const fila = screen
      .getByText("Lucía Ramírez")
      .closest(".panel-reportes__fila");
    expect(within(fila).getByRole("link", { name: "Detalle" })).toHaveAttribute(
      "href",
      "/panel/reservas/HRK-9001",
    );

    await userEvent.setup().click(screen.getByRole("link", { name: "Ver todas" }));
    expect(
      screen.getByText(`destino {"fecha":"${hoy}"}`),
    ).toBeInTheDocument();
  });
});
