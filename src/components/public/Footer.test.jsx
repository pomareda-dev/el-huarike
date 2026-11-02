import { describe, expect, it } from "vitest";
import { screen } from "@testing-library/react";

import { Footer } from "./Footer";
import { renderConContexto } from "@/test/renderConContexto";

describe("Footer", () => {
  it("dibuja el logotipo de la marca en la version de desktop y en la de mobile", () => {
    renderConContexto(<Footer />);

    const logos = screen.getAllByRole("img", { name: "El Huarike" });

    expect(logos).toHaveLength(2);
    logos.forEach((logo) => {
      expect(logo.getAttribute("src")).toContain("huarike_logo");
    });
  });
});
