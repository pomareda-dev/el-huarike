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
  sembrarPromocionesPanel,
} from "@/test/handlers-panel";
import { cuentaAdmin, conTokenPanel, renderPanel } from "@/test/renderPanel";
import { Promociones } from "./Promociones";

const base = urlApi();

beforeEach(() => {
  reiniciarFixturasPanel();
  conTokenPanel();
  server.use(...handlersPanel);
});

const montar = () =>
  renderPanel(<Promociones />, {
    route: "/panel/promociones",
    cuenta: cuentaAdmin(),
  });

const esperarLista = () =>
  screen.findByRole("heading", { name: "Martes de cebiche 2×1" });

/** La tarjeta de una promoción, a partir del nombre que pinta la vista. */
const tarjeta = (nombre) =>
  screen.getByRole("heading", { name: nombre }).closest("article");

const dialogo = () => within(screen.getByRole("dialog"));

const abrirCrear = async (usuario) => {
  await esperarLista();
  await usuario.click(screen.getByRole("button", { name: "Nueva promoción" }));
};

const abrirEditar = async (usuario, nombre) => {
  await esperarLista();
  await usuario.click(within(tarjeta(nombre)).getByRole("button", { name: "Editar" }));
};

describe("Promociones del panel contra /panel/promociones", () => {
  it("lista las promociones del servidor con categoría, precio y condiciones", async () => {
    montar();
    await esperarLista();

    expect(screen.getAllByRole("heading", { level: 2 })).toHaveLength(5);

    const cebiche = tarjeta("Martes de cebiche 2×1");
    expect(within(cebiche).getByText("CEBICHE2X1")).toBeInTheDocument();
    expect(within(cebiche).getByText("Almuerzos")).toBeInTheDocument();
    expect(within(cebiche).getByText("2×1")).toBeInTheDocument();
    expect(within(cebiche).getByText("Destacada")).toBeInTheDocument();
    expect(
      within(cebiche).getByText("No acumulable con otras promociones"),
    ).toBeInTheDocument();
    expect(
      within(cebiche).getByText("Vigente hasta el 31 de diciembre"),
    ).toBeInTheDocument();

    const ejecutivo = tarjeta("Almuerzo ejecutivo S/ 29");
    expect(within(ejecutivo).getByText("EJECUTIVO29")).toBeInTheDocument();
    expect(within(ejecutivo).queryByText("Destacada")).not.toBeInTheDocument();
  });

  it("muestra el estado vacío cuando el servidor no tiene promociones", async () => {
    sembrarPromocionesPanel([]);
    montar();

    expect(await screen.findByText("Sin promociones")).toBeInTheDocument();
    expect(
      screen.getByText("Crea la primera promoción para el sitio público."),
    ).toBeInTheDocument();
    // El encabezado y el estado vacío ofrecen dar de alta la primera.
    expect(
      screen.getAllByRole("button", { name: "Nueva promoción" }),
    ).toHaveLength(2);
  });

  it("muestra el error de red con reintentar y se recupera", async () => {
    server.use(
      http.get(`${base}/panel/promociones`, () => HttpResponse.error()),
    );
    montar();

    expect(
      await screen.findByText("No pudimos cargar las promociones"),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Reintentar" })).toBeInTheDocument();

    // El último handler registrado gana: reintentar ya responde bien.
    server.use(...handlersPanel);
    const usuario = userEvent.setup();
    await usuario.click(screen.getByRole("button", { name: "Reintentar" }));

    await esperarLista();
  });

  it("vuelve al login cuando la sesión no tiene permiso (403)", async () => {
    server.use(
      http.get(`${base}/panel/promociones`, () =>
        HttpResponse.json({ message: "No tienes permiso." }, { status: 403 }),
      ),
    );
    renderPanel(
      <Routes>
        <Route path="/panel/promociones" element={<Promociones />} />
        <Route path="/login" element={<p>Pantalla de login</p>} />
      </Routes>,
      { route: "/panel/promociones" },
    );

    expect(await screen.findByText("Pantalla de login")).toBeInTheDocument();
  });

  it("crea una promoción con las condiciones en líneas separadas", async () => {
    montar();
    const usuario = userEvent.setup();
    await abrirCrear(usuario);

    const formulario = dialogo();
    await usuario.type(formulario.getByLabelText(/^Nombre/), "Nueva promo de prueba");
    await usuario.type(formulario.getByLabelText(/^Vigencia/), "Todo diciembre");
    await usuario.selectOptions(formulario.getByLabelText(/^Categoría/), "familia");
    await usuario.type(
      formulario.getByLabelText(/^Código/),
      "PRUEBA10",
    );
    await usuario.type(formulario.getByLabelText(/^Precio/), "S/ 10");
    await usuario.type(
      formulario.getByLabelText(/^Condiciones/),
      "Válido de martes a domingo\nNo acumulable",
    );
    await usuario.click(
      formulario.getByRole("button", { name: "Guardar promoción" }),
    );

    expect(await screen.findByText("Promoción guardada")).toBeInTheDocument();
    const nueva = await screen.findByRole("heading", {
      name: "Nueva promo de prueba",
    });
    expect(nueva).toBeInTheDocument();

    const creada = tarjeta("Nueva promo de prueba");
    expect(within(creada).getByText("PRUEBA10")).toBeInTheDocument();
    expect(within(creada).getByText("Familia")).toBeInTheDocument();
    expect(within(creada).getByText("Válido de martes a domingo")).toBeInTheDocument();
    expect(within(creada).getByText("No acumulable")).toBeInTheDocument();
    expect(screen.getAllByRole("heading", { level: 2 })).toHaveLength(6);
  });

  it("pinta el 422 del servidor por nombre demasiado corto", async () => {
    montar();
    const usuario = userEvent.setup();
    await abrirCrear(usuario);

    const formulario = dialogo();
    await usuario.type(formulario.getByLabelText(/^Nombre/), "ab");
    await usuario.type(formulario.getByLabelText(/^Vigencia/), "Todo diciembre");
    await usuario.type(formulario.getByLabelText(/^Código/), "AB");
    await usuario.type(formulario.getByLabelText(/^Precio/), "S/ 1");
    await usuario.click(
      formulario.getByRole("button", { name: "Guardar promoción" }),
    );

    expect(
      await dialogo().findByText("El nombre debe tener al menos 3 caracteres."),
    ).toBeInTheDocument();
    expect(screen.getAllByRole("heading", { level: 2 })).toHaveLength(5);
  });

  it("pinta el 422 del servidor cuando la categoría no es válida", async () => {
    server.use(
      http.post(`${base}/panel/promociones`, () =>
        HttpResponse.json(
          {
            message: "Los datos enviados no son válidos.",
            errors: { categoria: ["Elige una categoría válida."] },
          },
          { status: 422 },
        ),
      ),
    );
    montar();
    const usuario = userEvent.setup();
    await abrirCrear(usuario);

    const formulario = dialogo();
    await usuario.type(formulario.getByLabelText(/^Nombre/), "Promo sin categoría");
    await usuario.type(formulario.getByLabelText(/^Vigencia/), "Todo diciembre");
    await usuario.type(formulario.getByLabelText(/^Código/), "SINCAT");
    await usuario.type(formulario.getByLabelText(/^Precio/), "S/ 5");
    await usuario.click(
      formulario.getByRole("button", { name: "Guardar promoción" }),
    );

    expect(
      await dialogo().findByText("Elige una categoría válida."),
    ).toBeInTheDocument();
  });

  it("destaca una promoción al editarla y refresca la tarjeta", async () => {
    montar();
    const usuario = userEvent.setup();
    await abrirEditar(usuario, "Almuerzo ejecutivo S/ 29");

    const formulario = dialogo();
    expect(formulario.getByLabelText(/^Nombre/)).toHaveValue(
      "Almuerzo ejecutivo S/ 29",
    );
    await usuario.click(formulario.getByRole("switch", { name: "Destacada" }));
    await usuario.click(
      formulario.getByRole("button", { name: "Guardar promoción" }),
    );

    expect(await screen.findByText("Promoción guardada")).toBeInTheDocument();
    expect(
      await within(tarjeta("Almuerzo ejecutivo S/ 29")).findByText("Destacada"),
    ).toBeInTheDocument();
  });

  it("desactiva una promoción desde la tarjeta y refresca su estado", async () => {
    montar();
    await esperarLista();
    const usuario = userEvent.setup();

    await usuario.click(
      screen.getByRole("switch", { name: "Promoción Martes de cebiche 2×1" }),
    );

    expect(
      await within(tarjeta("Martes de cebiche 2×1")).findByText("Inactiva"),
    ).toBeInTheDocument();
  });

  it("borra una promoción después de confirmar", async () => {
    montar();
    await esperarLista();
    const usuario = userEvent.setup();

    await usuario.click(
      within(tarjeta("Cumpleaños en El Huarike")).getByRole("button", {
        name: "Borrar",
      }),
    );
    expect(
      await screen.findByText("¿Borrar «Cumpleaños en El Huarike»?"),
    ).toBeInTheDocument();
    await usuario.click(screen.getByRole("button", { name: "Borrar promoción" }));

    expect(await screen.findByText("Promoción borrada")).toBeInTheDocument();
    await waitFor(() => {
      expect(
        screen.queryByRole("heading", { name: "Cumpleaños en El Huarike" }),
      ).not.toBeInTheDocument();
    });
    expect(screen.getAllByRole("heading", { level: 2 })).toHaveLength(4);
  });

  it("muestra el error del servidor si el borrado falla", async () => {
    server.use(
      http.delete(`${base}/panel/promociones/:id`, () =>
        HttpResponse.json(
          { message: "La promoción no se puede borrar porque está en uso." },
          { status: 409 },
        ),
      ),
    );
    montar();
    await esperarLista();
    const usuario = userEvent.setup();

    await usuario.click(
      within(tarjeta("Domingo familiar S/ 149")).getByRole("button", {
        name: "Borrar",
      }),
    );
    await usuario.click(screen.getByRole("button", { name: "Borrar promoción" }));

    expect(
      await dialogo().findByText(
        "La promoción no se puede borrar porque está en uso.",
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Domingo familiar S/ 149" }),
    ).toBeInTheDocument();
  });

  it("sube la foto de la promoción y muestra la que devuelve el servidor", async () => {
    montar();
    const usuario = userEvent.setup();
    await abrirEditar(usuario, "Martes de cebiche 2×1");

    const archivo = new File([new Uint8Array(8)], "foto.jpg", {
      type: "image/jpeg",
    });
    await usuario.upload(dialogo().getByLabelText("Cambiar foto"), archivo);

    expect(await screen.findByText("Foto actualizada")).toBeInTheDocument();
    await waitFor(() => {
      const imagenes = screen.getAllByAltText("Martes de cebiche 2×1");
      expect(
        imagenes.some((imagen) =>
          imagen.getAttribute("src")?.includes("storage/promociones/mock.jpg"),
        ),
      ).toBe(true);
    });
  });

  it("pinta el 422 del servidor si la foto no es una imagen válida", async () => {
    montar();
    const usuario = userEvent.setup();
    await abrirEditar(usuario, "Almuerzo ejecutivo S/ 29");

    const archivo = new File(["no soy una imagen"], "notas.txt", {
      type: "text/plain",
    });
    // `userEvent.upload` filtra por el `accept` del input, así que el tipo
    // inválido se dispara directo sobre el change para que llegue al servidor.
    fireEvent.change(dialogo().getByLabelText("Cambiar foto"), {
      target: { files: [archivo] },
    });

    expect(
      await screen.findByText("La foto debe ser jpg, png o webp."),
    ).toBeInTheDocument();
  });

  it("pinta el 422 del servidor si la foto pasa de 4 MB", async () => {
    montar();
    const usuario = userEvent.setup();
    await abrirEditar(usuario, "Martes de cebiche 2×1");

    const archivo = new File([new Uint8Array(4 * 1024 * 1024 + 1)], "grande.jpg", {
      type: "image/jpeg",
    });
    fireEvent.change(dialogo().getByLabelText("Cambiar foto"), {
      target: { files: [archivo] },
    });

    expect(
      await screen.findByText("La foto no puede pasar de 4 MB."),
    ).toBeInTheDocument();
  });

  it("no ofrece cambiar la foto al crear una promoción", async () => {
    montar();
    const usuario = userEvent.setup();
    await abrirCrear(usuario);

    expect(dialogo().queryByLabelText("Cambiar foto")).not.toBeInTheDocument();
    expect(
      dialogo().queryByRole("button", { name: "Cambiar foto" }),
    ).not.toBeInTheDocument();
  });
});
