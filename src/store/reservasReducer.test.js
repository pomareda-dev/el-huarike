import { describe, expect, it } from "vitest";

import {
  BORRADOR_INICIAL,
  ESTADO_RESERVAS_INICIAL,
  hidratarReservas,
  reservasReducer,
} from "./reservasReducer";

const estado = () => ({
  ...ESTADO_RESERVAS_INICIAL,
  reservas: [],
  borrador: { ...BORRADOR_INICIAL },
  preorden: [],
});

const reserva = (cambios = {}) => ({
  folio: "HRK-2481",
  correo: "lucia.ramirez@correo.pe",
  nombre: "Lucía Ramírez",
  telefono: "987654321",
  fecha: "2024-10-24",
  hora: "20:00",
  personas: 4,
  mesaId: "mesa-4",
  mesaNumero: 4,
  zona: "Salón",
  estado: "confirmada",
  platos: [],
  subtotal: 0,
  ...cambios,
});

describe("borrador", () => {
  it("acota las personas al rango de mesas del local", () => {
    expect(
      reservasReducer(estado(), {
        type: "borrador/actualizar",
        payload: { personas: 99 },
      }).borrador.personas,
    ).toBe(6);

    expect(
      reservasReducer(estado(), {
        type: "borrador/actualizar",
        payload: { personas: 0 },
      }).borrador.personas,
    ).toBe(1);
  });

  it("limpia la selección y la preorden al reiniciar el flujo", () => {
    const conDatos = reservasReducer(
      reservasReducer(estado(), {
        type: "borrador/actualizar",
        payload: { hora: "20:00", mesaId: "mesa-4" },
      }),
      { type: "preorden/agregar", payload: { id: "cebiche", nombre: "Cebiche", precio: 45 } },
    );

    const limpio = reservasReducer(conDatos, { type: "borrador/limpiar" });

    expect(limpio.borrador).toEqual(BORRADOR_INICIAL);
    expect(limpio.preorden).toEqual([]);
  });
});

describe("reservas", () => {
  it("agrega una reserva nueva y no repite folios", () => {
    const una = reservasReducer(estado(), {
      type: "reserva/crear",
      payload: reserva(),
    });
    const repetida = reservasReducer(una, {
      type: "reserva/crear",
      payload: reserva(),
    });

    expect(una.reservas).toHaveLength(1);
    expect(repetida).toBe(una);
  });

  it("descarta payloads sin folio, fecha u hora", () => {
    const sinFolio = reservasReducer(estado(), {
      type: "reserva/crear",
      payload: reserva({ folio: "" }),
    });

    expect(sinFolio.reservas).toHaveLength(0);
  });

  it("cancela sin borrar la reserva y permite deshacer el alta", () => {
    const conReserva = reservasReducer(estado(), {
      type: "reserva/crear",
      payload: reserva(),
    });
    const cancelada = reservasReducer(conReserva, {
      type: "reserva/cancelar",
      payload: { folio: "HRK-2481" },
    });
    const deshecha = reservasReducer(conReserva, {
      type: "reserva/quitar",
      payload: { folio: "HRK-2481" },
    });

    expect(cancelada.reservas[0].estado).toBe("cancelada");
    expect(deshecha.reservas).toHaveLength(0);
  });

  it("siembra las reservas de ejemplo sin duplicar las que ya estaban", () => {
    const una = reservasReducer(estado(), {
      type: "reservas/sembrar",
      payload: [reserva(), reserva({ folio: "HRK-2475" })],
    });
    const dos = reservasReducer(una, {
      type: "reservas/sembrar",
      payload: [reserva(), reserva({ folio: "HRK-2475" })],
    });

    expect(una.reservas).toHaveLength(2);
    expect(dos).toBe(una);
  });
});

describe("preorden", () => {
  it("suma cantidades del mismo plato y quita uno a la vez", () => {
    const conDos = reservasReducer(
      reservasReducer(estado(), {
        type: "preorden/agregar",
        payload: { id: "cebiche", nombre: "Cebiche", precio: 45 },
      }),
      { type: "preorden/agregar", payload: { id: "cebiche", nombre: "Cebiche", precio: 45 } },
    );
    const conUno = reservasReducer(conDos, {
      type: "preorden/quitar",
      payload: { id: "cebiche" },
    });
    const vacio = reservasReducer(conUno, {
      type: "preorden/quitar",
      payload: { id: "cebiche" },
    });

    expect(conDos.preorden[0].cantidad).toBe(2);
    expect(conUno.preorden[0].cantidad).toBe(1);
    expect(vacio.preorden).toEqual([]);
  });
});

describe("hidratarReservas", () => {
  it("vuelve al estado inicial cuando lo guardado no sirve", () => {
    const hidratado = hidratarReservas(null);

    expect(hidratado.reservas).toEqual([]);
    expect(hidratado.borrador).toEqual(BORRADOR_INICIAL);
    expect(hidratado.preorden).toEqual([]);
  });

  it("descarta reservas y platos con forma inválida", () => {
    const hidratado = hidratarReservas({
      reservas: [reserva(), { folio: "HRK-1" }, reserva({ folio: "" })],
      borrador: { fecha: "2024-10-24", hora: "20:00", personas: 99, mesaId: "mesa-4" },
      preorden: [{ id: "cebiche", nombre: "Cebiche", precio: 45 }, { nombre: "sin id" }],
    });

    expect(hidratado.reservas).toHaveLength(1);
    expect(hidratado.borrador.personas).toBe(6);
    expect(hidratado.preorden).toHaveLength(1);
  });
});
