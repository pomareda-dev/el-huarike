import { beforeEach, describe, expect, it } from "vitest";
import { fireEvent, screen, waitFor, within } from "@testing-library/react";

import { Carta } from "./Carta";
import { renderConContexto } from "@/test/renderConContexto";
import { server } from "@/test/msw/server";
import { handlersPublico } from "@/test/msw/handlers-publico";

beforeEach(() => server.use(...handlersPublico));

const buscar = () => screen.getByLabelText("Buscar un plato");
const conteo = () => screen.getByText(/^\d+ platos?$/);

describe("Carta", () => {
  it("anuncia cuántos platos muestra y los filtra por búsqueda", async () => {
    renderConContexto(<Carta />, { route: "/carta" });
    await screen.findByRole("heading", { name: "Cebiche clásico" });

    const total = Number.parseInt(conteo().textContent, 10);
    expect(total).toBeGreaterThan(0);

    fireEvent.change(buscar(), { target: { value: "suspiro" } });

    expect(conteo()).toHaveTextContent("1 plato");
    expect(
      screen.getByRole("heading", { name: "Suspiro limeño" }),
    ).toBeVisible();
    expect(
      screen.queryByRole("heading", { name: "Cebiche clásico" }),
    ).not.toBeInTheDocument();
  });

  it("encuentra platos aunque se escriba sin tildes", async () => {
    renderConContexto(<Carta />, { route: "/carta" });
    await screen.findByRole("heading", { name: "Cebiche clásico" });

    fireEvent.change(buscar(), { target: { value: "aji" } });

    expect(
      screen.getByRole("heading", { name: "Tiradito en ají amarillo" }),
    ).toBeVisible();
  });

  it("muestra el estado vacío y deja limpiar los filtros", async () => {
    renderConContexto(<Carta />, { route: "/carta" });
    await screen.findByRole("heading", { name: "Cebiche clásico" });

    fireEvent.change(buscar(), { target: { value: "pizza" } });

    expect(
      screen.getByText("No encontramos platos con esos filtros"),
    ).toBeVisible();
    expect(conteo()).toHaveTextContent("0 platos");

    fireEvent.click(screen.getByRole("button", { name: "Limpiar filtros" }));

    expect(conteo()).not.toHaveTextContent("0 platos");
    expect(
      screen.getByRole("heading", { name: "Cebiche clásico" }),
    ).toBeVisible();
  });

  it("filtra por categoría y por sin picante", async () => {
    renderConContexto(<Carta />, { route: "/carta" });
    await screen.findByRole("heading", { name: "Cebiche clásico" });

    fireEvent.click(screen.getByRole("button", { name: /^Postres/ }));

    expect(
      screen.getByRole("heading", { name: "Suspiro limeño" }),
    ).toBeVisible();
    expect(
      screen.queryByRole("heading", { name: "Cebiche clásico" }),
    ).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /^Todas/ }));
    fireEvent.click(screen.getByRole("button", { name: "Sin picante" }));

    expect(
      screen.queryByRole("heading", { name: "Tiradito en ají amarillo" }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Cebiche clásico" }),
    ).toBeVisible();
  });

  it("abre el detalle de un plato disponible y lo cierra", async () => {
    renderConContexto(<Carta />, { route: "/carta" });
    await screen.findByRole("heading", { name: "Cebiche clásico" });

    fireEvent.click(
      screen.getByRole("button", { name: "Ver detalle de Cebiche clásico" }),
    );

    const dialogo = screen.getByRole("dialog");
    expect(
      within(dialogo).getByRole("heading", { name: "Cebiche clásico" }),
    ).toBeVisible();

    fireEvent.click(within(dialogo).getByRole("button", { name: "Cerrar" }));

    // el modal se desmonta al terminar su transicion de salida
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
  });

  it("no ofrece detalle de un plato agotado", async () => {
    renderConContexto(<Carta />, { route: "/carta" });
    await screen.findByRole("heading", { name: "Cebiche clásico" });

    expect(screen.getByText("Agotado")).toBeVisible();
    expect(
      screen.queryByRole("button", {
        name: "Ver detalle de Chaufa de mariscos",
      }),
    ).not.toBeInTheDocument();
  });
});
