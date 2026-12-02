import { describe, expect, it } from "vitest";
import { Route, Routes } from "react-router-dom";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";

import { hoyISO } from "@/lib/horario";
import { urlApi } from "@/services/api";
import { server } from "@/test/msw/server";
import { cuentaConSesion, renderCliente, reservasConBorrador } from "@/test/renderCliente";
import { Disponibilidad } from "./Disponibilidad";
import { Preorden } from "./Preorden";

describe("flujo remoto de disponibilidad y preorden", () => {
  it("carga turnos y mesas desde MSW antes de permitir continuar", async () => {
    renderCliente(<Disponibilidad />, { route: "/reservar", cuenta: cuentaConSesion(), reservas: reservasConBorrador({ fecha: hoyISO(), hora: null, mesaId: null }) });
    const usuario = userEvent.setup();
    await usuario.click(await screen.findByRole("button", { name: /12:00/ }));
    await usuario.click(await screen.findByRole("button", { name: /Mesa 4/ }));
    expect(screen.getByRole("button", { name: "Continuar" })).toBeEnabled();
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
