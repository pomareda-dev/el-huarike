import { describe, expect, it } from "vitest";

import {
  DURACION_MINUTOS,
  MESAS,
  TOTAL_ASIENTOS,
  TOTAL_MESAS,
  TURNOS_RESERVA,
  construirReserva,
  descripcionMesa,
  estadoSlot,
  hayConflicto,
  horaConTurno,
  mesaSimuladaOcupada,
  mesasLibres,
  ordenarReservas,
  puedeCancelar,
  reservaEsPasada,
  reservasDeEjemplo,
  reservasProximas,
  siguienteFolio,
  slotsDisponibles,
  soles,
  totalPreorden,
} from "./reservas";

const FECHA = "2024-10-24";
const HORA = "20:00";

/** Reserva mínima para las pruebas de conflicto. */
const reserva = (cambios = {}) => ({
  folio: "HRK-2481",
  correo: "lucia.ramirez@correo.pe",
  nombre: "Lucía Ramírez",
  telefono: "987654321",
  fecha: FECHA,
  hora: HORA,
  personas: 4,
  mesaId: "mesa-4",
  mesaNumero: 4,
  zona: "Salón",
  estado: "confirmada",
  ...cambios,
});

const borrador = (cambios = {}) => ({
  fecha: FECHA,
  hora: HORA,
  personas: 4,
  mesaId: "mesa-4",
  ...cambios,
});

describe("inventario de mesas", () => {
  it("son las 12 mesas y 38 asientos que anuncia el prototipo", () => {
    expect(TOTAL_MESAS).toBe(12);
    expect(TOTAL_ASIENTOS).toBe(38);
    expect(MESAS[0]).toEqual({ id: "mesa-1", numero: 1, zona: "Salón", capacidad: 2 });
  });
});

describe("hayConflicto", () => {
  it("detecta el doble uso de la misma mesa dentro de los 90 minutos", () => {
    expect(
      hayConflicto({
        fechaISO: FECHA,
        hora: "20:30",
        mesaId: "mesa-4",
        reservas: [reserva()],
      }),
    ).toBe(true);
  });

  it("no considera conflicto 90 minutos después del inicio", () => {
    expect(
      hayConflicto({
        fechaISO: FECHA,
        hora: "21:30",
        mesaId: "mesa-4",
        reservas: [reserva()],
      }),
    ).toBe(false);
  });

  it("no compara mesas distintas ni fechas distintas", () => {
    expect(
      hayConflicto({
        fechaISO: FECHA,
        hora: HORA,
        mesaId: "mesa-5",
        reservas: [reserva()],
      }),
    ).toBe(false);
    expect(
      hayConflicto({
        fechaISO: "2024-10-25",
        hora: HORA,
        mesaId: "mesa-4",
        reservas: [reserva()],
      }),
    ).toBe(false);
  });

  it("ignora reservas canceladas, que liberan la mesa", () => {
    expect(
      hayConflicto({
        fechaISO: FECHA,
        hora: HORA,
        mesaId: "mesa-4",
        reservas: [reserva({ estado: "cancelada" })],
      }),
    ).toBe(false);
  });
});

describe("mesasLibres", () => {
  it("no ofrece mesas con menos capacidad que el grupo", () => {
    const libres = mesasLibres({ fechaISO: FECHA, hora: HORA, personas: 6 });

    expect(libres.every((mesa) => mesa.capacidad >= 6)).toBe(true);
    expect(libres.map((mesa) => mesa.capacidad >= 6).every(Boolean)).toBe(true);
  });

  it("quita las mesas que la simulación ya tiene ocupadas", () => {
    const ocupada = MESAS.find((mesa) => mesaSimuladaOcupada(FECHA, HORA, mesa.id));
    const libre = MESAS.find((mesa) => !mesaSimuladaOcupada(FECHA, HORA, mesa.id));

    const libres = mesasLibres({ fechaISO: FECHA, hora: HORA, personas: 2 });

    if (ocupada) expect(libres).not.toContainEqual(ocupada);
    if (libre) expect(libres).toContainEqual(libre);
  });

  it("quita la mesa que ya tiene una reserva superpuesta", () => {
    const libres = mesasLibres({
      fechaISO: FECHA,
      hora: "20:30",
      personas: 4,
      reservas: [reserva()],
    });

    expect(libres).not.toContainEqual(MESAS.find((mesa) => mesa.id === "mesa-4"));
  });
});

describe("estadoSlot", () => {
  /** Franja con más mesas libres del día, para probar los umbrales. */
  const horaHolgada = () => {
    const horas = TURNOS_RESERVA.flatMap((turno) => turno.slots);
    return horas.reduce((mejor, hora) =>
      mesasLibres({ fechaISO: FECHA, hora, personas: 4 }).length >
      mesasLibres({ fechaISO: FECHA, hora: mejor, personas: 4 }).length
        ? hora
        : mejor,
    );
  };

  /** Ocupa con reservas reales todas las mesas libres menos `deja`. */
  const ocuparDejando = (deja, hora = horaHolgada()) => {
    const libres = mesasLibres({ fechaISO: FECHA, hora, personas: 4 });
    return libres
      .slice(deja)
      .map((mesa, indice) =>
        reserva({
          hora,
          mesaId: mesa.id,
          mesaNumero: mesa.numero,
          folio: `HRK-20${indice}`,
        }),
      );
  };

  it("marca ocupado cuando no queda ninguna mesa para el grupo", () => {
    expect(
      estadoSlot({
        fechaISO: FECHA,
        hora: horaHolgada(),
        personas: 4,
        reservas: ocuparDejando(0),
      }),
    ).toBe("ocupado");
  });

  it("marca alta demanda cuando quedan una o dos mesas", () => {
    expect(
      estadoSlot({
        fechaISO: FECHA,
        hora: horaHolgada(),
        personas: 4,
        reservas: ocuparDejando(2),
      }),
    ).toBe("alta-demanda");
  });

  it("marca disponible cuando quedan tres mesas o más", () => {
    expect(
      estadoSlot({
        fechaISO: FECHA,
        hora: horaHolgada(),
        personas: 4,
        reservas: ocuparDejando(3),
      }),
    ).toBe("disponible");
  });

  it("no ofrece ninguna franja a un grupo mayor que la mesa más grande", () => {
    expect(slotsDisponibles({ fechaISO: FECHA, personas: 7 })).toEqual([]);
  });
});

describe("slotsDisponibles", () => {
  it("descarta las franjas sin mesas para el grupo", () => {
    const libres = slotsDisponibles({ fechaISO: FECHA, personas: 4 });

    expect(libres.every((hora) => typeof hora === "string")).toBe(true);
    libres.forEach((hora) => {
      expect(estadoSlot({ fechaISO: FECHA, hora, personas: 4 })).not.toBe("ocupado");
    });
  });
});

describe("siguienteFolio y construirReserva", () => {
  it("arranca en HRK-2481 y sigue desde el mayor", () => {
    expect(siguienteFolio([])).toBe("HRK-2481");
    expect(siguienteFolio([{ folio: "HRK-2481" }, { folio: "HRK-2490" }])).toBe(
      "HRK-2491",
    );
  });

  it("arma la reserva con folio, mesa y subtotal de la preorden", () => {
    const nueva = construirReserva({
      correo: "lucia.ramirez@correo.pe",
      nombre: "Lucía Ramírez",
      telefono: "987654321",
      platos: [
        { id: "cebiche-clasico", nombre: "Cebiche clásico", precio: 45, cantidad: 2 },
        { id: "causa-crocante", nombre: "Causa crocante", precio: 32, cantidad: 1 },
      ],
      borrador: borrador(),
      reservas: [reserva()],
    });

    expect(nueva.folio).toBe("HRK-2482");
    expect(nueva.mesaNumero).toBe(4);
    expect(nueva.zona).toBe("Salón");
    expect(nueva.subtotal).toBe(122);
    expect(nueva.estado).toBe("confirmada");
  });

  it("deja la lista de espera sin mesa asignada", () => {
    const espera = construirReserva({
      correo: "lucia.ramirez@correo.pe",
      nombre: "Lucía Ramírez",
      telefono: "987654321",
      borrador: borrador({ mesaId: null }),
      estado: "lista-espera",
    });

    expect(espera.mesaId).toBeNull();
    expect(espera.estado).toBe("lista-espera");
    expect(descripcionMesa(espera)).toBe("Lista de espera · sin mesa asignada");
  });
});

describe("puedeCancelar", () => {
  const ahora = new Date(2024, 9, 24, 12, 0);

  it("permite cancelar más de 2 horas antes del turno", () => {
    expect(puedeCancelar(reserva({ hora: "20:00" }), ahora)).toBe(true);
  });

  it("no permite cancelar dentro de las 2 horas previas", () => {
    expect(puedeCancelar(reserva({ hora: "13:00" }), ahora)).toBe(false);
  });

  it("no permite cancelar una reserva pasada ni una ya cancelada", () => {
    expect(puedeCancelar(reserva({ hora: "11:00" }), ahora)).toBe(false);
    expect(puedeCancelar(reserva({ estado: "cancelada" }), ahora)).toBe(false);
  });
});

describe("reservaEsPasada", () => {
  it("considera pasada una reserva terminada y no una próxima", () => {
    const ahora = new Date(2024, 9, 24, 22, 0);

    expect(reservaEsPasada(reserva({ hora: "20:00" }), ahora)).toBe(true);
    expect(
      reservaEsPasada(reserva({ fecha: "2024-10-25", hora: "20:00" }), ahora),
    ).toBe(false);
    expect(reservaEsPasada(reserva({ estado: "finalizada" }), ahora)).toBe(true);
  });
});

describe("ordenarReservas y reservasProximas", () => {
  const ahora = new Date(2024, 9, 24, 10, 0);
  const lista = [
    reserva({ folio: "HRK-2402", fecha: "2024-10-20", estado: "finalizada" }),
    reserva({ folio: "HRK-2401", fecha: "2024-10-26", hora: "13:00" }),
    reserva({ folio: "HRK-2403", fecha: "2024-10-25", hora: "20:00" }),
    reserva({ folio: "HRK-2404", correo: "otra@correo.pe" }),
  ];

  it("deja las próximas primero y las pasadas al final", () => {
    const orden = ordenarReservas(lista, ahora).map((item) => item.folio);

    expect(orden).toEqual(["HRK-2404", "HRK-2403", "HRK-2401", "HRK-2402"]);
  });

  it("filtra por la cuenta de la sesión y descarta las pasadas", () => {
    const proximas = reservasProximas(lista, "lucia.ramirez@correo.pe", ahora);

    expect(proximas.map((item) => item.folio)).toEqual(["HRK-2403", "HRK-2401"]);
  });

  it("deja fuera las reservas canceladas", () => {
    const conCancelada = [
      ...lista,
      reserva({ folio: "HRK-2405", fecha: "2024-10-27", estado: "cancelada" }),
    ];

    const proximas = reservasProximas(conCancelada, "lucia.ramirez@correo.pe", ahora);

    expect(proximas.map((item) => item.folio)).toEqual(["HRK-2403", "HRK-2401"]);
  });
});

describe("reservasDeEjemplo", () => {
  it("siembra dos próximas y una pasada relativas a hoy", () => {
    const ahora = new Date(2024, 9, 24, 10, 0);
    const sembradas = reservasDeEjemplo({
      correo: "lucia.ramirez@correo.pe",
      nombre: "Lucía Ramírez",
      telefono: "987654321",
      ahora,
    });

    expect(sembradas).toHaveLength(3);
    expect(sembradas.filter((item) => reservaEsPasada(item, ahora))).toHaveLength(1);
    expect(reservasProximas(sembradas, "lucia.ramirez@correo.pe", ahora)).toHaveLength(2);
    expect(new Set(sembradas.map((item) => item.folio)).size).toBe(3);
  });
});

describe("preorden y textos", () => {
  it("suma porciones y subtotal", () => {
    expect(
      totalPreorden([
        { precio: 45, cantidad: 2 },
        { precio: 32, cantidad: 1 },
      ]),
    ).toEqual({ porciones: 3, subtotal: 122 });
    expect(totalPreorden([])).toEqual({ porciones: 0, subtotal: 0 });
  });

  it("describe la mesa con zona y personas", () => {
    expect(descripcionMesa(reserva())).toBe("Mesa 4 · Salón · 4 personas");
    expect(descripcionMesa(reserva({ personas: 1 }))).toBe(
      "Mesa 4 · Salón · 1 persona",
    );
  });

  it("pega el turno a la hora y formatea soles", () => {
    expect(horaConTurno("20:00")).toBe("20:00 · turno cena");
    expect(horaConTurno("13:00")).toBe("13:00 · turno almuerzo");
    expect(soles(97)).toBe("S/ 97");
    expect(soles(45.5)).toBe("S/ 45.50");
  });

  it("la duración de la reserva es la que anuncia el resumen", () => {
    expect(DURACION_MINUTOS).toBe(90);
  });
});
