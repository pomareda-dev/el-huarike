import { describe, expect, it } from "vitest";

import {
  mesasCompatiblesPanel,
  moverMes,
  paginar,
  tituloMes,
  validarFormularioReservaPanel,
} from "./panel";
import { hoyISO } from "./horario";

describe("paginación", () => {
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
});

describe("navegación del calendario", () => {
  it("mueve el mes y escribe su título", () => {
    expect(moverMes({ anio: 2024, mes: 11 }, 1)).toEqual({ anio: 2025, mes: 0 });
    expect(moverMes({ anio: 2024, mes: 0 }, -1)).toEqual({ anio: 2023, mes: 11 });
    expect(tituloMes(2024, 9)).toBe("Octubre 2024");
  });
});

describe("formulario de reserva del panel", () => {
  const hoy = hoyISO();
  const datos = {
    nombre: "Lucía Ramírez",
    correo: "lucia.ramirez@correo.pe",
    telefono: "+51 987 654 321",
    fecha: hoy,
    hora: "20:00",
    personas: 4,
    mesaId: 4,
  };

  it("acepta una reserva válida y rechaza un teléfono mal escrito", () => {
    expect(validarFormularioReservaPanel(datos)).toEqual({});
    expect(validarFormularioReservaPanel({ ...datos, telefono: "123" }).telefono).toBe(
      "El teléfono debe tener 9 dígitos",
    );
  });

  it("exige correo, fecha, hora, personas y mesa", () => {
    expect(validarFormularioReservaPanel({ ...datos, correo: "lucia" }).correo).toBe(
      "Escribe un correo válido para la confirmación",
    );
    const sinFecha = validarFormularioReservaPanel({ ...datos, fecha: "" });
    expect(sinFecha.fecha).toBe("Elige la fecha de la reserva");
    const sinMesa = validarFormularioReservaPanel({ ...datos, mesaId: "" });
    expect(sinMesa.mesaId).toBe("Elige una mesa");
  });

  it("ofrece solo mesas activas y con capacidad para el grupo", () => {
    const opciones = mesasCompatiblesPanel(
      [
        { id: 4, numero: 4, zona: "Salón", capacidad: 4, activa: true },
        { id: 6, numero: 6, zona: "Salón", capacidad: 6, activa: false },
        { id: 1, numero: 1, zona: "Salón", capacidad: 2, activa: true },
        { id: 9, numero: 9, zona: "Salón", capacidad: 2, activa: true },
      ],
      4,
    );
    expect(opciones.map((mesa) => mesa.id)).toEqual([4]);
    expect(mesasCompatiblesPanel(opciones, 2).map((mesa) => mesa.id)).toEqual([4]);
  });
});
