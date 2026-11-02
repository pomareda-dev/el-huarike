import { describe, expect, it } from "vitest";
import { screen } from "@testing-library/react";

import { Header } from "./Header";
import { renderConContexto } from "@/test/renderConContexto";

const enlaceMarca = () =>
  screen.getByRole("link", { name: "El Huarike, ir al inicio" });

describe("Header", () => {
  it("dibuja el logotipo en el enlace de marca sin duplicar su nombre accesible", () => {
    renderConContexto(<Header />);

    const logo = enlaceMarca().querySelector("img");

    expect(logo?.getAttribute("src")).toContain("huarike_logo");
    // El nombre accesible lo pone el `aria-label` del enlace: el logo es decorativo.
    expect(logo?.getAttribute("alt")).toBe("");
  });
});
