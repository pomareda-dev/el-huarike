import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";

import { Campo } from "./Campo";

describe("Campo", () => {
  it("asocia la etiqueta al control y anuncia que es obligatorio", () => {
    render(
      <Campo id="correo" label="Correo" ayuda="Te escribimos ahí" requerido />,
    );

    const control = screen.getByLabelText(/^Correo/);

    expect(control).toHaveClass("form-control");
    expect(control).toHaveAttribute("aria-required", "true");
    expect(control).toHaveAttribute("aria-describedby", "correo-ayuda");
    expect(screen.getByText("Te escribimos ahí")).toHaveAttribute(
      "id",
      "correo-ayuda",
    );
  });

  it("marca el control inválido y anuncia el error en lugar de la ayuda", () => {
    render(
      <Campo
        id="correo"
        label="Correo"
        ayuda="Te escribimos ahí"
        error="Escribe un correo válido"
      />,
    );

    const control = screen.getByLabelText(/^Correo/);

    expect(control).toHaveClass("is-invalid");
    expect(control).toHaveAttribute("aria-invalid", "true");
    expect(control).toHaveAttribute("aria-describedby", "correo-error");
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Escribe un correo válido",
    );
    expect(screen.queryByText("Te escribimos ahí")).not.toBeInTheDocument();
  });

  it("entrega valor, cambio y ref del control", () => {
    const alCambiar = vi.fn();
    const referencia = { current: null };

    render(
      <Campo
        id="nombre"
        label="Nombre"
        inputRef={referencia}
        value="Lucía"
        onChange={alCambiar}
      />,
    );

    const control = screen.getByLabelText(/^Nombre/);

    expect(control).toHaveValue("Lucía");
    expect(referencia.current).toBe(control);

    fireEvent.change(control, { target: { value: "Ana" } });
    expect(alCambiar).toHaveBeenCalledTimes(1);
  });

  it("renderiza un textarea cuando es multilínea", () => {
    render(<Campo id="notas" label="Notas" multilinea />);

    expect(screen.getByLabelText(/^Notas/).tagName).toBe("TEXTAREA");
  });

  it("renderiza un select con sus opciones", () => {
    render(
      <Campo id="motivo" label="Motivo" select>
        <option value="">Elige una opción</option>
        <option value="reserva">Reserva</option>
      </Campo>,
    );

    const control = screen.getByLabelText(/^Motivo/);

    expect(control.tagName).toBe("SELECT");
    expect(control).toHaveClass("form-select");
    expect(screen.getByRole("option", { name: "Reserva" })).toBeInTheDocument();
  });
});
