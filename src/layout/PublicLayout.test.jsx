import { describe, expect, it } from "vitest";
import { fireEvent, screen } from "@testing-library/react";
import { Route, Routes } from "react-router-dom";
import { render } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

import { PublicLayout } from "./PublicLayout";
import { SiteProvider } from "@/store/SiteProvider";

const renderShell = () =>
  render(
    <MemoryRouter initialEntries={["/"]}>
      <SiteProvider>
        <Routes>
          <Route element={<PublicLayout />}>
            <Route index element={<h1>Contenido de prueba</h1>} />
          </Route>
        </Routes>
      </SiteProvider>
    </MemoryRouter>,
  );

describe("PublicLayout", () => {
  it("ofrece las cinco páginas del sitio y el acceso a reservar", () => {
    renderShell();

    const nav = screen.getByRole("navigation", { name: "Navegación principal" });
    expect(nav).toBeInTheDocument();

    for (const [etiqueta, ruta] of [
      ["Inicio", "/"],
      ["Carta", "/carta"],
      ["Promociones", "/promociones"],
      ["Nosotros", "/nosotros"],
      ["Contacto", "/contacto"],
    ]) {
      expect(screen.getAllByRole("link", { name: etiqueta })[0]).toHaveAttribute(
        "href",
        ruta,
      );
    }

    expect(screen.getAllByRole("link", { name: "Reservar" })[0]).toHaveAttribute(
      "href",
      "/login",
    );
  });

  it("deja saltar al contenido y renderiza la página dentro del shell", () => {
    renderShell();

    expect(screen.getByRole("link", { name: "Saltar al contenido" })).toHaveAttribute(
      "href",
      "#contenido",
    );
    expect(screen.getByRole("heading", { name: "Contenido de prueba" })).toBeVisible();
  });

  it("muestra la promoción guardada y permite quitarla", () => {
    window.localStorage.setItem(
      "elhuarike.sitio.v1",
      JSON.stringify({
        version: 1,
        promocion: { codigo: "CEBICHE2X1", nombre: "Martes de cebiche 2×1" },
        borrador: { fecha: null, personas: 2, turno: null },
        mensajes: [],
      }),
    );

    renderShell();

    expect(screen.getByText(/CEBICHE2X1/)).toBeVisible();

    fireEvent.click(screen.getByRole("button", { name: /Quitar/ }));

    expect(screen.queryByText(/CEBICHE2X1/)).not.toBeInTheDocument();
    expect(
      JSON.parse(window.localStorage.getItem("elhuarike.sitio.v1")).promocion,
    ).toBeNull();
  });
});
