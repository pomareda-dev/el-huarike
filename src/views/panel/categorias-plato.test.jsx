import { describe, expect, it } from "vitest";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Route, Routes } from "react-router-dom";

import { cuentaAdmin, estadoCartaGuardado, renderPanel } from "@/test/renderPanel";
import { Categorias } from "./Categorias";
import { PlatoEditar } from "./PlatoEditar";

const plato = (id, nombre, categoria = {}) => ({
  id,
  nombre,
  descripcion: `${nombre} de la casa`,
  precio: 28,
  etiquetas: [],
  foto: "",
  disponible: true,
  ...categoria,
});

const carta = () => ({
  version: 1,
  categorias: [
    {
      id: "entradas",
      nombre: "Entradas",
      activa: true,
      platos: [plato("cebiche-clasico", "Ceviche clásico", { precio: 45 })],
    },
    {
      id: "fondos",
      nombre: "Fondos",
      activa: true,
      platos: [plato("lomo-saltado", "Lomo saltado", { precio: 52 })],
    },
  ],
});

const App = () => (
  <Routes>
    <Route path="/panel/carta" element={<p>Lista de carta</p>} />
    <Route path="/panel/carta/categorias" element={<Categorias />} />
    <Route path="/panel/carta/nueva" element={<PlatoEditar />} />
    <Route path="/panel/carta/:platoId" element={<PlatoEditar />} />
  </Routes>
);

const montar = (route, valorCarta = carta()) =>
  renderPanel(<App />, {
    route,
    cuenta: cuentaAdmin(),
    carta: valorCarta,
  });

const filaCategoria = (nombre) =>
  screen.getByText(nombre).closest(".panel-categorias__fila");

describe("Categorías de la carta", () => {
  it("crea una categoría con identificador único", async () => {
    montar("/panel/carta/categorias");
    const usuario = userEvent.setup();

    await usuario.click(screen.getByRole("button", { name: "Nueva categoría" }));
    const dialogo = within(screen.getByRole("dialog"));
    await usuario.type(dialogo.getByLabelText(/Nombre de la categoría/), "Combos");
    await usuario.click(dialogo.getByRole("button", { name: "Crear" }));

    await waitFor(() => {
      expect(
        estadoCartaGuardado().categorias.find((categoria) => categoria.id === "combos"),
      ).toMatchObject({ nombre: "Combos", activa: true, platos: [] });
    });
    expect(screen.getByText("Combos")).toBeInTheDocument();
  });

  it("no crea una categoría con un nombre demasiado corto", async () => {
    montar("/panel/carta/categorias");
    const usuario = userEvent.setup();

    await usuario.click(screen.getByRole("button", { name: "Nueva categoría" }));
    const dialogo = within(screen.getByRole("dialog"));
    await usuario.type(dialogo.getByLabelText(/Nombre de la categoría/), "ab");
    await usuario.click(dialogo.getByRole("button", { name: "Crear" }));

    expect(
      dialogo.getByText("El nombre debe tener al menos 3 letras"),
    ).toBeInTheDocument();
    expect(estadoCartaGuardado().categorias).toHaveLength(2);
  });

  it("renombra y ordena las categorías", async () => {
    montar("/panel/carta/categorias");
    const usuario = userEvent.setup();

    await usuario.click(
      within(filaCategoria("Entradas")).getByRole("button", { name: "Renombrar" }),
    );
    const dialogo = within(screen.getByRole("dialog"));
    await usuario.clear(dialogo.getByLabelText(/Nombre de la categoría/));
    await usuario.type(dialogo.getByLabelText(/Nombre de la categoría/), "Entradas frías");
    await usuario.click(dialogo.getByRole("button", { name: "Guardar" }));

    await waitFor(() => {
      expect(estadoCartaGuardado().categorias[0].nombre).toBe("Entradas frías");
    });

    await usuario.click(
      screen.getAllByRole("button", { name: "Bajar categoría" })[0],
    );
    await waitFor(() => {
      expect(estadoCartaGuardado().categorias.map((categoria) => categoria.id)).toEqual([
        "fondos",
        "entradas",
      ]);
    });
  });

  it("desactiva una categoría y lo muestra en la fila", async () => {
    montar("/panel/carta/categorias");
    const usuario = userEvent.setup();

    await usuario.click(
      within(filaCategoria("Entradas")).getByRole("button", { name: "Desactivar" }),
    );

    await waitFor(() => {
      expect(
        estadoCartaGuardado().categorias.find((categoria) => categoria.id === "entradas")
          .activa,
      ).toBe(false);
    });
    expect(within(filaCategoria("Entradas")).getByText("Inactiva")).toBeInTheDocument();
  });
});

describe("Formulario de plato", () => {
  it("precarga y guarda los cambios de un plato", async () => {
    montar("/panel/carta/cebiche-clasico");
    const usuario = userEvent.setup();

    expect(screen.getByLabelText(/Nombre del plato/)).toHaveValue("Ceviche clásico");
    await usuario.clear(screen.getByLabelText(/Precio/));
    await usuario.type(screen.getByLabelText(/Precio/), "50");
    await usuario.click(screen.getByRole("button", { name: "Guardar cambios" }));

    expect(await screen.findByText("Lista de carta")).toBeInTheDocument();
    await waitFor(() => {
      expect(estadoCartaGuardado().categorias[0].platos[0]).toMatchObject({
        nombre: "Ceviche clásico",
        precio: 50,
      });
    });
  });

  it("no guarda un precio inválido y enfoca el campo", async () => {
    montar("/panel/carta/cebiche-clasico");
    const usuario = userEvent.setup();

    await usuario.clear(screen.getByLabelText(/Precio/));
    await usuario.click(screen.getByRole("button", { name: "Guardar cambios" }));

    expect(screen.getByText("Escribe el precio del plato")).toBeInTheDocument();
    expect(document.activeElement).toBe(screen.getByLabelText(/Precio/));
    expect(estadoCartaGuardado().categorias[0].platos[0].precio).toBe(45);
  });

  it("crea un plato en la categoría elegida", async () => {
    montar("/panel/carta/nueva");
    const usuario = userEvent.setup();

    await usuario.type(screen.getByLabelText(/Nombre del plato/), "Causa limeña");
    await usuario.type(screen.getByLabelText(/Precio/), "28");
    await usuario.click(screen.getByRole("button", { name: "Crear plato" }));

    expect(await screen.findByText("Lista de carta")).toBeInTheDocument();
    await waitFor(() => {
      const nuevos = estadoCartaGuardado().categorias[0].platos;
      expect(nuevos.at(-1)).toMatchObject({
        id: "causa-limena",
        nombre: "Causa limeña",
        precio: 28,
        disponible: true,
      });
    });
  });

  it("mueve un plato de categoría al cambiar el select", async () => {
    montar("/panel/carta/cebiche-clasico");
    const usuario = userEvent.setup();

    await usuario.selectOptions(screen.getByLabelText(/Categoría/), "fondos");
    await usuario.click(screen.getByRole("button", { name: "Guardar cambios" }));

    await waitFor(() => {
      const guardada = estadoCartaGuardado().categorias;
      expect(guardada[0].platos).toHaveLength(0);
      expect(guardada[1].platos.map((item) => item.id)).toContain("cebiche-clasico");
    });
  });

  it("avisa cuando el plato no existe", () => {
    montar("/panel/carta/no-existe");

    expect(screen.getByText("No encontramos ese plato")).toBeInTheDocument();
  });
});
