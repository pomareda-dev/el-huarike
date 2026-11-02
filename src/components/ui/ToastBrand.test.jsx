import { afterEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";

import { ToastBrand } from "./ToastBrand";

const AVISO = { titulo: "Reserva confirmada", mensaje: "Mesa 4 · 20:00" };

describe("ToastBrand", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("monta el Toast de react-bootstrap dentro de su contenedor", () => {
    render(<ToastBrand mostrar {...AVISO} />);

    const region = screen.getByRole("alert");

    expect(region).toHaveClass("toast");
    // Sin `show`, Bootstrap oculta el `.toast`: el aviso tiene que entrar visible.
    expect(region).toHaveClass("show");
    expect(region.closest(".toast-container")).not.toBeNull();
    expect(region).toHaveTextContent("Reserva confirmada");
    expect(region).toHaveTextContent("Mesa 4 · 20:00");
  });

  it("no renderiza nada cuando no hay aviso", () => {
    render(<ToastBrand mostrar={false} {...AVISO} />);

    expect(screen.queryByText("Reserva confirmada")).not.toBeInTheDocument();
    expect(document.querySelector(".toast")).toBeNull();
  });

  it("se cierra solo cuando se cumple el tiempo de autoCierre", () => {
    vi.useFakeTimers();
    const onClose = vi.fn();

    render(
      <ToastBrand mostrar {...AVISO} autoCierre={4000} onClose={onClose} />,
    );

    act(() => {
      vi.advanceTimersByTime(3999);
    });
    expect(onClose).not.toHaveBeenCalled();

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("no se cierra solo cuando el aviso trae una accion", () => {
    vi.useFakeTimers();
    const onClose = vi.fn();

    render(
      <ToastBrand
        mostrar
        {...AVISO}
        autoCierre={1000}
        onClose={onClose}
        accion={<button type="button">Deshacer</button>}
      />,
    );

    act(() => {
      vi.advanceTimersByTime(60000);
    });
    expect(onClose).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Deshacer" })).toBeVisible();
  });

  it("se cierra con el boton de cerrar", () => {
    const onClose = vi.fn();

    render(<ToastBrand mostrar {...AVISO} onClose={onClose} />);

    fireEvent.click(screen.getByRole("button", { name: "Cerrar aviso" }));

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("conserva el tono del aviso", () => {
    render(<ToastBrand mostrar {...AVISO} tono="danger" />);

    expect(screen.getByRole("alert")).toHaveClass("toast-brand--danger");
  });
});
