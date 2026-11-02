import { describe, expect, it } from "vitest";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { hoyISO } from "@/lib/horario";
import { cuentaAdmin, estadoMesasGuardado, renderPanel, reservasPanel } from "@/test/renderPanel";
import { Mesas } from "./Mesas";

const montar = (reservas = []) =>
  renderPanel(<Mesas />, {
    route: "/panel/mesas",
    cuenta: cuentaAdmin(),
    reservas: reservasPanel(reservas),
  });

const tarjeta = (numero) =>
  screen.getByRole("heading", { name: `Mesa ${numero}` }).closest("article");

const reservaEnCurso = () => {
  const ahora = new Date();
  const inicio = new Date(ahora.getTime() - 30 * 60 * 1000);
  const hora = `${String(inicio.getHours()).padStart(2, "0")}:${String(inicio.getMinutes()).padStart(2, "0")}`;
  const libre = new Date(inicio.getTime() + 90 * 60 * 1000);
  return {
    hora,
    libre: `${String(libre.getHours()).padStart(2, "0")}:${String(libre.getMinutes()).padStart(2, "0")}`,
  };
};

describe("Mesas del panel", () => {
  it("muestra las 12 mesas, el resumen y el contador por zona", async () => {
    montar();

    expect(screen.getAllByRole("heading", { level: 2 })).toHaveLength(12);
    expect(screen.getByText("12 mesas · 38 asientos · 0 inactivas")).toBeInTheDocument();

    await userEvent.setup().click(screen.getByRole("button", { name: "Terraza" }));
    expect(screen.getByText("5 de 12 mesas")).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Mesa 1" })).not.toBeInTheDocument();
  });

  it("desactiva una mesa y la saca del flujo de reservas", async () => {
    montar();
    const usuario = userEvent.setup();

    await usuario.click(
      screen.getByRole("switch", { name: "Recibe reservas de la mesa 2" }),
    );

    expect(within(tarjeta(2)).getByText("Inactiva")).toBeInTheDocument();
    await waitFor(() => {
      expect(
        estadoMesasGuardado().mesas.find((mesa) => mesa.id === "mesa-2").activa,
      ).toBe(false);
    });
  });

  it("agrega una mesa con el siguiente número y la zona elegida", async () => {
    montar();
    const usuario = userEvent.setup();

    await usuario.click(screen.getByRole("button", { name: "Agregar mesa" }));
    const dialogo = within(screen.getByRole("dialog"));
    await usuario.selectOptions(dialogo.getByLabelText("Zona"), "Terraza");
    await usuario.clear(dialogo.getByLabelText("Capacidad"));
    await usuario.type(dialogo.getByLabelText("Capacidad"), "4");
    await usuario.click(dialogo.getByRole("button", { name: "Agregar mesa" }));

    await waitFor(() => {
      const mesa = estadoMesasGuardado().mesas.at(-1);
      expect(mesa).toMatchObject({
        numero: 13,
        zona: "Terraza",
        capacidad: 4,
        activa: true,
      });
    });
    expect(screen.getByRole("heading", { name: "Mesa 13" })).toBeInTheDocument();
  });

  it("no agrega una mesa con capacidad fuera de rango", async () => {
    montar();
    const usuario = userEvent.setup();

    await usuario.click(screen.getByRole("button", { name: "Agregar mesa" }));
    const dialogo = within(screen.getByRole("dialog"));
    await usuario.clear(dialogo.getByLabelText("Capacidad"));
    await usuario.type(dialogo.getByLabelText("Capacidad"), "99");
    await usuario.click(dialogo.getByRole("button", { name: "Agregar mesa" }));

    expect(
      dialogo.getByText("La capacidad debe ser un número entre 1 y 8"),
    ).toBeInTheDocument();
    expect(estadoMesasGuardado().mesas).toHaveLength(12);
    expect(screen.getAllByRole("heading", { level: 2 })).toHaveLength(12);
  });

  it("edita la capacidad de una mesa", async () => {
    montar();
    const usuario = userEvent.setup();

    await usuario.click(screen.getAllByRole("button", { name: "Editar" })[0]);
    const dialogo = within(screen.getByRole("dialog"));
    await usuario.clear(dialogo.getByLabelText("Capacidad"));
    await usuario.type(dialogo.getByLabelText("Capacidad"), "5");
    await usuario.click(dialogo.getByRole("button", { name: "Guardar cambios" }));

    await waitFor(() => {
      expect(
        estadoMesasGuardado().mesas.find((mesa) => mesa.id === "mesa-1").capacidad,
      ).toBe(5);
    });
    expect(within(tarjeta(1)).getByText("Salón · 5 asientos")).toBeInTheDocument();
  });

  it("muestra la reserva en curso de una mesa", () => {
    const { hora, libre } = reservaEnCurso();
    montar([
      {
        folio: "HRK-9001",
        correo: "lucia.ramirez@correo.pe",
        nombre: "Lucía Ramírez",
        telefono: "+51 987 654 321",
        fecha: hoyISO(),
        hora,
        personas: 4,
        mesaId: "mesa-4",
        mesaNumero: 4,
        zona: "Salón",
        estado: "confirmada",
      },
    ]);

    expect(
      within(tarjeta(4)).getByText(`Ocupada ahora · libre ${libre}`),
    ).toBeInTheDocument();
  });
});
