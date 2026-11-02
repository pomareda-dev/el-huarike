import { describe, expect, it } from "vitest";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { hoyISO, sumarDias } from "@/lib/horario";
import { renderPanel, reservasPanel } from "@/test/renderPanel";
import { Reservas } from "./Reservas";

const hoy = hoyISO();
const manana = sumarDias(new Date(`${hoy}T00:00:00`), 1);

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

const reservas = [
  reserva(0, { nombre: "Lucía Ramírez", hora: "12:30" }),
  reserva(1, { nombre: "Jorge Mendoza", hora: "13:00", estado: "por-confirmar" }),
  reserva(2, { nombre: "Rosa Ttito", hora: "19:00", personas: 6 }),
  reserva(3, { nombre: "Carlos Ayala", hora: "19:30", estado: "cancelada" }),
  reserva(4, { nombre: "Milagros Sosa", hora: "20:00", personas: 4 }),
  reserva(5, { nombre: "Diego Huamán", hora: "20:30" }),
  reserva(6, { nombre: "Ana Torres", hora: "21:00" }),
  reserva(7, { nombre: "Rocío Vega", hora: "21:30" }),
];

const montar = (opciones = {}) =>
  renderPanel(<Reservas />, {
    route: "/panel/reservas",
    reservas: reservasPanel(reservas),
    ...opciones,
  });

const filas = () =>
  within(screen.getByRole("table")).getAllByRole("row").slice(1);

describe("Lista de reservas del panel", () => {
  it("muestra la primera página, el total y el resumen de personas", () => {
    montar();

    expect(screen.getByText("8 reservas")).toBeInTheDocument();
    expect(filas()).toHaveLength(6);
    expect(screen.getByText("Página 1 de 2")).toBeInTheDocument();
    expect(screen.getByText("8 reservas · 22 personas")).toBeInTheDocument();
    expect(screen.getByText("Lucía Ramírez")).toBeInTheDocument();
  });

  it("pagina y deshabilita Anterior en la primera página", async () => {
    montar();
    const usuario = userEvent.setup();
    expect(screen.getByRole("button", { name: "Anterior" })).toBeDisabled();

    await usuario.click(screen.getByRole("button", { name: "Siguiente" }));

    expect(filas()).toHaveLength(2);
    expect(screen.getByText("Ana Torres")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Siguiente" })).toBeDisabled();
  });

  it("filtra por estado, turno y texto", async () => {
    montar();
    const usuario = userEvent.setup();

    await usuario.click(screen.getByRole("button", { name: "Cancelada" }));
    expect(filas()).toHaveLength(1);
    expect(screen.getByText("Carlos Ayala")).toBeInTheDocument();

    await usuario.click(screen.getByRole("button", { name: "Todas" }));
    await usuario.selectOptions(screen.getByLabelText("Turno"), "almuerzo");
    expect(filas()).toHaveLength(2);
    expect(screen.queryByText("Rosa Ttito")).not.toBeInTheDocument();

    await usuario.selectOptions(screen.getByLabelText("Turno"), "todos");
    await usuario.type(screen.getByLabelText("Buscar reserva"), "jorge");
    expect(filas()).toHaveLength(1);
    expect(screen.getByText("Jorge Mendoza")).toBeInTheDocument();
  });

  it("muestra el estado vacío y lo limpia", async () => {
    montar();
    const usuario = userEvent.setup();
    await usuario.type(screen.getByLabelText("Buscar reserva"), "zzz");

    expect(screen.getByText("Sin reservas para este filtro")).toBeInTheDocument();
    expect(screen.queryByRole("table")).not.toBeInTheDocument();

    await usuario.click(screen.getByRole("button", { name: "Limpiar filtros" }));

    await waitFor(() => {
      expect(screen.getByRole("table")).toBeInTheDocument();
    });
    expect(filas()).toHaveLength(6);
  });

  it("enlaza Ver y Editar con el folio de cada reserva", () => {
    montar();

    expect(screen.getAllByRole("link", { name: "Ver" })[0]).toHaveAttribute(
      "href",
      "/panel/reservas/HRK-9001",
    );
    expect(screen.getAllByRole("link", { name: "Editar" })[0]).toHaveAttribute(
      "href",
      "/panel/reservas/HRK-9001/editar",
    );
  });

  it("arranca con la fecha que envía el calendario", () => {
    const deManana = reserva(20, {
      nombre: "Reserva de mañana",
      fecha: manana,
      hora: "19:00",
    });
    renderPanel(<Reservas />, {
      route: "/panel/reservas",
      entrada: { pathname: "/panel/reservas", state: { fecha: manana } },
      reservas: reservasPanel([...reservas, deManana]),
    });

    expect(screen.getByText("Reserva de mañana")).toBeInTheDocument();
    expect(screen.queryByText("Lucía Ramírez")).not.toBeInTheDocument();
  });
});
