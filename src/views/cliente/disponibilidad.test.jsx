import { describe, expect, it } from "vitest";
import { Route, Routes } from "react-router-dom";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { hoyISO } from "@/lib/horario";
import { MESAS, TURNOS_RESERVA, mesasLibres } from "@/lib/reservas";
import {
  cuentaConSesion,
  estadoReservasGuardado,
  renderCliente,
  reservasConBorrador,
} from "@/test/renderCliente";
import { Disponibilidad } from "./Disponibilidad";
import { Preorden } from "./Preorden";

const HOY = hoyISO();

const slots = TURNOS_RESERVA.flatMap((turno) => turno.slots);

/** Reservas reales que ocupan todas las mesas en una franja. */
const ocuparTodo = (hora) =>
  MESAS.map((mesa, indice) => ({
    folio: `HRK-91${String(indice).padStart(2, "0")}`,
    correo: "lucia.ramirez@correo.pe",
    nombre: "Lucía Ramírez",
    telefono: "987654321",
    fecha: HOY,
    hora,
    personas: mesa.capacidad,
    mesaId: mesa.id,
    mesaNumero: mesa.numero,
    zona: mesa.zona,
    estado: "confirmada",
    platos: [],
    subtotal: 0,
  }));

const renderDisponibilidad = (borrador = {}, reservas = []) =>
  renderCliente(<Disponibilidad />, {
    route: "/reservar",
    cuenta: cuentaConSesion(),
    reservas: {
      ...reservasConBorrador({ fecha: HOY, ...borrador }),
      reservas,
    },
  });

describe("Disponibilidad", () => {
  it("ofrece la lista de espera cuando la franja elegida no tiene mesas", async () => {
    renderDisponibilidad({ hora: null, mesaId: null }, ocuparTodo("19:00"));
    const usuario = userEvent.setup();

    const franjaLlena = screen.getByRole("button", { name: /19:00/ });
    await usuario.click(franjaLlena);

    expect(screen.getByText("Sin mesas para 19:00")).toBeInTheDocument();
    expect(screen.getByText("Te avisamos primero")).toBeInTheDocument();

    await usuario.click(screen.getByRole("button", { name: "Avísame si se libera" }));

    await waitFor(() => {
      const { reservas } = estadoReservasGuardado();
      const espera = reservas.filter((item) => item.estado === "lista-espera");
      expect(espera).toHaveLength(1);
      expect(espera[0]).toMatchObject({ hora: "19:00", mesaId: null });
    });
  });

  it("completa el resumen al elegir una franja y una mesa libres", async () => {
    renderDisponibilidad({ hora: null, mesaId: null });
    const usuario = userEvent.setup();

    const libre = document.querySelector(".slot:not(.is-busy)");
    await usuario.click(libre);

    const botonContinuar = screen.getByRole("button", { name: "Continuar" });
    expect(botonContinuar).toBeDisabled();

    const mesa = document.querySelector(".mesa-card");
    await usuario.click(mesa);

    expect(screen.getByText("Sin conflictos")).toBeInTheDocument();
    expect(botonContinuar).toBeEnabled();
    expect(estadoReservasGuardado().borrador.mesaId).not.toBeNull();
  });

  it("no muestra mesas de 2 personas cuando el grupo es de 6", async () => {
    const franja = slots.find((hora) =>
      mesasLibres({ fechaISO: HOY, hora, personas: 2 }).some(
        (mesa) => mesa.capacidad === 2,
      ),
    );
    const mesaChica = mesasLibres({
      fechaISO: HOY,
      hora: franja,
      personas: 2,
    }).find((mesa) => mesa.capacidad === 2);

    expect(franja).toBeDefined();
    expect(mesaChica).toBeDefined();

    renderDisponibilidad({ hora: franja, personas: 2, mesaId: null });

    expect(screen.getByText(`Mesa ${mesaChica.numero}`)).toBeInTheDocument();

    const usuario = userEvent.setup();
    await usuario.selectOptions(screen.getByLabelText("Personas"), "6");

    expect(screen.queryByText(`Mesa ${mesaChica.numero}`)).not.toBeInTheDocument();
  });
});

describe("Preorden", () => {
  const renderPreorden = (borrador = {}) =>
    renderCliente(
      <Routes>
        <Route path="/reservar/platos" element={<Preorden />} />
        <Route path="/reservar" element={<h1>Disponibilidad</h1>} />
      </Routes>,
      {
        route: "/reservar/platos",
        cuenta: cuentaConSesion(),
        reservas: reservasConBorrador(borrador),
      },
    );

  it("agrega un plato al carrito y lo guarda en la preorden", async () => {
    renderPreorden();
    const usuario = userEvent.setup();

    await usuario.click(screen.getAllByRole("button", { name: "Agregar" })[0]);

    expect(screen.getByText("1 plato · 1 porción")).toBeInTheDocument();
    await waitFor(() => {
      const { preorden } = estadoReservasGuardado();
      expect(preorden).toHaveLength(1);
      expect(preorden[0].cantidad).toBe(1);
    });
  });

  it("vacía la preorden al continuar sin platos", async () => {
    renderPreorden();
    const usuario = userEvent.setup();

    await usuario.click(screen.getAllByRole("button", { name: "Agregar" })[0]);
    await usuario.click(
      screen.getByRole("button", { name: "Continuar sin preorden" }),
    );

    await waitFor(() => {
      expect(estadoReservasGuardado().preorden).toEqual([]);
    });
  });

  it("vuelve a disponibilidad cuando el borrador no tiene mesa", () => {
    renderPreorden({ mesaId: null });

    expect(
      screen.getByRole("heading", { name: "Disponibilidad", level: 1 }),
    ).toBeInTheDocument();
  });
});
