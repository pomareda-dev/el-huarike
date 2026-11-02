import { describe, expect, it } from "vitest";
import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Route, Routes, useLocation } from "react-router-dom";

import { cuentaAdmin, renderPanel } from "@/test/renderPanel";
import { estadoCuentaGuardado } from "@/test/renderCliente";
import { PanelLayout } from "./PanelLayout";

const Destino = () => {
  const ubicacion = useLocation();
  return <p>{`ruta ${ubicacion.pathname}`}</p>;
};

const App = () => (
  <Routes>
    <Route path="/login" element={<Destino />} />
    <Route
      element={
        <PanelLayout>
          <Destino />
        </PanelLayout>
      }
    >
      <Route path="/panel/reservas" element={<Destino />} />
      <Route path="/panel/calendario" element={<Destino />} />
      <Route path="/panel/carta" element={<Destino />} />
    </Route>
  </Routes>
);

const montar = () =>
  renderPanel(<App />, {
    route: "/panel/reservas",
    cuenta: cuentaAdmin(),
  });

describe("shell del panel", () => {
  it("muestra el sidebar con la sección activa y la topbar", () => {
    montar();

    const nav = screen.getByRole("navigation", { name: "Secciones del panel" });
    expect(within(nav).getByRole("link", { name: "Reservas" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(within(nav).getByRole("link", { name: "Carta" })).toHaveAttribute(
      "href",
      "/panel/carta",
    );
    expect(screen.getByText("Panel administrador")).toBeInTheDocument();
    expect(screen.getByText("Panel de reservas")).toBeInTheDocument();
  });

  it("anuncia la sección activa en el header mobile", () => {
    montar();

    expect(screen.getByText("Reservas", { selector: ".panel-mobile-header span" }))
      .toBeInTheDocument();
  });

  it("abre la hoja Más con las secciones secundarias y cierra la sesión", async () => {
    montar();
    const usuario = userEvent.setup();

    await usuario.click(screen.getByRole("button", { name: "Más" }));
    const hoja = within(screen.getByRole("dialog", { name: "Más secciones" }));
    expect(hoja.getByRole("link", { name: "Carta" })).toHaveAttribute(
      "href",
      "/panel/carta",
    );
    expect(hoja.getByRole("link", { name: "Reportes" })).toBeInTheDocument();
    expect(hoja.getByRole("link", { name: "Usuarios" })).toBeInTheDocument();

    await usuario.click(hoja.getByRole("button", { name: "Cerrar sesión" }));

    expect(screen.getByText("ruta /login")).toBeInTheDocument();
    expect(estadoCuentaGuardado().sesion).toBeNull();
  });
});
