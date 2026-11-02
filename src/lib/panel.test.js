import { describe, expect, it } from "vitest";

import {
  calendarioDelMes,
  calendarioSemana,
  csvDeReservas,
  estadoFranjaPanel,
  filtrarReservas,
  filtrarUsuarios,
  metricasDelDia,
  mesasParaReserva,
  moverMes,
  ocupacionDia,
  ocupacionFranja,
  ocupacionTurno,
  paginar,
  puedeDesactivar,
  puedeQuitarAdmin,
  resumenReservas,
  resumenUsuarios,
  tituloMes,
  validarReservaAdmin,
} from "./panel";
import { MESAS } from "./reservas";

const mesas = MESAS.map((mesa) => ({ ...mesa, activa: true }));

const reserva = (cambios = {}) => ({
  folio: "HRK-9001",
  correo: "lucia.ramirez@correo.pe",
  nombre: "Lucía Ramírez",
  telefono: "+51 987 654 321",
  fecha: "2024-10-24",
  hora: "20:00",
  personas: 4,
  mesaId: "mesa-4",
  mesaNumero: 4,
  zona: "Salón",
  estado: "confirmada",
  ...cambios,
});

const cuenta = (cambios = {}) => ({
  correo: "lucia.ramirez@correo.pe",
  nombre: "Lucía Ramírez",
  clave: "x",
  rol: "cliente",
  activa: true,
  creadoEn: "2024-10-24T10:00:00.000Z",
  ...cambios,
});

describe("filtrarReservas", () => {
  const reservas = [
    reserva({ folio: "HRK-1", hora: "12:30", estado: "confirmada" }),
    reserva({
      folio: "HRK-2",
      nombre: "Jorge Mendoza",
      hora: "20:30",
      estado: "por-confirmar",
      mesaNumero: 7,
      mesaId: "mesa-7",
      zona: "Terraza",
    }),
    reserva({ folio: "HRK-3", nombre: "Rosa Ttito", hora: "21:00", estado: "cancelada" }),
  ];

  it("agrupa «pendiente» con por-confirmar y lista de espera", () => {
    expect(filtrarReservas(reservas, { estado: "pendiente" })).toHaveLength(1);
    expect(filtrarReservas(reservas, { estado: "pendiente" })[0].folio).toBe("HRK-2");
  });

  it("filtra por turno y por texto sin tildes", () => {
    expect(filtrarReservas(reservas, { turno: "almuerzo" })).toHaveLength(1);
    expect(filtrarReservas(reservas, { texto: "lucia" })[0].folio).toBe("HRK-1");
    expect(filtrarReservas(reservas, { texto: "mesa 7" })[0].folio).toBe("HRK-2");
  });

  it("respeta la fecha y ordena por hora", () => {
    const otroDia = reserva({ folio: "HRK-4", fecha: "2024-10-25", hora: "19:00" });
    const resultado = filtrarReservas([...reservas, otroDia], { fecha: "2024-10-24" });
    expect(resultado.map((item) => item.folio)).toEqual(["HRK-1", "HRK-2", "HRK-3"]);
  });
});

describe("paginación y resumen", () => {
  it("pagina y acota la página pedida", () => {
    const items = Array.from({ length: 13 }, (_, indice) => indice + 1);
    const primera = paginar(items, { pagina: 1, porPagina: 6 });
    expect(primera.items).toHaveLength(6);
    expect(primera.totalPaginas).toBe(3);
    expect(primera.desde).toBe(1);
    expect(primera.hasta).toBe(6);

    const ultima = paginar(items, { pagina: 9, porPagina: 6 });
    expect(ultima.pagina).toBe(3);
    expect(ultima.items).toEqual([13]);
  });

  it("suma reservas y personas del pie", () => {
    expect(
      resumenReservas([reserva({ personas: 4 }), reserva({ folio: "HRK-2", personas: 2 })]),
    ).toEqual({ reservas: 2, personas: 6 });
  });
});

describe("ocupación", () => {
  it("cuenta la reserva real una sola vez y respeta las mesas activas", () => {
    const unaReserva = [reserva({ hora: "20:00" })];
    const completa = ocupacionFranja({
      fechaISO: "2024-10-24",
      hora: "20:00",
      reservas: unaReserva,
      mesas,
    });
    const conInactiva = ocupacionFranja({
      fechaISO: "2024-10-24",
      hora: "20:00",
      reservas: unaReserva,
      mesas: mesas.map((mesa) =>
        mesa.id === "mesa-5" ? { ...mesa, activa: false } : mesa,
      ),
    });

    expect(completa.total).toBe(12);
    expect(conInactiva.total).toBe(11);
    expect(completa.ocupadas).toBeGreaterThanOrEqual(1);
    expect(completa.porcentaje).toBe(Math.round((completa.ocupadas / 12) * 100));
  });

  it("calcula el turno y el promedio del día entre 0 y 100", () => {
    const turno = ocupacionTurno({
      fechaISO: "2024-10-24",
      turnoId: "cena",
      reservas: [reserva()],
      mesas,
    });
    const dia = ocupacionDia({
      fechaISO: "2024-10-24",
      reservas: [reserva()],
      mesas,
    });

    expect(turno.capacidad).toBe(12 * 6);
    expect(dia.almuerzo).toBeGreaterThanOrEqual(0);
    expect(dia.cena).toBeGreaterThanOrEqual(0);
    expect(dia.promedio).toBeGreaterThanOrEqual(0);
    expect(dia.promedio).toBeLessThanOrEqual(100);
  });

  it("marca libre, alta demanda u ocupado según las mesas libres", () => {
    const todasReservadas = mesas.map((mesa, indice) =>
      reserva({
        folio: `HRK-${100 + indice}`,
        mesaId: mesa.id,
        mesaNumero: mesa.numero,
        hora: "20:00",
        estado: "confirmada",
      }),
    );
    expect(
      estadoFranjaPanel({
        fechaISO: "2024-10-24",
        hora: "20:00",
        reservas: todasReservadas,
        mesas,
      }).estado,
    ).toBe("ocupado");

    const sinReservas = estadoFranjaPanel({
      fechaISO: "2024-10-24",
      hora: "12:00",
      reservas: [],
      mesas,
    });
    expect(["libre", "alta-demanda"]).toContain(sinReservas.estado);
  });
});

describe("calendario", () => {
  it("devuelve 42 celdas que empiezan el lunes y marcan el mes visible", () => {
    const celdas = calendarioDelMes({
      anio: 2024,
      mes: 9,
      reservas: [reserva()],
      mesas,
      hoy: "2024-10-24",
    });

    expect(celdas).toHaveLength(42);
    expect(new Date(`${celdas[0].fechaISO}T00:00:00`).getDay()).toBe(1);
    expect(celdas.filter((celda) => celda.delMes)).toHaveLength(31);
    const hoy = celdas.find((celda) => celda.fechaISO === "2024-10-24");
    expect(hoy.esHoy).toBe(true);
    expect(hoy.reservas).toBe(1);
    expect(hoy.pasado).toBe(false);
  });

  it("mueve el mes y arma la semana del día", () => {
    expect(moverMes({ anio: 2024, mes: 11 }, 1)).toEqual({ anio: 2025, mes: 0 });
    expect(tituloMes(2024, 9)).toBe("Octubre 2024");

    const semana = calendarioSemana({
      fechaISO: "2024-10-24",
      reservas: [],
      mesas,
      hoy: "2024-10-24",
    });
    expect(semana).toHaveLength(7);
    expect(semana[0].fechaISO).toBe("2024-10-21");
    expect(semana[3].fechaISO).toBe("2024-10-24");
  });
});

describe("métricas del día", () => {
  it("cuenta reservas, comensales, no-show y el delta contra ayer", () => {
    const reservas = [
      reserva({ folio: "HRK-1", fecha: "2024-10-24", estado: "confirmada", personas: 4 }),
      reserva({ folio: "HRK-2", fecha: "2024-10-24", estado: "por-confirmar", personas: 2 }),
      reserva({ folio: "HRK-3", fecha: "2024-10-24", estado: "cancelada", personas: 6 }),
      reserva({ folio: "HRK-4", fecha: "2024-10-24", estado: "no-show", personas: 2 }),
      reserva({ folio: "HRK-5", fecha: "2024-10-23", estado: "confirmada", personas: 4 }),
    ];

    const metricas = metricasDelDia({
      fechaISO: "2024-10-24",
      reservas,
      mesas,
      ahora: new Date("2024-10-24T12:00:00"),
    });

    expect(metricas.reservas).toBe(4);
    expect(metricas.comensales).toBe(6);
    expect(metricas.noShow).toBe(2);
    expect(metricas.porcentajeNoShow).toBe(50);
    expect(metricas.ayer).toBe(1);
    expect(metricas.delta).toBe(3);
  });
});

describe("usuarios", () => {
  const cuentas = [
    cuenta({ correo: "ana.quispe@elhuarike.pe", nombre: "Ana Quispe", rol: "admin" }),
    cuenta({ correo: "lucia.ramirez@correo.pe", nombre: "Lucía Ramírez" }),
    cuenta({
      correo: "maria.fernandez@correo.com",
      nombre: "María Fernández",
      activa: false,
    }),
  ];

  it("resume y filtra por rol, estado y texto", () => {
    expect(resumenUsuarios(cuentas)).toEqual({
      total: 3,
      administradores: 1,
      inactivas: 1,
    });
    expect(filtrarUsuarios(cuentas, { rol: "admin" })).toHaveLength(1);
    expect(filtrarUsuarios(cuentas, { estado: "inactivas" })[0].correo).toBe(
      "maria.fernandez@correo.com",
    );
    expect(filtrarUsuarios(cuentas, { texto: "lucia" })).toHaveLength(1);
  });

  it("no deja desactivar la propia cuenta ni quedarse sin administradores", () => {
    expect(
      puedeDesactivar(cuentas, "ana.quispe@elhuarike.pe", {
        correo: "ana.quispe@elhuarike.pe",
      }).permitido,
    ).toBe(false);
    expect(puedeDesactivar(cuentas, "ana.quispe@elhuarike.pe").permitido).toBe(false);
    expect(puedeQuitarAdmin(cuentas, "ana.quispe@elhuarike.pe").permitido).toBe(false);

    const dosAdmins = [
      ...cuentas,
      cuenta({ correo: "jorge@elhuarike.pe", rol: "admin" }),
    ];
    expect(puedeDesactivar(dosAdmins, "ana.quispe@elhuarike.pe").permitido).toBe(true);
    expect(puedeQuitarAdmin(dosAdmins, "ana.quispe@elhuarike.pe").permitido).toBe(true);
  });
});

describe("formulario de reserva del panel", () => {
  const datos = {
    nombre: "Lucía Ramírez",
    telefono: "+51 987 654 321",
    fecha: "2024-10-24",
    hora: "20:00",
    personas: 4,
    mesaId: "mesa-4",
  };
  const ahora = new Date("2024-10-24T12:00:00");

  it("acepta una reserva válida y rechaza un teléfono mal escrito", () => {
    expect(
      validarReservaAdmin(datos, { reservas: [], mesas, ahora }),
    ).toEqual({});
    expect(
      validarReservaAdmin(
        { ...datos, telefono: "123" },
        { reservas: [], mesas, ahora },
      ).telefono,
    ).toBe("El teléfono debe tener 9 dígitos");
  });

  it("detecta el choque de mesa y la capacidad insuficiente", () => {
    const choque = validarReservaAdmin(datos, {
      reservas: [reserva({ hora: "19:30" })],
      mesas,
      ahora,
    });
    expect(choque.mesaId).toBe("Esa mesa ya está ocupada en esa franja");

    const capacidad = validarReservaAdmin(
      { ...datos, personas: 6, mesaId: "mesa-1" },
      { reservas: [], mesas, ahora },
    );
    expect(capacidad.mesaId).toBe("La mesa no tiene capacidad para ese grupo");
  });

  it("ofrece solo mesas activas, con capacidad y sin choque", () => {
    const opciones = mesasParaReserva({
      fechaISO: "2024-10-24",
      hora: "19:30",
      personas: 4,
      reservas: [reserva({ hora: "20:00" })],
      mesas: mesas.map((mesa) =>
        mesa.id === "mesa-6" ? { ...mesa, activa: false } : mesa,
      ),
    });
    expect(opciones.some((mesa) => mesa.id === "mesa-4")).toBe(false);
    expect(opciones.some((mesa) => mesa.id === "mesa-6")).toBe(false);
    expect(opciones.every((mesa) => mesa.capacidad >= 4)).toBe(true);
  });
});

describe("CSV", () => {
  it("incluye encabezado y escapa las comillas", () => {
    const csv = csvDeReservas([
      reserva({ nombre: 'Lucía "Lula" Ramírez' }),
    ]);
    expect(csv.split("\n")[0]).toContain('"Folio","Fecha","Hora","Cliente"');
    expect(csv).toContain('"Lucía ""Lula"" Ramírez"');
  });
});
