import { beforeEach, describe, expect, it } from "vitest";
import { fireEvent, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Route, Routes } from "react-router-dom";
import { http, HttpResponse } from "msw";

import { urlApi } from "@/services/api";
import { server } from "@/test/msw/server";
import {
  handlersPanel,
  reiniciarFixturasPanel,
  sembrarHorariosPanel,
  sembrarTurnosPanel,
} from "@/test/handlers-panel";
import { cuentaAdmin, conTokenPanel, renderPanel } from "@/test/renderPanel";
import { Horarios } from "./Horarios";

const base = urlApi();

beforeEach(() => {
  reiniciarFixturasPanel();
  conTokenPanel();
  server.use(...handlersPanel);
});

const montar = () =>
  renderPanel(<Horarios />, {
    route: "/panel/horarios",
    cuenta: cuentaAdmin(),
  });

const fila = (nombre) => screen.getByText(nombre).closest("tr");
const dialogo = () => within(screen.getByRole("dialog"));

/** Franja sin reservas futuras: se puede borrar en cualquiera de los dos días. */
const franjaLibre = () => ({
  id: 9,
  nombre: "Madrugadas",
  dias: [1, 2],
  abre: "03:00",
  cierra: "04:00",
  activa: true,
  actualizado_en: "2024-11-30T02:04:00.000-05:00",
});

/** Turno sin reservas futuras: ningún fixture de reservas lo usa. */
const turnoLibre = () => ({
  id: "brunch",
  nombre: "Brunch",
  slots: ["10:00", "10:30"],
  activa: true,
  actualizado_en: "2024-11-30T02:04:00.000-05:00",
});

const abrirFranja = async (nombre = "Nueva franja") => {
  const usuario = userEvent.setup();
  await usuario.click(screen.getByRole("button", { name: nombre }));
  return usuario;
};

describe("Horarios del panel contra /panel/horarios y /panel/turnos", () => {
  it("pinta las franjas y los turnos que devuelve el servidor", async () => {
    montar();

    expect(
      await screen.findByRole("heading", { name: "Franjas de atención" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Turnos y horarios de reserva" }),
    ).toBeInTheDocument();

    // Franjas: nombre, días cortos (0 = domingo) y abre–cierra del servidor.
    expect(await screen.findByText("Desayunos")).toBeInTheDocument();
    expect(within(fila("Desayunos")).getByText("Ma Mi Ju Vi Sa Do")).toBeInTheDocument();
    expect(within(fila("Desayunos")).getByText("08:00–12:00")).toBeInTheDocument();
    expect(within(fila("Almuerzos")).getByText("Lu Ma Mi Ju Vi Sa Do")).toBeInTheDocument();
    expect(within(fila("Almuerzos")).getByText("12:00–17:00")).toBeInTheDocument();

    // Turnos: nombre, id slug y slots tal como los manda el servidor.
    expect(within(fila("Almuerzo")).getByText("almuerzo")).toBeInTheDocument();
    expect(
      within(fila("Almuerzo")).getByText("12:00, 12:30, 13:00, 13:30"),
    ).toBeInTheDocument();
    expect(within(fila("Cena")).getByText("cena")).toBeInTheDocument();
    expect(
      within(fila("Cena")).getByText("19:00, 19:30, 20:00, 20:30, 21:00, 21:30"),
    ).toBeInTheDocument();
  });

  it("muestra el esqueleto de carga en las dos secciones antes de los datos", async () => {
    montar();

    // Sincrónico: la primera respuesta todavía no llegó.
    expect(document.querySelectorAll(".panel-skeleton")).toHaveLength(6);

    expect(await screen.findByText("Desayunos")).toBeInTheDocument();
    expect(document.querySelectorAll(".panel-skeleton")).toHaveLength(0);
  });

  it("crea una franja con días y horas y la pinta desde el servidor", async () => {
    montar();
    await screen.findByText("Desayunos");

    const usuario = await abrirFranja();
    const modal = dialogo();
    await usuario.type(modal.getByLabelText(/Nombre de la franja/), "Brunch");
    await usuario.click(modal.getByRole("button", { name: "lunes" }));
    await usuario.click(modal.getByRole("button", { name: "martes" }));
    fireEvent.change(modal.getByLabelText(/^Abre/), { target: { value: "09:00" } });
    fireEvent.change(modal.getByLabelText(/^Cierra/), { target: { value: "11:30" } });
    await usuario.click(modal.getByRole("button", { name: "Guardar franja" }));

    expect(await screen.findByText("Brunch")).toBeInTheDocument();
    expect(within(fila("Brunch")).getByText("Lu Ma")).toBeInTheDocument();
    expect(within(fila("Brunch")).getByText("09:00–11:30")).toBeInTheDocument();
  });

  it("pinta el 422 del servidor al crear una franja sin días", async () => {
    montar();
    await screen.findByText("Desayunos");

    const usuario = await abrirFranja();
    const modal = dialogo();
    await usuario.type(modal.getByLabelText(/Nombre de la franja/), "Sin días");
    await usuario.click(modal.getByRole("button", { name: "Guardar franja" }));

    expect(await modal.findByText("Elige al menos un día.")).toBeInTheDocument();
    expect(screen.queryByText("Sin días")).not.toBeInTheDocument();
  });

  it("pinta el 422 del servidor cuando el cierre no es posterior a la apertura", async () => {
    montar();
    await screen.findByText("Desayunos");

    const usuario = await abrirFranja();
    const modal = dialogo();
    await usuario.type(modal.getByLabelText(/Nombre de la franja/), "Nocturna");
    await usuario.click(modal.getByRole("button", { name: "lunes" }));
    fireEvent.change(modal.getByLabelText(/^Abre/), { target: { value: "20:00" } });
    fireEvent.change(modal.getByLabelText(/^Cierra/), { target: { value: "18:00" } });
    await usuario.click(modal.getByRole("button", { name: "Guardar franja" }));

    expect(
      await modal.findByText("El cierre debe ser posterior a la apertura."),
    ).toBeInTheDocument();
    expect(screen.queryByText("Nocturna")).not.toBeInTheDocument();
  });

  it("edita las horas de una franja existente", async () => {
    montar();
    await screen.findByText("Desayunos");

    const usuario = userEvent.setup();
    await usuario.click(within(fila("Desayunos")).getByRole("button", { name: "Editar" }));
    const modal = dialogo();
    expect(modal.getByLabelText(/Nombre de la franja/)).toHaveValue("Desayunos");
    fireEvent.change(modal.getByLabelText(/^Cierra/), { target: { value: "11:30" } });
    await usuario.click(modal.getByRole("button", { name: "Guardar franja" }));

    expect(await screen.findByText("08:00–11:30")).toBeInTheDocument();
  });

  it("crea un turno con id slug y slots", async () => {
    montar();
    await screen.findByText("Almuerzo");

    const usuario = userEvent.setup();
    await usuario.click(screen.getByRole("button", { name: "Nuevo turno" }));
    const modal = dialogo();
    await usuario.type(modal.getByLabelText(/Id \(slug\)/), "brunch");
    await usuario.type(modal.getByLabelText(/Nombre del turno/), "Brunch");
    await usuario.type(modal.getByLabelText(/Horarios/), "16:00, 16:30");
    await usuario.click(modal.getByRole("button", { name: "Guardar turno" }));

    expect(await screen.findByText("Brunch")).toBeInTheDocument();
    expect(within(fila("Brunch")).getByText("brunch")).toBeInTheDocument();
    expect(within(fila("Brunch")).getByText("16:00, 16:30")).toBeInTheDocument();
  });

  it("pinta el 422 del servidor cuando los slots están desordenados", async () => {
    montar();
    await screen.findByText("Almuerzo");

    const usuario = userEvent.setup();
    await usuario.click(screen.getByRole("button", { name: "Nuevo turno" }));
    const modal = dialogo();
    await usuario.type(modal.getByLabelText(/Id \(slug\)/), "merienda");
    await usuario.type(modal.getByLabelText(/Nombre del turno/), "Merienda");
    await usuario.type(modal.getByLabelText(/Horarios/), "17:00, 16:30");
    await usuario.click(modal.getByRole("button", { name: "Guardar turno" }));

    expect(
      await modal.findByText("Ordena los horarios de menor a mayor."),
    ).toBeInTheDocument();
    expect(screen.queryByText("Merienda")).not.toBeInTheDocument();
  });

  it("pinta el 422 del servidor cuando los slots se repiten", async () => {
    montar();
    await screen.findByText("Almuerzo");

    const usuario = userEvent.setup();
    await usuario.click(screen.getByRole("button", { name: "Nuevo turno" }));
    const modal = dialogo();
    await usuario.type(modal.getByLabelText(/Id \(slug\)/), "merienda");
    await usuario.type(modal.getByLabelText(/Nombre del turno/), "Merienda");
    await usuario.type(modal.getByLabelText(/Horarios/), "16:00 16:00");
    await usuario.click(modal.getByRole("button", { name: "Guardar turno" }));

    expect(
      await modal.findByText("Los horarios no pueden repetirse."),
    ).toBeInTheDocument();
  });

  it("pinta el 422 del servidor cuando el id del turno ya existe", async () => {
    montar();
    await screen.findByText("Almuerzo");

    const usuario = userEvent.setup();
    await usuario.click(screen.getByRole("button", { name: "Nuevo turno" }));
    const modal = dialogo();
    await usuario.type(modal.getByLabelText(/Id \(slug\)/), "cena");
    await usuario.type(modal.getByLabelText(/Nombre del turno/), "Cena bis");
    await usuario.type(modal.getByLabelText(/Horarios/), "22:00");
    await usuario.click(modal.getByRole("button", { name: "Guardar turno" }));

    expect(
      await modal.findByText("Ya existe un turno con ese id."),
    ).toBeInTheDocument();
  });

  it("edita los slots de un turno sin pedir el id", async () => {
    montar();
    await screen.findByText("Cena");

    const usuario = userEvent.setup();
    await usuario.click(within(fila("Cena")).getByRole("button", { name: "Editar" }));
    const modal = dialogo();
    expect(modal.queryByLabelText(/Id \(slug\)/)).not.toBeInTheDocument();

    await usuario.clear(modal.getByLabelText(/Horarios/));
    await usuario.type(modal.getByLabelText(/Horarios/), "19:00, 19:30");
    await usuario.click(modal.getByRole("button", { name: "Guardar turno" }));

    expect(await screen.findByText("19:00, 19:30")).toBeInTheDocument();
  });

  it("desactiva y reactiva una franja con el interruptor y recarga", async () => {
    montar();
    await screen.findByText("Desayunos");

    const usuario = userEvent.setup();
    const interruptor = screen.getByRole("switch", { name: "Franja Desayunos activa" });
    expect(interruptor).toHaveAttribute("aria-checked", "true");

    await usuario.click(interruptor);
    expect(await within(fila("Desayunos")).findByText("Inactiva")).toBeInTheDocument();

    await usuario.click(screen.getByRole("switch", { name: "Franja Desayunos activa" }));
    expect(await within(fila("Desayunos")).findByText("Activa")).toBeInTheDocument();
  });

  it("desactiva y reactiva un turno con el interruptor y recarga", async () => {
    montar();
    await screen.findByText("Cena");

    const usuario = userEvent.setup();
    const interruptor = screen.getByRole("switch", { name: "Turno Cena activo" });

    await usuario.click(interruptor);
    expect(await within(fila("Cena")).findByText("Inactiva")).toBeInTheDocument();

    await usuario.click(screen.getByRole("switch", { name: "Turno Cena activo" }));
    expect(await within(fila("Cena")).findByText("Activa")).toBeInTheDocument();
  });

  it("muestra el 409 del servidor al borrar una franja con reservas futuras", async () => {
    montar();
    await screen.findByText("Almuerzos");

    const usuario = userEvent.setup();
    await usuario.click(within(fila("Almuerzos")).getByRole("button", { name: "Borrar" }));
    expect(screen.getByText("¿Borrar la franja Almuerzos?")).toBeInTheDocument();
    await usuario.click(screen.getByRole("button", { name: "Borrar franja" }));

    expect(
      await screen.findByText(
        "La franja Almuerzos tiene reservas futuras. Desactívala en su lugar.",
      ),
    ).toBeInTheDocument();
    expect(screen.getByText("Almuerzos")).toBeInTheDocument();
  });

  it("muestra el 409 del servidor al borrar un turno con reservas futuras", async () => {
    montar();
    await screen.findByText("Cena");

    const usuario = userEvent.setup();
    await usuario.click(within(fila("Cena")).getByRole("button", { name: "Borrar" }));
    expect(screen.getByText("¿Borrar el turno Cena?")).toBeInTheDocument();
    await usuario.click(screen.getByRole("button", { name: "Borrar turno" }));

    expect(
      await screen.findByText(
        "El turno Cena tiene reservas futuras. Desactívalo en su lugar.",
      ),
    ).toBeInTheDocument();
    expect(screen.getByText("Cena")).toBeInTheDocument();
  });

  it("borra una franja sin reservas futuras y deja el vacío de la sección", async () => {
    sembrarHorariosPanel([franjaLibre()]);
    montar();
    await screen.findByText("Madrugadas");

    const usuario = userEvent.setup();
    await usuario.click(within(fila("Madrugadas")).getByRole("button", { name: "Borrar" }));
    await usuario.click(screen.getByRole("button", { name: "Borrar franja" }));

    expect(await screen.findByText("Sin franjas configuradas")).toBeInTheDocument();
    expect(screen.queryByText("Madrugadas")).not.toBeInTheDocument();
  });

  it("borra un turno sin reservas futuras y deja el vacío de la sección", async () => {
    sembrarTurnosPanel([turnoLibre()]);
    montar();
    await screen.findByText("Brunch");

    const usuario = userEvent.setup();
    await usuario.click(within(fila("Brunch")).getByRole("button", { name: "Borrar" }));
    await usuario.click(screen.getByRole("button", { name: "Borrar turno" }));

    expect(await screen.findByText("Sin turnos configurados")).toBeInTheDocument();
    expect(screen.queryByText("Brunch")).not.toBeInTheDocument();
  });

  it("muestra el vacío de cada sección cuando el servidor no tiene datos", async () => {
    sembrarHorariosPanel([]);
    sembrarTurnosPanel([]);
    montar();

    expect(await screen.findByText("Sin franjas configuradas")).toBeInTheDocument();
    expect(screen.getByText("Sin turnos configurados")).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: "Nueva franja" })).toHaveLength(2);
    expect(screen.getAllByRole("button", { name: "Nuevo turno" })).toHaveLength(2);
  });

  it("muestra el error de red con reintentar y se recupera", async () => {
    server.use(http.get(`${base}/panel/horarios`, () => HttpResponse.error()));
    montar();

    expect(
      await screen.findByText("No pudimos cargar los horarios"),
    ).toBeInTheDocument();
    // Los turnos cargaron bien: sus filas ya están en pantalla.
    expect(screen.getByText("Almuerzo")).toBeInTheDocument();

    server.use(...handlersPanel);
    const usuario = userEvent.setup();
    await usuario.click(screen.getByRole("button", { name: "Reintentar" }));

    expect(await screen.findByText("Desayunos")).toBeInTheDocument();
    expect(screen.queryByText("No pudimos cargar los horarios")).not.toBeInTheDocument();
  });

  it("vuelve al login cuando la sesión no tiene permiso (403)", async () => {
    server.use(
      http.get(`${base}/panel/horarios`, () =>
        HttpResponse.json({ message: "No tienes permiso." }, { status: 403 }),
      ),
    );
    renderPanel(
      <Routes>
        <Route path="/panel/horarios" element={<Horarios />} />
        <Route path="/login" element={<p>Pantalla de login</p>} />
      </Routes>,
      { route: "/panel/horarios" },
    );

    expect(await screen.findByText("Pantalla de login")).toBeInTheDocument();
  });
});
