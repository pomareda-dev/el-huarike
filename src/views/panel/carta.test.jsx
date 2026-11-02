import { describe, expect, it } from "vitest";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { cuentaAdmin, estadoCartaGuardado, renderPanel } from "@/test/renderPanel";
import { Carta } from "./Carta";

const plato = (id, nombre, cambios = {}) => ({
  id,
  nombre,
  descripcion: `${nombre} de la casa`,
  precio: 28,
  etiquetas: [],
  foto: "",
  disponible: true,
  ...cambios,
});

const carta = () => ({
  version: 1,
  categorias: [
    {
      id: "entradas",
      nombre: "Entradas",
      activa: true,
      platos: [plato("cebiche-clasico", "Ceviche clásico", { precio: 45 }), plato("causa-limena", "Causa limeña")],
    },
    {
      id: "fondos",
      nombre: "Fondos",
      activa: true,
      platos: [plato("lomo-saltado", "Lomo saltado", { precio: 52 })],
    },
  ],
});

const montar = (valorCarta = carta()) =>
  renderPanel(<Carta />, {
    route: "/panel/carta",
    cuenta: cuentaAdmin(),
    carta: valorCarta,
  });

const filaDe = (nombre) =>
  screen
    .getByRole("switch", { name: `Disponibilidad de ${nombre}` })
    .closest(".panel-carta__fila");

describe("Carta editable del panel", () => {
  it("agrupa por categoría y muestra el resumen real", () => {
    montar();

    expect(screen.getByText("Entradas")).toBeInTheDocument();
    expect(screen.getByText("Fondos")).toBeInTheDocument();
    expect(
      screen.getByText("3 platos en 2 categorías · 3 disponibles · 0 agotados"),
    ).toBeInTheDocument();
    expect(screen.getByText("S/ 45")).toBeInTheDocument();
  });

  it("apaga la disponibilidad, la persiste y la muestra como agotado", async () => {
    montar();
    const usuario = userEvent.setup();

    await usuario.click(
      screen.getByRole("switch", { name: "Disponibilidad de Ceviche clásico" }),
    );

    await waitFor(() => {
      const guardada = estadoCartaGuardado().categorias[0].platos[0];
      expect(guardada.disponible).toBe(false);
    });
    expect(
      within(filaDe("Ceviche clásico")).getAllByText("Agotado").length,
    ).toBeGreaterThan(0);

    await usuario.click(screen.getByRole("button", { name: "Agotados" }));
    expect(screen.getAllByText("Ceviche clásico").length).toBeGreaterThan(0);
    expect(screen.queryAllByText("Lomo saltado")).toHaveLength(0);
  });

  it("filtra por disponibilidad y busca por nombre o categoría", async () => {
    montar();
    const usuario = userEvent.setup();

    await usuario.click(screen.getByRole("button", { name: "Disponibles" }));
    expect(screen.getAllByRole("switch")).toHaveLength(3);

    await usuario.type(screen.getByLabelText("Buscar plato o categoría"), "fondos");
    expect(screen.getAllByText("Lomo saltado").length).toBeGreaterThan(0);
    expect(screen.queryAllByText("Ceviche clásico")).toHaveLength(0);
  });

  it("duplica un plato y enlaza Editar con su identificador", async () => {
    montar();
    const usuario = userEvent.setup();

    expect(screen.getAllByRole("link", { name: "Editar" })[0]).toHaveAttribute(
      "href",
      "/panel/carta/cebiche-clasico",
    );

    const fila = filaDe("Causa limeña");
    await usuario.click(
      within(fila).getByLabelText("Más acciones de Causa limeña"),
    );
    await usuario.click(within(fila).getByRole("button", { name: "Duplicar" }));

    expect(
      (await screen.findAllByText("Causa limeña (copia)")).length,
    ).toBeGreaterThan(0);
    await waitFor(() => {
      expect(estadoCartaGuardado().categorias[0].platos).toHaveLength(3);
    });
  });

  it("pagina de 10 en 10", async () => {
    const muchos = {
      version: 1,
      categorias: [
        {
          id: "entradas",
          nombre: "Entradas",
          activa: true,
          platos: Array.from({ length: 12 }, (_, indice) =>
            plato(`plato-${indice + 1}`, `Plato ${indice + 1}`),
          ),
        },
      ],
    };
    montar(muchos);
    const usuario = userEvent.setup();

    expect(screen.getByText("1–10 de 12")).toBeInTheDocument();
    await usuario.click(screen.getByRole("button", { name: "Siguiente" }));
    expect(screen.getByText("11–12 de 12")).toBeInTheDocument();
    expect(screen.getAllByText("Plato 11").length).toBeGreaterThan(0);
    expect(screen.queryAllByText("Plato 1")).toHaveLength(0);
  });

  it("muestra el estado vacío y lo limpia", async () => {
    montar();
    const usuario = userEvent.setup();
    await usuario.type(screen.getByLabelText("Buscar plato o categoría"), "zzz");

    expect(
      screen.getByText("No encontramos platos con esos filtros"),
    ).toBeInTheDocument();
    await usuario.click(screen.getByRole("button", { name: "Limpiar filtros" }));

    await waitFor(() => {
      expect(screen.getAllByText("Ceviche clásico").length).toBeGreaterThan(0);
    });
  });
});
