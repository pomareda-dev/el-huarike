import { describe, expect, it } from "vitest";

import {
  esFechaValida,
  estadoLocal,
  hoyISO,
  turnoDisponible,
} from "./horario";

/** Jueves 24 de octubre de 2024, la fecha que usa el prototipo. */
const jueves = (hora, minuto = 0) => new Date(2024, 9, 24, hora, minuto);

describe("estadoLocal", () => {
  it("informa abierto durante el servicio de almuerzo y a qué hora cierra", () => {
    const estado = estadoLocal(jueves(13));

    expect(estado.abierto).toBe(true);
    expect(estado.franja).toBe("almuerzos");
    expect(estado.cierraA).toBe("17:00");
    expect(estado.mensaje).toBe("Abierto ahora · cierra a las 17:00");
  });

  it("abre en desayunos desde las 8:00", () => {
    const estado = estadoLocal(jueves(8, 30));

    expect(estado.abierto).toBe(true);
    expect(estado.franja).toBe("desayunos");
  });

  it("a las 12:00 ya está en almuerzos y no en desayunos", () => {
    const estado = estadoLocal(jueves(12));

    expect(estado.abierto).toBe(true);
    expect(estado.franja).toBe("almuerzos");
  });

  it("cierra a las 17:00 en punto", () => {
    const estado = estadoLocal(jueves(17));

    expect(estado.abierto).toBe(false);
    expect(estado.cierraA).toBeNull();
  });

  it("cuando cierra, anuncia la próxima apertura del día siguiente", () => {
    const estado = estadoLocal(jueves(18));

    expect(estado.abierto).toBe(false);
    expect(estado.mensaje).toBe("Cerrado · abre el viernes a las 8:00");
    expect(estado.proximaApertura).toMatchObject({
      dia: "viernes",
      hora: "08:00",
    });
  });

  it("el lunes por la mañana espera al almuerzo, porque no hay desayunos", () => {
    const lunes = new Date(2024, 9, 21, 8, 30);

    expect(estadoLocal(lunes).mensaje).toBe(
      "Cerrado · abre el lunes a las 12:00",
    );
  });

  it("el domingo por la mañana sí sirve desayunos", () => {
    const domingo = new Date(2024, 9, 27, 9);

    expect(estadoLocal(domingo).franja).toBe("desayunos");
  });
});

describe("turnoDisponible", () => {
  it("no ofrece desayuno los lunes", () => {
    expect(turnoDisponible("desayuno", "2024-10-21")).toBe(false);
  });

  it("ofrece desayuno de martes a domingo", () => {
    expect(turnoDisponible("desayuno", "2024-10-22")).toBe(true);
    expect(turnoDisponible("desayuno", "2024-10-27")).toBe(true);
  });

  it("ofrece almuerzo cualquier día de la semana", () => {
    expect(turnoDisponible("almuerzo", "2024-10-21")).toBe(true);
    expect(turnoDisponible("almuerzo", "2024-10-27")).toBe(true);
  });

  it("responde falso ante un turno que no existe", () => {
    expect(turnoDisponible("cena", "2024-10-22")).toBe(false);
  });
});

describe("esFechaValida", () => {
  it("acepta hoy y las fechas futuras", () => {
    expect(esFechaValida("2024-10-24", jueves(10))).toBe(true);
    expect(esFechaValida("2024-10-25", jueves(10))).toBe(true);
  });

  it("rechaza el pasado y el valor vacío", () => {
    expect(esFechaValida("2024-10-23", jueves(10))).toBe(false);
    expect(esFechaValida("", jueves(10))).toBe(false);
  });
});

describe("hoyISO", () => {
  it("devuelve la fecha local en formato ISO corto", () => {
    expect(hoyISO(jueves(23, 30))).toBe("2024-10-24");
  });
});
