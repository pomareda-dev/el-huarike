import { describe, expect, it, vi } from "vitest";
import { Route, Routes } from "react-router-dom";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { hoyISO, sumarDias } from "@/lib/horario";
import {
  cuentaConSesion,
  estadoCuentaGuardado,
  estadoReservasGuardado,
  renderCliente,
  reservasConBorrador,
} from "@/test/renderCliente";
import { Cuenta } from "./Cuenta";
import { MisReservas } from "./MisReservas";

const HOY = hoyISO();
const MANANA = sumarDias(new Date(`${HOY}T00:00:00`), 1);
const HACE_NUEVE = sumarDias(new Date(`${HOY}T00:00:00`), -9);

const rutas = (
  <Routes>
    <Route path="/reservar" element={<h1>Disponibilidad</h1>} />
    <Route path="/mis-reservas" element={<MisReservas />} />
    <Route path="/cuenta" element={<Cuenta />} />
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

describe("MisReservas", () => {
  const renderMisReservas = (reservas) =>
    renderCliente(rutas, {
      route: "/mis-reservas",
      cuenta: cuentaConSesion(),
      reservas: { ...reservasConBorrador(), reservas },
    });

  it("cancela una reserva próxima después de confirmar", async () => {
    const confirmar = vi.spyOn(window, "confirm").mockReturnValue(true);
    renderMisReservas([reservaEjemplo()]);
    const usuario = userEvent.setup();

    expect(screen.getByText("Mesa 4 · Salón · 4 personas")).toBeInTheDocument();
    await usuario.click(screen.getByRole("button", { name: "Cancelar" }));

    expect(confirmar).toHaveBeenCalledWith(
      "¿Cancelamos la reserva HRK-2481? No se puede deshacer.",
    );
    await waitFor(() => {
      expect(screen.queryByText("Mesa 4 · Salón · 4 personas")).not.toBeInTheDocument();
    });
    expect(estadoReservasGuardado().reservas[0].estado).toBe("cancelada");
    confirmar.mockRestore();
  });

  it("no cancela si el cliente rechaza la confirmación", async () => {
    const confirmar = vi.spyOn(window, "confirm").mockReturnValue(false);
    renderMisReservas([reservaEjemplo()]);
    const usuario = userEvent.setup();

    await usuario.click(screen.getByRole("button", { name: "Cancelar" }));

    expect(estadoReservasGuardado().reservas[0].estado).toBe("confirmada");
    confirmar.mockRestore();
  });

  it("lista las reservas pasadas como finalizadas", () => {
    renderMisReservas([reservaEjemplo({ folio: "HRK-2475", fecha: HACE_NUEVE })]);

    expect(screen.getByText("Pasadas")).toBeInTheDocument();
    expect(screen.getByText("Finalizada")).toBeInTheDocument();
    expect(
      screen.getByText("Todavía no tienes reservas. Elige fecha, horario y mesa en menos de un minuto."),
    ).toBeInTheDocument();
  });
});

describe("Cuenta", () => {
  it("muestra la sesión y la cierra al salir", async () => {
    renderCliente(rutas, {
      route: "/cuenta",
      cuenta: cuentaConSesion(),
      reservas: reservasConBorrador(),
    });
    const usuario = userEvent.setup();

    expect(screen.getByText("Lucía Ramírez")).toBeInTheDocument();
    expect(screen.getByText("lucia.ramirez@correo.pe")).toBeInTheDocument();

    await usuario.click(screen.getByRole("button", { name: "Cerrar sesión" }));

    await waitFor(() => {
      expect(estadoCuentaGuardado().sesion).toBeNull();
    });
    expect(screen.getByRole("heading", { name: "Ingresar" })).toBeInTheDocument();
  });
});
