import { describe, expect, it } from "vitest";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { estadoCuentaGuardado } from "@/test/renderCliente";
import { renderPanel } from "@/test/renderPanel";
import { Usuarios } from "./Usuarios";

const cuenta = (cambios = {}) => ({
  correo: "persona@correo.pe",
  nombre: "Persona",
  clave: "x",
  rol: "cliente",
  activa: true,
  creadoEn: "2024-10-24T10:00:00.000Z",
  ...cambios,
});

const ana = cuenta({
  correo: "ana.quispe@elhuarike.pe",
  nombre: "Ana Quispe",
  rol: "admin",
});
const jorge = cuenta({
  correo: "jorge@elhuarike.pe",
  nombre: "Jorge Salas",
  rol: "admin",
});
const lucia = cuenta({ correo: "lucia.ramirez@correo.pe", nombre: "Lucía Ramírez" });
const maria = cuenta({
  correo: "maria.fernandez@correo.com",
  nombre: "María Fernández",
  activa: false,
});

const estado = (cuentas = [ana, jorge, lucia, maria]) => ({
  version: 1,
  cuentas,
  sesion: { correo: ana.correo, nombre: ana.nombre, rol: "admin" },
});

const montar = (cuentas) =>
  renderPanel(<Usuarios />, {
    route: "/panel/usuarios",
    cuenta: estado(cuentas),
  });

const fila = (nombre) => screen.getByText(nombre).closest("tr");

describe("Usuarios del panel", () => {
  it("muestra el resumen y filtra por texto, rol y estado", async () => {
    montar();
    const usuario = userEvent.setup();

    expect(
      screen.getAllByText("4 cuentas registradas · 2 administradores · 1 inactivas")
        .length,
    ).toBeGreaterThan(0);

    await usuario.type(screen.getByLabelText(/Buscar cuenta/), "lucia");
    expect(within(screen.getByRole("table")).getAllByRole("row")).toHaveLength(2);

    await usuario.clear(screen.getByLabelText(/Buscar cuenta/));
    await usuario.selectOptions(screen.getByLabelText("Rol"), "cliente");
    expect(within(screen.getByRole("table")).getAllByRole("row")).toHaveLength(3);

    await usuario.click(screen.getByRole("button", { name: "Inactivas" }));
    expect(within(screen.getByRole("table")).getAllByRole("row")).toHaveLength(2);
    expect(screen.getByText("María Fernández")).toBeInTheDocument();

    await usuario.click(screen.getByRole("button", { name: "Administradores" }));
    expect(within(screen.getByRole("table")).getAllByRole("row")).toHaveLength(3);
  });

  it("asciende a un cliente y persiste el rol", async () => {
    montar();
    const usuario = userEvent.setup();

    await usuario.click(
      within(fila("Lucía Ramírez")).getByRole("button", { name: "Hacer admin" }),
    );

    await waitFor(() => {
      expect(
        estadoCuentaGuardado().cuentas.find(
          (candidata) => candidata.correo === lucia.correo,
        ).rol,
      ).toBe("admin");
    });
    expect(
      within(fila("Lucía Ramírez")).getByRole("button", { name: "Quitar admin" }),
    ).toBeInTheDocument();
  });

  it("quita el rol admin cuando queda otro administrador", async () => {
    montar();
    const usuario = userEvent.setup();

    await usuario.click(
      within(fila("Jorge Salas")).getByRole("button", { name: "Quitar admin" }),
    );

    await waitFor(() => {
      expect(
        estadoCuentaGuardado().cuentas.find(
          (candidata) => candidata.correo === jorge.correo,
        ).rol,
      ).toBe("cliente");
    });
  });

  it("desactiva una cuenta y la marca inactiva", async () => {
    montar();
    const usuario = userEvent.setup();

    await usuario.click(
      within(fila("Lucía Ramírez")).getByRole("button", { name: "Desactivar" }),
    );

    await waitFor(() => {
      expect(
        estadoCuentaGuardado().cuentas.find(
          (candidata) => candidata.correo === lucia.correo,
        ).activa,
      ).toBe(false);
    });
    expect(within(fila("Lucía Ramírez")).getByText("Inactiva")).toBeInTheDocument();
  });

  it("no deja desactivar la propia cuenta ni al último administrador", () => {
    montar([ana, lucia]);

    expect(
      within(fila("Ana Quispe")).getByRole("button", { name: "Desactivar" }),
    ).toBeDisabled();
    expect(
      within(fila("Ana Quispe")).getByRole("button", { name: "Quitar admin" }),
    ).toBeDisabled();
    expect(
      screen.getAllByText("Debe quedar al menos un administrador activo").length,
    ).toBeGreaterThan(0);
    expect(
      within(fila("Ana Quispe")).getAllByText("No puedes desactivar tu propia cuenta")
        .length,
    ).toBeGreaterThan(0);
  });

  it("pagina de 6 en 6", async () => {
    const muchas = Array.from({ length: 8 }, (_, indice) =>
      cuenta({
        correo: `persona${indice}@correo.pe`,
        nombre: `Persona ${indice}`,
        creadoEn: `2024-10-${String(10 + indice).padStart(2, "0")}T10:00:00.000Z`,
      }),
    );
    montar([ana, ...muchas]);
    const usuario = userEvent.setup();

    expect(within(screen.getByRole("table")).getAllByRole("row")).toHaveLength(7);
    await usuario.click(screen.getByRole("button", { name: "Siguiente" }));
    expect(within(screen.getByRole("table")).getAllByRole("row")).toHaveLength(4);
  });

  it("muestra el vacío cuando no hay coincidencias", async () => {
    montar();
    const usuario = userEvent.setup();
    await usuario.type(screen.getByLabelText(/Buscar cuenta/), "zzz");

    expect(
      screen.getByText("No encontramos cuentas con esos filtros"),
    ).toBeInTheDocument();
    await usuario.click(screen.getByRole("button", { name: "Limpiar filtros" }));

    await waitFor(() => {
      expect(screen.getByText("Ana Quispe")).toBeInTheDocument();
    });
  });
});
