import { beforeEach, describe, expect, it } from "vitest";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Route, Routes } from "react-router-dom";
import { http, HttpResponse } from "msw";

import { urlApi } from "@/services/api";
import { server } from "@/test/msw/server";
import { handlersPanel, reiniciarFixturasPanel } from "@/test/handlers-panel";
import { cuentaAdmin, conTokenPanel, renderPanel } from "@/test/renderPanel";
import { ReservaDetalle } from "./ReservaDetalle";
import { ReservaNueva } from "./ReservaNueva";

const base = urlApi();

beforeEach(() => {
  reiniciarFixturasPanel();
  conTokenPanel();
  server.use(...handlersPanel);
});

const App = () => (
  <Routes>
    <Route path="/panel/reservas" element={<p>Lista de reservas</p>} />
    <Route path="/panel/reservas/nueva" element={<ReservaNueva />} />
    <Route path="/panel/reservas/:folio/editar" element={<ReservaNueva />} />
    <Route path="/panel/reservas/:folio" element={<ReservaDetalle />} />
  </Routes>
);

const montar = (route) =>
  renderPanel(<App />, { route, cuenta: cuentaAdmin() });

const completar = async ({
  nombre = "Nueva Clienta",
  telefono = "+51 987 654 321",
  correo = "nueva.clienta@correo.pe",
  hora = "20:00",
  mesa = "5",
} = {}) => {
  const usuario = userEvent.setup();
  await usuario.type(await screen.findByLabelText(/Nombre completo/), nombre);
  await usuario.type(screen.getByLabelText(/Teléfono/), telefono);
  await usuario.type(screen.getByLabelText(/Correo/), correo);
  await usuario.selectOptions(screen.getByLabelText(/Hora/), hora);
  await usuario.selectOptions(screen.getByLabelText(/^Mesa/), mesa);
  return usuario;
};

describe("Detalle de reserva del panel", () => {
  it("muestra la reserva con historial del servidor y contacto intacto", async () => {
    montar("/panel/reservas/HRK-2481");

    expect(await screen.findByText("Lucía Ramírez")).toBeInTheDocument();
    expect(screen.getByText("Confirmada")).toBeInTheDocument();
    expect(screen.getByText("Mesa 4 · Salón")).toBeInTheDocument();
    expect(screen.getByText("Reserva creada por teléfono")).toBeInTheDocument();
    expect(
      screen.getByText(/Creada el .* por Ana Quispe/),
    ).toBeInTheDocument();

    const whatsapp = screen.getByRole("link", { name: "Enviar WhatsApp" });
    expect(whatsapp).toHaveAttribute("href", "https://wa.me/51987654321");
    expect(screen.getByRole("link", { name: "Llamar al cliente" })).toHaveAttribute(
      "href",
      "tel:+51987654321",
    );
  });

  it("folio inexistente muestra el estado not-found", async () => {
    montar("/panel/reservas/HRK-0000");

    expect(await screen.findByText("No encontramos esa reserva")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Volver a las reservas" }),
    ).toHaveAttribute("href", "/panel/reservas");
  });

  it("confirma una reserva por confirmar y refresca desde el servidor", async () => {
    montar("/panel/reservas/HRK-2482");
    const usuario = userEvent.setup();

    expect(await screen.findByText("Jorge Mendoza")).toBeInTheDocument();
    await usuario.click(screen.getByRole("button", { name: "Confirmar reserva" }));

    expect(await screen.findByText("Reserva confirmada")).toBeInTheDocument();
    expect(
      screen.getByText("Estado cambiado a Confirmada"),
    ).toBeInTheDocument();
  });

  it("marca no-show una reserva confirmada", async () => {
    montar("/panel/reservas/HRK-2481");
    const usuario = userEvent.setup();
    await screen.findByText("Lucía Ramírez");

    await usuario.click(screen.getByRole("button", { name: "Marcar no asistió" }));

    expect(
      await screen.findByText("Reserva marcada como no asistió"),
    ).toBeInTheDocument();
    expect(screen.getByText("No asistió")).toBeInTheDocument();
  });

  it("cancela con confirmación explícita y refresca el estado", async () => {
    montar("/panel/reservas/HRK-2483");
    const usuario = userEvent.setup();
    await screen.findByText("Rosa Ttito");

    await usuario.click(screen.getAllByRole("button", { name: "Cancelar reserva" })[0]);

    expect(screen.getByText("¿Cancelar esta reserva?")).toBeInTheDocument();
    await usuario.click(screen.getByRole("button", { name: "Sí, cancelar reserva" }));

    expect(await screen.findByText("Reserva cancelada")).toBeInTheDocument();
    expect(screen.getByText("Cancelada")).toBeInTheDocument();
  });

  it("muestra el mensaje del servidor ante una transición inválida (409)", async () => {
    server.use(
      http.patch(`${base}/panel/reservas/:folio/estado`, () =>
        HttpResponse.json(
          {
            message:
              "Una reserva pasada solo puede marcarse como finalizada o no-show.",
          },
          { status: 409 },
        ),
      ),
    );
    montar("/panel/reservas/HRK-2482");
    const usuario = userEvent.setup();
    await screen.findByText("Jorge Mendoza");

    await usuario.click(screen.getByRole("button", { name: "Confirmar reserva" }));

    expect(
      await screen.findByText(
        "Una reserva pasada solo puede marcarse como finalizada o no-show.",
      ),
    ).toBeInTheDocument();
    expect(screen.getByText("Por confirmar")).toBeInTheDocument();
  });
});

describe("Nueva reserva del panel (alta telefónica)", () => {
  it("crea la reserva con los datos del formulario y vuelve a la lista", async () => {
    montar("/panel/reservas/nueva");
    const usuario = await completar();

    // El select de mesas viene de GET panel/mesas.
    expect(
      screen.getByRole("option", { name: "Mesa 5 · Terraza · 4 asientos" }),
    ).toBeInTheDocument();

    await usuario.click(screen.getByRole("button", { name: "Confirmar reserva" }));

    expect(await screen.findByText("Lista de reservas")).toBeInTheDocument();
  });

  it("muestra los errores 422 del servidor campo por campo", async () => {
    server.use(
      http.post(`${base}/panel/reservas`, () =>
        HttpResponse.json(
          {
            message: "Los datos enviados no son válidos.",
            errors: { correo: ["Ese correo ya está registrado."] },
          },
          { status: 422 },
        ),
      ),
    );
    montar("/panel/reservas/nueva");
    const usuario = await completar();

    await usuario.click(screen.getByRole("button", { name: "Confirmar reserva" }));

    expect(
      await screen.findByText("Ese correo ya está registrado."),
    ).toBeInTheDocument();
    await waitFor(() => {
      expect(document.activeElement).toHaveAccessibleName(/Correo/);
    });
  });

  it("ofrece las mesas alternativas del 409 de conflicto", async () => {
    server.use(
      http.post(`${base}/panel/reservas`, () =>
        HttpResponse.json(
          {
            message: "La mesa 4 ya tiene una reserva a esa hora.",
            motivo: "conflicto",
            mesas: [
              { id: 6, numero: 6, zona: "Salón", capacidad: 6 },
              { id: 8, numero: 8, zona: "Salón", capacidad: 2 },
            ],
          },
          { status: 409 },
        ),
      ),
    );
    montar("/panel/reservas/nueva");
    const usuario = await completar({ mesa: "4" });

    await usuario.click(screen.getByRole("button", { name: "Confirmar reserva" }));

    expect(
      await screen.findByText("La mesa 4 ya tiene una reserva a esa hora."),
    ).toBeInTheDocument();
    expect(screen.getByText("Mesas alternativas a esa hora")).toBeInTheDocument();

    const alternativa = screen.getByRole("button", {
      name: "Mesa 6 · Salón · 6 asientos",
    });
    await usuario.click(alternativa);

    // Elegir una alternativa limpia el conflicto y queda seleccionada.
    expect(screen.queryByText("Mesas alternativas a esa hora")).not.toBeInTheDocument();
    expect(screen.getByLabelText(/^Mesa/)).toHaveValue("6");
    expect(screen.getByText("Mesa 6 · Salón")).toBeInTheDocument();
  });
});

describe("Edición de reserva del panel", () => {
  it("carga la reserva por folio y guarda los cambios", async () => {
    montar("/panel/reservas/HRK-2485/editar");
    const usuario = userEvent.setup();

    const nombre = await screen.findByLabelText(/Nombre completo/);
    expect(nombre).toHaveValue("Milagros Sosa");
    expect(screen.getByLabelText(/Correo/)).toHaveValue(
      "persona@correo.pe",
    );
    expect(screen.getByLabelText(/Hora/)).toHaveValue("20:00");

    await usuario.selectOptions(screen.getByLabelText(/Hora/), "21:00");
    await usuario.click(screen.getByRole("button", { name: "Guardar cambios" }));

    expect(await screen.findByText("Reserva actualizada")).toBeInTheDocument();
    expect(screen.getByText("Reserva editada")).toBeInTheDocument();
  });

  it("folio inexistente muestra el estado not-found", async () => {
    montar("/panel/reservas/HRK-0000/editar");

    expect(await screen.findByText("No encontramos esa reserva")).toBeInTheDocument();
  });
});
