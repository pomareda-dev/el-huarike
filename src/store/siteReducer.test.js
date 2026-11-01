import { describe, expect, it } from "vitest";

import {
  ESTADO_INICIAL,
  MAXIMO_MENSAJES,
  hidratarEstado,
  siteReducer,
} from "./siteReducer";

describe("siteReducer", () => {
  it("arranca sin promo, con un borrador vacío y sin mensajes", () => {
    expect(ESTADO_INICIAL).toEqual({
      version: 1,
      promocion: null,
      borrador: { fecha: null, personas: 2, turno: null },
      mensajes: [],
    });
  });

  it("guarda y quita la promoción elegida", () => {
    const conPromo = siteReducer(ESTADO_INICIAL, {
      type: "promo/seleccionar",
      payload: { codigo: "CEBICHE2X1", nombre: "Martes de cebiche 2×1" },
    });

    expect(conPromo.promocion).toEqual({
      codigo: "CEBICHE2X1",
      nombre: "Martes de cebiche 2×1",
    });
    expect(siteReducer(conPromo, { type: "promo/quitar" }).promocion).toBeNull();
  });

  it("actualiza el borrador sin perder los otros campos", () => {
    const conFecha = siteReducer(ESTADO_INICIAL, {
      type: "borrador/actualizar",
      payload: { fecha: "2024-10-26" },
    });
    const conPersonas = siteReducer(conFecha, {
      type: "borrador/actualizar",
      payload: { personas: 4 },
    });

    expect(conPersonas.borrador).toEqual({
      fecha: "2024-10-26",
      personas: 4,
      turno: null,
    });
  });

  it("acota las personas entre 1 y 20", () => {
    const cero = siteReducer(ESTADO_INICIAL, {
      type: "borrador/actualizar",
      payload: { personas: 0 },
    });
    const multitud = siteReducer(ESTADO_INICIAL, {
      type: "borrador/actualizar",
      payload: { personas: 99 },
    });
    const texto = siteReducer(ESTADO_INICIAL, {
      type: "borrador/actualizar",
      payload: { personas: "6" },
    });

    expect(cero.borrador.personas).toBe(1);
    expect(multitud.borrador.personas).toBe(20);
    expect(texto.borrador.personas).toBe(6);
  });

  it("agrega el mensaje más reciente al principio y descarta los viejos", () => {
    let estado = ESTADO_INICIAL;
    for (let i = 1; i <= MAXIMO_MENSAJES + 2; i += 1) {
      estado = siteReducer(estado, {
        type: "mensajes/agregar",
        payload: { id: String(i), nombre: `Cliente ${i}`, motivo: "consulta" },
      });
    }

    expect(estado.mensajes).toHaveLength(MAXIMO_MENSAJES);
    expect(estado.mensajes[0].id).toBe(String(MAXIMO_MENSAJES + 2));
    expect(estado.mensajes.at(-1).id).toBe("3");
  });

  it("vacía el historial de mensajes", () => {
    const conMensaje = siteReducer(ESTADO_INICIAL, {
      type: "mensajes/agregar",
      payload: { id: "1", nombre: "Lucía", motivo: "reserva" },
    });

    expect(
      siteReducer(conMensaje, { type: "mensajes/limpiar" }).mensajes,
    ).toEqual([]);
  });

  it("devuelve el mismo estado ante una acción desconocida", () => {
    expect(siteReducer(ESTADO_INICIAL, { type: "accion/inexistente" })).toBe(
      ESTADO_INICIAL,
    );
  });
});

describe("hidratarEstado", () => {
  it("recupera un estado guardado con la forma esperada", () => {
    const guardado = {
      version: 1,
      promocion: { codigo: "CEBICHE2X1", nombre: "Martes de cebiche 2×1" },
      borrador: { fecha: "2024-10-26", personas: 4, turno: "almuerzo" },
      mensajes: [{ id: "1", nombre: "Lucía", motivo: "consulta" }],
    };

    expect(hidratarEstado(guardado)).toEqual(guardado);
  });

  it("completa los campos que falten sin descartar lo válido", () => {
    const parcial = {
      promocion: { codigo: "X", nombre: "Promo" },
      borrador: { personas: 3 },
    };

    expect(hidratarEstado(parcial)).toEqual({
      version: 1,
      promocion: { codigo: "X", nombre: "Promo" },
      borrador: { fecha: null, personas: 3, turno: null },
      mensajes: [],
    });
  });

  it("vuelve al estado inicial cuando lo guardado no tiene la forma esperada", () => {
    expect(hidratarEstado(null)).toEqual(ESTADO_INICIAL);
    expect(hidratarEstado("texto")).toEqual(ESTADO_INICIAL);
    expect(hidratarEstado([1, 2, 3])).toEqual(ESTADO_INICIAL);
    expect(hidratarEstado({ promocion: "no-es-objeto" })).toEqual(
      ESTADO_INICIAL,
    );
    expect(hidratarEstado({ mensajes: "no-es-lista" })).toEqual(ESTADO_INICIAL);
  });
});
