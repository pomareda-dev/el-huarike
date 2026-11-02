import { describe, expect, it, vi } from "vitest";

import { borrar, guardar, leer } from "./storage";

describe("storage", () => {
  it("devuelve el respaldo cuando la clave no existe", () => {
    expect(leer("sin-datos", { vacio: true })).toEqual({ vacio: true });
  });

  it("guarda y vuelve a leer un objeto sin perder su forma", () => {
    const valor = { promo: "CEBICHE2X1", mensajes: [{ id: "1" }] };

    guardar("prueba", valor);

    expect(leer("prueba", null)).toEqual(valor);
  });

  it("devuelve el respaldo cuando el contenido guardado no es JSON válido", () => {
    window.localStorage.setItem("roto", "{no-es-json");

    expect(leer("roto", { ok: false })).toEqual({ ok: false });
  });

  it("devuelve el respaldo cuando leer el almacenamiento falla", () => {
    const spy = vi
      .spyOn(Storage.prototype, "getItem")
      .mockImplementation(() => {
        throw new Error("almacenamiento bloqueado");
      });

    expect(leer("cualquiera", "respaldo")).toBe("respaldo");

    spy.mockRestore();
  });

  it("no lanza cuando guardar falla por falta de cuota", () => {
    const spy = vi
      .spyOn(Storage.prototype, "setItem")
      .mockImplementation(() => {
        throw new Error("cuota excedida");
      });

    expect(() => guardar("clave", { a: 1 })).not.toThrow();

    spy.mockRestore();
  });

  it("no lanza al borrar aunque el almacenamiento falle", () => {
    const spy = vi
      .spyOn(Storage.prototype, "removeItem")
      .mockImplementation(() => {
        throw new Error("almacenamiento bloqueado");
      });

    expect(() => borrar("clave")).not.toThrow();

    spy.mockRestore();
  });
});
