import { describe, expect, it } from "vitest";
import { fotoUrl } from "./foto.js";

const ORIGEN = "https://huarike-api.pomareda.dev";

describe("fotoUrl", () => {
  it("prefija el origen del API a una ruta relativa", () => {
    expect(fotoUrl("storage/platos/abc.jpg")).toBe(`${ORIGEN}/storage/platos/abc.jpg`);
  });

  it("no duplica barras si la ruta trae barra inicial", () => {
    expect(fotoUrl("/storage/platos/abc.jpg")).toBe(`${ORIGEN}/storage/platos/abc.jpg`);
  });

  it("devuelve cadena vacía para rutas vacías (Photo muestra su placeholder)", () => {
    expect(fotoUrl("")).toBe("");
    expect(fotoUrl(null)).toBe("");
    expect(fotoUrl(undefined)).toBe("");
    expect(fotoUrl("   ")).toBe("");
  });

  it("respeta rutas absolutas y data: sin reescribirlas", () => {
    expect(fotoUrl("https://cdn.ejemplo.com/foto.jpg")).toBe("https://cdn.ejemplo.com/foto.jpg");
    expect(fotoUrl("data:image/png;base64,AAA")).toBe("data:image/png;base64,AAA");
  });
});
