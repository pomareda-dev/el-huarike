import { describe, expect, it } from "vitest";
import { fireEvent, screen, waitFor } from "@testing-library/react";

import { Promociones } from "./Promociones";
import {
  estadoGuardado,
  renderConContexto,
  stubPortapapeles,
} from "@/test/renderConContexto";

describe("Promociones", () => {
  it("muestra la promo destacada con su código y sus condiciones", () => {
    renderConContexto(<Promociones />, { route: "/promociones" });

    expect(
      screen.getByRole("heading", { name: "Martes de cebiche 2×1" }),
    ).toBeVisible();
    expect(screen.getByText("CEBICHE2X1")).toBeVisible();
    expect(
      screen.getByText("No acumulable con otras promociones"),
    ).toBeVisible();
  });

  it("copia el código al portapapeles y lo confirma con un aviso", async () => {
    const writeText = stubPortapapeles();
    renderConContexto(<Promociones />, { route: "/promociones" });

    fireEvent.click(screen.getByRole("button", { name: "Copiar código" }));

    await waitFor(() =>
      expect(screen.getByText("Código copiado")).toBeVisible(),
    );
    expect(writeText).toHaveBeenCalledWith("CEBICHE2X1");
  });

  it("guarda la promoción elegida para la reserva", () => {
    renderConContexto(<Promociones />, { route: "/promociones" });

    fireEvent.click(
      screen.getByRole("button", { name: "Reservar con esta promo" }),
    );

    expect(estadoGuardado().promocion).toEqual({
      codigo: "CEBICHE2X1",
      nombre: "Martes de cebiche 2×1",
    });
  });

  it("filtra la grilla por categoría sin ocultar la promo destacada", () => {
    renderConContexto(<Promociones />, { route: "/promociones" });

    fireEvent.click(screen.getByRole("button", { name: "Desayunos" }));

    expect(
      screen.getByRole("heading", { name: "Desayuno criollo S/ 19" }),
    ).toBeVisible();
    expect(
      screen.queryByRole("heading", { name: "Domingo familiar S/ 149" }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Martes de cebiche 2×1" }),
    ).toBeVisible();
  });

  it("avisa cuando el filtro elegido no tiene promociones", () => {
    renderConContexto(<Promociones />, { route: "/promociones" });

    fireEvent.click(screen.getByRole("button", { name: "Familia" }));
    fireEvent.click(screen.getByRole("button", { name: "Almuerzos" }));

    expect(
      screen.queryByRole("heading", { name: "Domingo familiar S/ 149" }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Almuerzo ejecutivo S/ 29" }),
    ).toBeVisible();
  });
});
