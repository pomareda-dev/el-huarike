import { beforeEach, describe, expect, it } from "vitest";
import { fireEvent, screen, waitFor, within } from "@testing-library/react";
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
import { cuentaAdmin, conTokenPanel, renderPanel } from "@/test/renderPanel";
import { Carta } from "./Carta";
import { Categorias } from "./Categorias";
import { PlatoEditar } from "./PlatoEditar";

const base = urlApi();

const App = () => (
  <Routes>
    <Route path="/panel/carta" element={<p>Lista de carta</p>} />
    <Route path="/panel/carta/categorias" element={<Categorias />} />
    <Route path="/panel/carta/nueva" element={<PlatoEditar />} />
    <Route path="/panel/carta/:platoId" element={<PlatoEditar />} />
  </Routes>
);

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

describe("Formulario de plato contra /panel/platos", () => {
  beforeEach(() => {
    reiniciarFixturasPanel();
    conTokenPanel();
    server.use(...handlersPanel);
  });

  const montarPlato = (route) =>
    renderPanel(<App />, { route, cuenta: cuentaAdmin() });

  const campoPrecio = () => screen.getByLabelText(/Precio/);

  const esperarFormulario = async (nombre) => {
    const campoNombre = await screen.findByLabelText(/Nombre del plato/);
    expect(campoNombre).toHaveValue(nombre);
    return campoNombre;
  };

  it("precarga el plato del servidor y guarda el precio editado", async () => {
    montarPlato("/panel/carta/1");
    const usuario = userEvent.setup();

    await esperarFormulario("Cebiche clásico");
    await usuario.clear(campoPrecio());
    await usuario.type(campoPrecio(), "50");
    await usuario.click(screen.getByRole("button", { name: "Guardar cambios" }));

    expect(await screen.findByText("Lista de carta")).toBeInTheDocument();
  });

  it("pinta el 422 del precio y se queda en el formulario", async () => {
    montarPlato("/panel/carta/1");
    const usuario = userEvent.setup();

    await esperarFormulario("Cebiche clásico");
    await usuario.clear(campoPrecio());
    await usuario.click(screen.getByRole("button", { name: "Guardar cambios" }));

    expect(await screen.findByText("El precio debe ser mayor a 0.")).toBeInTheDocument();
    expect(document.activeElement).toBe(campoPrecio());
    expect(screen.queryByText("Lista de carta")).not.toBeInTheDocument();
    expect(campoPrecio()).toHaveValue(null);
  });

  it("pinta el 422 del nombre corto y enfoca el nombre", async () => {
    montarPlato("/panel/carta/1");
    const usuario = userEvent.setup();

    const campoNombre = await esperarFormulario("Cebiche clásico");
    await usuario.clear(campoNombre);
    await usuario.type(campoNombre, "ab");
    await usuario.click(screen.getByRole("button", { name: "Guardar cambios" }));

    expect(
      await screen.findByText("El nombre del plato debe tener al menos 3 caracteres."),
    ).toBeInTheDocument();
    expect(document.activeElement).toBe(campoNombre);
    expect(screen.queryByText("Lista de carta")).not.toBeInTheDocument();
  });

  it("crea un plato vía POST y vuelve a la carta", async () => {
    const vista = montarPlato("/panel/carta/nueva");
    const usuario = userEvent.setup();

    await esperarFormulario("");
    await usuario.type(screen.getByLabelText(/Nombre del plato/), "Causa limeña");
    await usuario.type(campoPrecio(), "28");
    await usuario.click(screen.getByRole("button", { name: "Crear plato" }));
    expect(await screen.findByText("Lista de carta")).toBeInTheDocument();

    vista.unmount();
    renderPanel(<Carta />, { route: "/panel/carta", cuenta: cuentaAdmin() });

    // El POST del servidor creó el plato en la primera categoría de la carta.
    await screen.findByText("13 platos en 4 categorías · 12 disponibles · 1 agotado");
    const grupo = screen.getByText("Cebiches y tiraditos").closest(".panel-carta__grupo");
    expect(within(grupo).getAllByText("Causa limeña").length).toBeGreaterThan(0);
  });

  it("mueve el plato de categoría con el PUT y la carta lo muestra en Piqueos", async () => {
    const vista = montarPlato("/panel/carta/1");
    const usuario = userEvent.setup();

    await esperarFormulario("Cebiche clásico");
    await usuario.selectOptions(screen.getByLabelText(/Categoría/), "Piqueos");
    await usuario.click(screen.getByRole("button", { name: "Guardar cambios" }));
    expect(await screen.findByText("Lista de carta")).toBeInTheDocument();

    vista.unmount();
    renderPanel(<Carta />, { route: "/panel/carta", cuenta: cuentaAdmin() });

    await screen.findByText("12 platos en 4 categorías · 11 disponibles · 1 agotado");
    const grupo = screen.getByText("Piqueos").closest(".panel-carta__grupo");
    expect(within(grupo).getAllByText("Cebiche clásico").length).toBeGreaterThan(0);
  });

  it("avisa cuando el plato no existe, solo después de cargar", async () => {
    montarPlato("/panel/carta/999");

    // Mientras la carta viaja, el formulario no puede afirmar que no existe.
    expect(screen.queryByText("No encontramos ese plato")).not.toBeInTheDocument();
    expect(await screen.findByText("No encontramos ese plato")).toBeInTheDocument();
  });

  it("borra el plato con confirmación y la carta queda con 11", async () => {
    const vista = montarPlato("/panel/carta/12");
    const usuario = userEvent.setup();

    await esperarFormulario("Picarones");
    await usuario.click(screen.getByRole("button", { name: "Borrar plato" }));
    const dialogo = within(screen.getByRole("dialog"));
    expect(dialogo.getByText("¿Borrar Picarones?")).toBeInTheDocument();
    await usuario.click(dialogo.getByRole("button", { name: "Borrar plato" }));

    expect(await screen.findByText("Lista de carta")).toBeInTheDocument();

    vista.unmount();
    renderPanel(<Carta />, { route: "/panel/carta", cuenta: cuentaAdmin() });

    await screen.findByText("11 platos en 4 categorías · 10 disponibles · 1 agotado");
    expect(screen.queryByText("Picarones")).not.toBeInTheDocument();
  });

  it("muestra el error de carga con reintentar y se recupera", async () => {
    server.use(http.get(`${base}/panel/carta`, () => HttpResponse.error()));
    montarPlato("/panel/carta/1");

    expect(await screen.findByText("No pudimos cargar el plato")).toBeInTheDocument();

    server.use(...handlersPanel);
    const usuario = userEvent.setup();
    await usuario.click(screen.getByRole("button", { name: "Reintentar" }));

    await esperarFormulario("Cebiche clásico");
  });

  it("sube la foto del plato y muestra la que devuelve el servidor", async () => {
    montarPlato("/panel/carta/1");
    const usuario = userEvent.setup();

    await esperarFormulario("Cebiche clásico");
    const archivo = new File([new Uint8Array(8)], "foto.jpg", {
      type: "image/jpeg",
    });
    await usuario.upload(screen.getByLabelText("Cambiar foto"), archivo);

    expect(await screen.findByText("Foto actualizada")).toBeInTheDocument();
    await waitFor(() => {
      const imagenes = screen.getAllByAltText("Cebiche clásico");
      expect(
        imagenes.some((imagen) =>
          imagen.getAttribute("src")?.includes("storage/platos/mock.jpg"),
        ),
      ).toBe(true);
    });
  });

  it("pinta el 422 del servidor si el archivo no es una imagen válida", async () => {
    montarPlato("/panel/carta/1");

    await esperarFormulario("Cebiche clásico");
    const archivo = new File(["no soy una imagen"], "notas.txt", {
      type: "text/plain",
    });
    // `userEvent.upload` filtra por el `accept` del input, así que el tipo
    // inválido se dispara directo sobre el change para que llegue al servidor.
    fireEvent.change(screen.getByLabelText("Cambiar foto"), {
      target: { files: [archivo] },
    });

    expect(
      await screen.findByText("La foto debe ser jpg, png o webp."),
    ).toBeInTheDocument();
    expect(screen.queryAllByAltText("Cebiche clásico")).toHaveLength(0);
  });

  it("pinta el 422 del servidor si la foto pasa de 4 MB", async () => {
    montarPlato("/panel/carta/1");

    await esperarFormulario("Cebiche clásico");
    const archivo = new File([new Uint8Array(4 * 1024 * 1024 + 1)], "grande.jpg", {
      type: "image/jpeg",
    });
    fireEvent.change(screen.getByLabelText("Cambiar foto"), {
      target: { files: [archivo] },
    });

    expect(
      await screen.findByText("La foto no puede pasar de 4 MB."),
    ).toBeInTheDocument();
    expect(screen.queryAllByAltText("Cebiche clásico")).toHaveLength(0);
  });

  it("no ofrece cambiar la foto al crear un plato", async () => {
    montarPlato("/panel/carta/nueva");

    await esperarFormulario("");
    expect(
      screen.queryByRole("button", { name: "Cambiar foto" }),
    ).not.toBeInTheDocument();
    expect(screen.queryByLabelText("Cambiar foto")).not.toBeInTheDocument();
  });
});
