import { describe, expect, it, vi } from "vitest";
import { Route, Routes } from "react-router-dom";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { cuentaConSesion, renderCliente, reservasConBorrador } from "@/test/renderCliente";
import { MisReservas } from "./MisReservas";

describe("Mis reservas remotas", () => {
  it("obtiene la reserva del servidor y solicita la cancelación", async () => {
    const confirmar = vi.spyOn(window, "confirm").mockReturnValue(true);
    renderCliente(<Routes><Route path="/mis-reservas" element={<MisReservas />} /><Route path="/login" element={<h1>Ingresar</h1>} /></Routes>, { route: "/mis-reservas", cuenta: cuentaConSesion(), reservas: reservasConBorrador() });
    expect(await screen.findByText("Folio HRK-2481")).toBeInTheDocument();
    const usuario = userEvent.setup();
    await usuario.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(await screen.findByText("Reserva HRK-2481 cancelada")).toBeInTheDocument();
    confirmar.mockRestore();
  });
});
