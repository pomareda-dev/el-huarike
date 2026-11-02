import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";

import { Badge } from "./Badge";

describe("Badge", () => {
  it("usa el Badge de react-bootstrap y conserva el tono de marca", () => {
    render(<Badge tono="success">Abierto</Badge>);

    const badge = screen.getByText("Abierto");

    expect(badge).toHaveClass("badge");
    expect(badge).toHaveClass("badge-brand--success");
    expect(badge).toHaveClass("badge-brand");
  });

  it("agrega el icono cuando se lo pide", () => {
    const { container } = render(<Badge icono="check">Listo</Badge>);

    expect(container.querySelector("svg")).not.toBeNull();
  });
});
