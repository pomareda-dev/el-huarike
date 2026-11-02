import { describe, expect, it } from "vitest";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Route, Routes } from "react-router-dom";

import { hoyISO } from "@/lib/horario";
import { estadoReservasGuardado } from "@/test/renderCliente";
import { cuentaAdmin, renderPanel, reservasPanel } from "@/test/renderPanel";
import { ReservaDetalle } from "./ReservaDetalle";
import { ReservaNueva } from "./ReservaNueva";

const hoy = hoyISO();

const reserva = (cambios = {}) => ({
  folio: "HRK-9001",
  correo: "lucia.ramirez@correo.pe",
  nombre: "Lucía Ramírez",
  telefono: "+51 987 654 321",
  notas: "Cumpleaños: traer postre y una vela.",
  platos: [],
  subtotal: 0,
  fecha: hoy,
  hora: "19:00",
  personas: 4,
  mesaId: "mesa-4",
  mesaNumero: 4,
  zona: "Salón",
  estado: "confirmada",
  creadaEn: "2024-10-22T10:14:00.000Z",
  creadaPor: "Ana Quispe",
  historial: [
    {
      tipo: "estado",
      texto: "Confirmada por WhatsApp al cliente",
      autor: "Ana Quispe",
      cuando: "2024-10-22T10:16:00.000Z",
    },
  ],
  ...cambios,
});

const App = () => (
  <Routes>
    <Route path="/panel/reservas" element={<p>Lista de reservas</p>} />
    <Route path="/panel/reservas/nueva" element={<ReservaNueva />} />
    <Route path="/panel/reservas/:folio/editar" element={<ReservaNueva />} />
    <Route path="/panel/reservas/:folio" element={<ReservaDetalle />} />
  </Routes>
);

const montar = (route, reservas = []) =>
  renderPanel(<App />, {
    route,
    cuenta: cuentaAdmin(),
    reservas: reservasPanel(reservas),
  });

const completar = async ({
  nombre = "Nueva Clienta",
  telefono = "+51 987 654 321",
  hora = "20:00",
  mesa = "mesa-5",
} = {}) => {
  const usuario = userEvent.setup();
  await usuario.type(screen.getByLabelText(/Nombre completo/), nombre);
  await usuario.type(screen.getByLabelText(/Teléfono/), telefono);
  await usuario.selectOptions(screen.getByLabelText(/Hora/), hora);
  await usuario.selectOptions(screen.getByLabelText(/^Mesa/), mesa);
  return usuario;
};

describe("Nueva reserva del panel", () => {
  it("crea la reserva con los datos del formulario y vuelve a la lista", async () => {
    montar("/panel/reservas/nueva");
    const usuario = await completar();

    await usuario.click(screen.getByRole("button", { name: "Confirmar reserva" }));

    expect(await screen.findByText("Lista de reservas")).toBeInTheDocument();
    await waitFor(() => {
      const guardadas = estadoReservasGuardado().reservas;
      expect(guardadas).toHaveLength(1);
      expect(guardadas[0]).toMatchObject({
        nombre: "Nueva Clienta",
        fecha: hoy,
        hora: "20:00",
        personas: 2,
        mesaId: "mesa-5",
        estado: "confirmada",
        creadaPor: "Ana Quispe",
      });
    });
  });

  it("no crea nada con un teléfono inválido y enfoca el campo", async () => {
    montar("/panel/reservas/nueva");
    const usuario = await completar({ telefono: "123" });

    await usuario.click(screen.getByRole("button", { name: "Confirmar reserva" }));

    expect(
      screen.getByText("El teléfono debe tener 9 dígitos"),
    ).toBeInTheDocument();
    expect(document.activeElement).toBe(screen.getByLabelText(/Teléfono/));
    expect(estadoReservasGuardado()?.reservas ?? []).toHaveLength(0);
  });

  it("no ofrece una mesa ocupada en la franja elegida", async () => {
    montar("/panel/reservas/nueva", [reserva({ hora: "19:30" })]);
    const usuario = userEvent.setup();
    await usuario.selectOptions(screen.getByLabelText(/Hora/), "20:00");

    const opciones = Array.from(
      screen.getByLabelText(/^Mesa/).querySelectorAll("option"),
    ).map((opcion) => opcion.value);

    expect(opciones).not.toContain("mesa-4");
    expect(opciones).toContain("mesa-5");
  });

  it("en edición precarga los datos y guarda con historial", async () => {
    montar("/panel/reservas/HRK-9001/editar", [reserva()]);
    const usuario = userEvent.setup();

    expect(screen.getByLabelText(/Nombre completo/)).toHaveValue("Lucía Ramírez");
    await usuario.clear(screen.getByLabelText(/Nombre completo/));
    await usuario.type(screen.getByLabelText(/Nombre completo/), "Lucía R. Actualizada");

    await usuario.click(screen.getByRole("button", { name: "Guardar cambios" }));

    expect(
      await screen.findByRole("heading", { name: "Reserva HRK-9001" }),
    ).toBeInTheDocument();
    await waitFor(() => {
      const guardada = estadoReservasGuardado().reservas[0];
      expect(guardada.nombre).toBe("Lucía R. Actualizada");
      expect(guardada.historial.at(-1).texto).toBe("Reserva editada");
      expect(guardada.historial.at(-1).autor).toBe("Ana Quispe");
    });
  });

  it("al cambiar el grupo limpia la mesa y exige elegir una compatible", async () => {
    montar("/panel/reservas/HRK-9001/editar", [
      reserva({ personas: 2, mesaId: "mesa-1", mesaNumero: 1, zona: "Salón" }),
    ]);
    const usuario = userEvent.setup();

    await usuario.click(screen.getByRole("button", { name: "6" }));
    const opciones = Array.from(
      screen.getByLabelText(/^Mesa/).querySelectorAll("option"),
    ).map((opcion) => opcion.value);
    expect(opciones).not.toContain("mesa-1");

    await usuario.click(screen.getByRole("button", { name: "Guardar cambios" }));
    expect(screen.getAllByText("Elige una mesa").length).toBeGreaterThan(0);
    expect(estadoReservasGuardado().reservas[0].personas).toBe(2);
  });
});

describe("Detalle de reserva", () => {
  it("muestra los datos, las notas y el historial", () => {
    montar("/panel/reservas/HRK-9001", [reserva()]);

    expect(
      screen.getByRole("heading", { name: "Reserva HRK-9001" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Lucía Ramírez")).toBeInTheDocument();
    expect(screen.getByText("Mesa 4 · Salón")).toBeInTheDocument();
    expect(
      screen.getByText("Cumpleaños: traer postre y una vela."),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Confirmada por WhatsApp al cliente"),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Enviar WhatsApp" })).toHaveAttribute(
      "href",
      "https://wa.me/51987654321",
    );
  });

  it("cancela con el modal, actualiza el estado y avisa", async () => {
    montar("/panel/reservas/HRK-9001", [reserva()]);
    const usuario = userEvent.setup();

    await usuario.click(
      screen.getAllByRole("button", { name: "Cancelar reserva" })[0],
    );
    expect(screen.getByText("¿Cancelar esta reserva?")).toBeInTheDocument();

    await usuario.click(
      screen.getByRole("button", { name: "Sí, cancelar reserva" }),
    );

    expect(screen.getAllByText("Reserva cancelada").length).toBeGreaterThan(0);
    await waitFor(() => {
      expect(estadoReservasGuardado().reservas[0].estado).toBe("cancelada");
    });
  });

  it("confirma una reserva pendiente y muestra el aviso", async () => {
    montar("/panel/reservas/HRK-9001", [reserva({ estado: "por-confirmar" })]);
    const usuario = userEvent.setup();

    await usuario.click(screen.getByRole("button", { name: "Confirmar reserva" }));

    expect(screen.getAllByText("Reserva confirmada").length).toBeGreaterThan(0);
    await waitFor(() => {
      expect(estadoReservasGuardado().reservas[0].estado).toBe("confirmada");
    });
  });

  it("marca no asistió una reserva confirmada", async () => {
    montar("/panel/reservas/HRK-9001", [reserva()]);
    const usuario = userEvent.setup();

    await usuario.click(screen.getByRole("button", { name: "Marcar no asistió" }));

    expect(
      screen.getAllByText("Reserva marcada como no asistió").length,
    ).toBeGreaterThan(0);
    await waitFor(() => {
      expect(estadoReservasGuardado().reservas[0].estado).toBe("no-show");
    });
  });

  it("avisa cuando el folio no existe", () => {
    montar("/panel/reservas/HRK-9999", [reserva()]);

    expect(screen.getByText("No encontramos esa reserva")).toBeInTheDocument();
    expect(screen.queryByText("Reserva HRK-9001")).not.toBeInTheDocument();
  });
});
