import { describe, expect, it, vi } from "vitest";
import { Route, Routes } from "react-router-dom";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";

import { hoyISO, sumarDias } from "@/lib/horario";
import { urlApi } from "@/services/api";
import { server } from "@/test/msw/server";
import { cuentaConSesion, renderCliente, reservasConBorrador } from "@/test/renderCliente";
import { Disponibilidad } from "./Disponibilidad";
import { Preorden } from "./Preorden";

describe("flujo remoto de disponibilidad y preorden", () => {
  it("carga turnos y mesas desde MSW antes de permitir continuar", async () => {
    const hoy = hoyISO();
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(`${hoy}T08:05:00`));
    try {
      renderCliente(<Disponibilidad />, { route: "/reservar", cuenta: cuentaConSesion(), reservas: reservasConBorrador({ fecha: hoy, hora: null, mesaId: null }) });
      const usuario = userEvent.setup();
      await usuario.click(await screen.findByRole("button", { name: /12:00/ }));
      await usuario.click(await screen.findByRole("button", { name: /Mesa 4/ }));
      expect(screen.getByRole("button", { name: "Continuar" })).toBeEnabled();
    } finally {
      vi.useRealTimers();
    }
  });

  it("deshabilita las horas anteriores a la actual solo para hoy", async () => {
    const hoy = hoyISO();
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(`${hoy}T12:15:00`));
    try {
      renderCliente(<Disponibilidad />, { route: "/reservar", cuenta: cuentaConSesion(), reservas: reservasConBorrador({ fecha: hoy, hora: null, mesaId: null }) });
      expect(await screen.findByRole("button", { name: "08:00" })).toBeDisabled();
      expect(screen.getByRole("button", { name: "12:00" })).toBeDisabled();
      expect(screen.getByRole("button", { name: "12:30" })).toBeEnabled();
    } finally {
      vi.useRealTimers();
    }
  });

  it("mantiene todas las horas habilitadas para los dias siguientes", async () => {
    const hoy = hoyISO();
    const manana = sumarDias(new Date(`${hoy}T00:00:00`), 1);
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(`${hoy}T16:45:00`));
    try {
      renderCliente(<Disponibilidad />, { route: "/reservar", cuenta: cuentaConSesion(), reservas: reservasConBorrador({ fecha: manana, hora: null, mesaId: null }) });
      expect(await screen.findByRole("button", { name: "08:00" })).toBeEnabled();
      expect(screen.getByRole("button", { name: "12:00" })).toBeEnabled();
      expect(screen.getByRole("button", { name: "12:30" })).toBeEnabled();
    } finally {
      vi.useRealTimers();
    }
  });

  it("precarga la fecha y las personas guardadas por el widget de la portada", async () => {
    const hoy = hoyISO();
    const manana = sumarDias(new Date(`${hoy}T00:00:00`), 1);
    window.localStorage.setItem(
      "elhuarike.seleccion-reserva.v1",
      JSON.stringify({ fecha: manana, personas: 5, turno: "almuerzo" }),
    );
    renderCliente(<Disponibilidad />, { route: "/reservar", cuenta: cuentaConSesion(), reservas: reservasConBorrador({ fecha: null, hora: null, mesaId: null }) });

    await waitFor(() => expect(screen.getByLabelText(/Fecha/)).toHaveValue(manana));
    expect(screen.getByLabelText(/Personas/)).toHaveValue("5");
    expect(screen.queryByText(/Hora elegida:/)).not.toBeInTheDocument();
    // La seleccion se consume una sola vez.
    expect(window.localStorage.getItem("elhuarike.seleccion-reserva.v1")).toBeNull();
  });

  it("ignora la seleccion del widget cuando su fecha ya paso", async () => {
    const hoy = hoyISO();
    window.localStorage.setItem(
      "elhuarike.seleccion-reserva.v1",
      JSON.stringify({ fecha: sumarDias(new Date(`${hoy}T00:00:00`), -1), personas: 3 }),
    );
    renderCliente(<Disponibilidad />, { route: "/reservar", cuenta: cuentaConSesion(), reservas: reservasConBorrador({ fecha: null, hora: null, mesaId: null }) });

    await screen.findByRole("button", { name: "12:30" });
    expect(screen.getByLabelText(/Fecha/)).toHaveValue(hoy);
    expect(window.localStorage.getItem("elhuarike.seleccion-reserva.v1")).toBeNull();
  });

  it("limpia una hora pasada que hubiera quedado elegida en el borrador de hoy", async () => {
    const hoy = hoyISO();
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(`${hoy}T12:15:00`));
    try {
      renderCliente(<Disponibilidad />, { route: "/reservar", cuenta: cuentaConSesion(), reservas: reservasConBorrador({ fecha: hoy, hora: "12:00", mesaId: null }) });
      const slot = await screen.findByRole("button", { name: "12:00" });
      expect(slot).toBeDisabled();
      await waitFor(() => expect(slot).toHaveAttribute("aria-pressed", "false"));
    } finally {
      vi.useRealTimers();
    }
  });

  it("carga la carta remota y no muestra platos agotados", async () => {
    renderCliente(<Routes><Route path="/reservar/platos" element={<Preorden />} /></Routes>, { route: "/reservar/platos", cuenta: cuentaConSesion(), reservas: reservasConBorrador({ mesa: { id: 4, numero: 4, zona: "Salón", capacidad: 4 } }) });
    expect((await screen.findAllByText("Cebiche clásico")).length).toBeGreaterThan(0);
    expect(screen.queryByText("Chaufa de mariscos")).not.toBeInTheDocument();
  });

  it("resuelve las fotos relativas de los platos contra el origen del API", async () => {
    server.use(
      http.get(`${urlApi()}/carta`, () =>
        HttpResponse.json({
          categorias: [{
            id: 1, nombre: "Cebiches", activa: true,
            platos: [{ id: 1, nombre: "Cebiche clásico", descripcion: "Fresco", precio: 45, etiquetas: [], foto: "storage/platos/cebiche.jpg", disponible: true }],
          }],
        }),
      ),
    );
    renderCliente(<Routes><Route path="/reservar/platos" element={<Preorden />} /></Routes>, { route: "/reservar/platos", cuenta: cuentaConSesion(), reservas: reservasConBorrador({ mesa: { id: 4, numero: 4, zona: "Salón", capacidad: 4 } }) });
    const foto = await screen.findByRole("img", { name: "Cebiche clásico" });
    expect(foto).toHaveAttribute("src", `${new URL(urlApi()).origin}/storage/platos/cebiche.jpg`);
  });
});
