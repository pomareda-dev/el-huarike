import { beforeEach, describe, expect, it } from "vitest";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Route, Routes } from "react-router-dom";
import { http, HttpResponse } from "msw";

import { urlApi } from "@/services/api";
import { server } from "@/test/msw/server";
import {
  handlersPanel,
  reiniciarFixturasPanel,
  sembrarCartaPanel,
} from "@/test/handlers-panel";
import { cuentaAdmin, conTokenPanel, estadoCartaGuardado, renderPanel } from "@/test/renderPanel";
import { Categorias } from "./Categorias";
import { PlatoEditar } from "./PlatoEditar";

const base = urlApi();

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

describe("Categorías de la carta contra /panel/categorias", () => {
  beforeEach(() => {
    reiniciarFixturasPanel();
    conTokenPanel();
    server.use(...handlersPanel);
  });

  const montar = () =>
    renderPanel(
      <Routes>
        <Route path="/panel/carta/categorias" element={<Categorias />} />
      </Routes>,
      { route: "/panel/carta/categorias", cuenta: cuentaAdmin() },
    );

  const filaCategoria = (nombre) =>
    screen.getByText(nombre).closest(".panel-categorias__fila");

  const esperarLista = async () => {
    await screen.findByText("Cebiches y tiraditos");
    await screen.findByText("4 categorías · 12 platos");
  };

  it("lista las categorías del servidor con su conteo", async () => {
    montar();

    await esperarLista();
    expect(within(filaCategoria("Piqueos")).getByText("Activa")).toBeInTheDocument();
    expect(
      within(filaCategoria("Cebiches y tiraditos")).getByRole("button", {
        name: "Subir categoría",
      }),
    ).toBeDisabled();
  });

  it("crea una categoría vía POST y la muestra", async () => {
    montar();
    const usuario = userEvent.setup();
    await esperarLista();

    await usuario.click(screen.getByRole("button", { name: "Nueva categoría" }));
    const dialogo = within(screen.getByRole("dialog"));
    await usuario.type(dialogo.getByLabelText(/Nombre de la categoría/), "Bebidas");
    await usuario.click(dialogo.getByRole("button", { name: "Crear" }));

    expect(await screen.findByText("Bebidas")).toBeInTheDocument();
    expect(await screen.findByText("5 categorías · 12 platos")).toBeInTheDocument();
  });

  it("pinta el 422 del servidor al crear con un nombre corto", async () => {
    montar();
    const usuario = userEvent.setup();
    await esperarLista();

    await usuario.click(screen.getByRole("button", { name: "Nueva categoría" }));
    const dialogo = within(screen.getByRole("dialog"));
    await usuario.type(dialogo.getByLabelText(/Nombre de la categoría/), "ab");
    await usuario.click(dialogo.getByRole("button", { name: "Crear" }));

    expect(
      await within(screen.getByRole("dialog")).findByText(
        "El nombre debe tener al menos 3 letras.",
      ),
    ).toBeInTheDocument();
    expect(await screen.findByText("4 categorías · 12 platos")).toBeInTheDocument();
  });

  it("renombra una categoría vía PUT", async () => {
    montar();
    const usuario = userEvent.setup();
    await esperarLista();

    await usuario.click(
      within(filaCategoria("Piqueos")).getByRole("button", { name: "Renombrar" }),
    );
    const dialogo = within(screen.getByRole("dialog"));
    await usuario.clear(dialogo.getByLabelText(/Nombre de la categoría/));
    await usuario.type(dialogo.getByLabelText(/Nombre de la categoría/), "Piqueos de mar");
    await usuario.click(dialogo.getByRole("button", { name: "Guardar" }));

    expect(await screen.findByText("Piqueos de mar")).toBeInTheDocument();
  });

  it("ordena vía PUT con posicion y refresca", async () => {
    montar();
    const usuario = userEvent.setup();
    await esperarLista();

    await usuario.click(
      within(filaCategoria("Cebiches y tiraditos")).getByRole("button", {
        name: "Bajar categoría",
      }),
    );

    await waitFor(() => {
      const arriba = filaCategoria("Piqueos");
      const abajo = filaCategoria("Cebiches y tiraditos");
      expect(arriba.compareDocumentPosition(abajo)).toBe(
        Node.DOCUMENT_POSITION_FOLLOWING,
      );
    });
  });

  it("desactiva una categoría vía PUT activa", async () => {
    montar();
    const usuario = userEvent.setup();
    await esperarLista();

    await usuario.click(
      within(filaCategoria("Arroces")).getByRole("button", { name: "Desactivar" }),
    );

    expect(await within(filaCategoria("Arroces")).findByText("Inactiva")).toBeInTheDocument();
  });

  it("borra una categoría vacía con confirmación", async () => {
    montar();
    const usuario = userEvent.setup();
    await esperarLista();

    await usuario.click(screen.getByRole("button", { name: "Nueva categoría" }));
    const dialogo = within(screen.getByRole("dialog"));
    await usuario.type(dialogo.getByLabelText(/Nombre de la categoría/), "Bebidas");
    await usuario.click(dialogo.getByRole("button", { name: "Crear" }));
    await screen.findByText("Bebidas");

    await usuario.click(
      within(filaCategoria("Bebidas")).getByRole("button", { name: "Borrar" }),
    );
    await usuario.click(screen.getByRole("button", { name: "Borrar categoría" }));

    expect(screen.queryByText("Bebidas")).not.toBeInTheDocument();
    expect(await screen.findByText("4 categorías · 12 platos")).toBeInTheDocument();
  });

  it("muestra el 409 del servidor al borrar una categoría con platos", async () => {
    montar();
    const usuario = userEvent.setup();
    await esperarLista();

    await usuario.click(
      within(filaCategoria("Postres")).getByRole("button", { name: "Borrar" }),
    );
    await usuario.click(screen.getByRole("button", { name: "Borrar categoría" }));

    expect(
      await screen.findByText(
        "La categoría Postres todavía tiene platos. Muévelos o bórralos antes.",
      ),
    ).toBeInTheDocument();
    expect(screen.getByText("Postres")).toBeInTheDocument();
  });

  it("muestra el estado vacío cuando el servidor no tiene carta", async () => {
    reiniciarFixturasPanel();
    sembrarCartaPanel([]);
    montar();

    expect(await screen.findByText("Todavía no hay categorías")).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: "Nueva categoría" }).length).toBe(2);
  });

  it("muestra el error del servidor con reintentar y se recupera", async () => {
    server.use(http.get(`${base}/panel/carta`, () => HttpResponse.error()));
    montar();

    expect(await screen.findByText("No pudimos cargar las categorías")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Reintentar" })).toBeInTheDocument();

    server.use(...handlersPanel);
    const usuario = userEvent.setup();
    await usuario.click(screen.getByRole("button", { name: "Reintentar" }));

    await esperarLista();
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
