import { describe, expect, it } from "vitest";
import { Route, Routes } from "react-router-dom";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { cuentaConSesion, renderCliente, reservasConBorrador } from "@/test/renderCliente";
import { Confirmacion } from "./Confirmacion";
import { ReservaDatos } from "./ReservaDatos";

const rutas = <Routes><Route path="/reservar/datos" element={<ReservaDatos />} /><Route path="/reservar/confirmacion/:folio" element={<Confirmacion />} /><Route path="/reservar" element={<h1>Disponibilidad</h1>} /></Routes>;
const reserva = { fecha: "2026-12-01", hora: "20:00", personas: 4, mesaId: "4", mesa: { id: 4, numero: 4, zona: "Salón", capacidad: 4 } };

describe("alta y confirmación remotas", () => {
  it("valida el teléfono antes de enviar", async () => {
    renderCliente(rutas, { route: "/reservar/datos", cuenta: cuentaConSesion(), reservas: reservasConBorrador(reserva) });
    const usuario = userEvent.setup();
    await usuario.type(screen.getByLabelText(/Teléfono/), "12345678");
    await usuario.click(screen.getByLabelText(/Acepto la política/));
    await usuario.click(screen.getAllByRole("button", { name: "Confirmar reserva" })[0]);
    expect(screen.getByText("El teléfono debe tener 9 dígitos")).toBeInTheDocument();
  });

  it("ofrece mesas alternativas cuando el servidor devuelve un conflicto", async () => {
    renderCliente(rutas, { route: "/reservar/datos", cuenta: cuentaConSesion(), reservas: reservasConBorrador({ ...reserva, mesaId: "999" }) });
    const usuario = userEvent.setup();
    await usuario.type(screen.getByLabelText(/Teléfono/), "987654321");
    await usuario.click(screen.getByLabelText(/Acepto la política/));
    await usuario.click(screen.getAllByRole("button", { name: "Confirmar reserva" })[0]);
    expect(await screen.findByText("Mesas alternativas")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Mesa 4/ })).toBeInTheDocument();
  });

  it("consulta el folio real y muestra not-found si no existe", async () => {
    renderCliente(rutas, { route: "/reservar/confirmacion/HRK-9999", cuenta: cuentaConSesion(), reservas: reservasConBorrador(reserva) });
    expect(await screen.findByText("No encontramos esa reserva")).toBeInTheDocument();
  });

  it("muestra el mensaje del API cuando no puede ver un folio", async () => {
    renderCliente(rutas, { route: "/reservar/confirmacion/PROHIBIDA", cuenta: cuentaConSesion(), reservas: reservasConBorrador(reserva) });
    expect(await screen.findByText("No tienes permiso para ver esta reserva.")).toBeInTheDocument();
  });
});
