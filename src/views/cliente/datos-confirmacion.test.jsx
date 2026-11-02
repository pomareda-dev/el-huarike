import { describe, expect, it } from "vitest";
import { Route, Routes } from "react-router-dom";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { hoyISO, sumarDias } from "@/lib/horario";
import { MESAS } from "@/lib/reservas";
import {
  cuentaConSesion,
  estadoReservasGuardado,
  renderCliente,
  reservasConBorrador,
} from "@/test/renderCliente";
import { Confirmacion } from "./Confirmacion";
import { ReservaDatos } from "./ReservaDatos";

const HOY = hoyISO();
const MANANA = sumarDias(new Date(`${HOY}T00:00:00`), 1);

const rutas = (
  <Routes>
    <Route path="/reservar" element={<h1>Disponibilidad</h1>} />
    <Route path="/reservar/datos" element={<ReservaDatos />} />
    <Route path="/reservar/confirmacion/:folio" element={<Confirmacion />} />
    <Route path="/login" element={<h1>Ingresar</h1>} />
  </Routes>
);

const reservaEjemplo = (cambios = {}) => ({
  folio: "HRK-2481",
  correo: "lucia.ramirez@correo.pe",
  nombre: "Lucía Ramírez",
  telefono: "987654321",
  notas: "",
  platos: [],
  subtotal: 0,
  fecha: MANANA,
  hora: "20:00",
  personas: 4,
  mesaId: "mesa-4",
  mesaNumero: 4,
  zona: "Salón",
  estado: "confirmada",
  creadaEn: "2024-10-24T10:00:00.000Z",
  ...cambios,
});

const renderDatos = (reservas = []) =>
  renderCliente(rutas, {
    route: "/reservar/datos",
    cuenta: cuentaConSesion(),
    reservas: { ...reservasConBorrador({ fecha: HOY }), reservas },
  });

const completarDatos = async (usuario, { telefono = "987654321" } = {}) => {
  await usuario.type(screen.getByLabelText(/Teléfono/), telefono);
  await usuario.click(screen.getByLabelText(/Acepto la política de reservas/i));
};

describe("ReservaDatos", () => {
  it("rechaza un teléfono de 8 dígitos y no crea la reserva", async () => {
    renderDatos();
    const usuario = userEvent.setup();

    await completarDatos(usuario, { telefono: "+51 987 654 32" });
    await usuario.click(screen.getAllByRole("button", { name: "Confirmar reserva" })[0]);

    expect(screen.getByText("El teléfono debe tener 9 dígitos")).toBeInTheDocument();
    expect(estadoReservasGuardado().reservas).toHaveLength(0);
  });

  it("crea la reserva confirmada y muestra el folio", async () => {
    renderDatos();
    const usuario = userEvent.setup();

    await completarDatos(usuario);
    await usuario.click(screen.getAllByRole("button", { name: "Confirmar reserva" })[0]);

    await waitFor(() => {
      expect(screen.getByText("Folio HRK-2481")).toBeInTheDocument();
    });

    const { reservas } = estadoReservasGuardado();
    expect(reservas).toHaveLength(1);
    expect(reservas[0]).toMatchObject({
      folio: "HRK-2481",
      estado: "confirmada",
      correo: "lucia.ramirez@correo.pe",
      mesaNumero: MESAS.find((mesa) => mesa.id === "mesa-4").numero,
    });
  });
});

describe("Confirmacion", () => {
  it("avisa cuando el folio no existe", () => {
    renderCliente(rutas, {
      route: "/reservar/confirmacion/HRK-9999",
      cuenta: cuentaConSesion(),
      reservas: { ...reservasConBorrador(), reservas: [] },
    });

    expect(screen.getByText("No encontramos esa reserva")).toBeInTheDocument();
  });

  it("no repite la confirmación en un aviso flotante", () => {
    renderCliente(rutas, {
      route: "/reservar/confirmacion/HRK-2481",
      cuenta: cuentaConSesion(),
      reservas: { ...reservasConBorrador(), reservas: [reservaEjemplo()] },
    });

    // La card es la única fuente de la confirmación: sin toast duplicado y sin
    // acción de deshacer (cancelar la reserva vive en Mis reservas).
    expect(
      screen.getByRole("heading", { name: "Reserva confirmada", level: 1 }),
    ).toBeInTheDocument();
    expect(screen.getByText("Folio HRK-2481")).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Deshacer" }),
    ).not.toBeInTheDocument();
  });
});
