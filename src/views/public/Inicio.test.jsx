import { beforeEach, describe, expect, it } from "vitest";
import { fireEvent, screen, within } from "@testing-library/react";
import { http, HttpResponse } from "msw";

import { Inicio } from "./Inicio";
import { estadoGuardado, renderConContexto } from "@/test/renderConContexto";
import { hoyISO, sumarDias } from "@/lib/horario";
import { server } from "@/test/msw/server";
import {
  especialidadesPublicas,
  handlersPublico,
} from "@/test/msw/handlers-publico";
import { urlApi } from "@/services/api";

beforeEach(() => server.use(...handlersPublico));

// El widget de reserva vive en la seccion "Reserva en 3 pasos".
const widget = () => screen.getByRole("region", { name: "Reserva en 3 pasos" });
const campoFecha = () => within(widget()).getByLabelText(/^Fecha/);
const campoPersonas = () => within(widget()).getByLabelText(/^Personas/);
const botonReservar = () =>
  within(widget()).getByRole("link", { name: "Reservar mesa" });
const turno = (nombre) =>
  within(widget()).getByRole("button", { name: new RegExp(nombre) });

// La seccion "Especialidades" del home se nombra con su SectionHeading.
const especialidades = () =>
  screen.getByRole("region", { name: "Lo que más se pide" });

describe("Inicio", () => {
  it("presenta el claim y los dos accesos del hero", () => {
    renderConContexto(<Inicio />, { route: "/" });

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "La frescura de nuestro mar en un solo lugar",
    );
    expect(screen.getAllByRole("link", { name: "Ver la carta" })[0]).toHaveAttribute(
      "href",
      "/carta",
    );
  });

  it("no deja reservar sin fecha ni turno", () => {
    renderConContexto(<Inicio />, { route: "/" });

    expect(botonReservar()).toHaveAttribute("aria-disabled", "true");

    fireEvent.blur(campoFecha());

    expect(screen.getByText("Elige la fecha de tu reserva")).toBeVisible();
    expect(screen.getByText("Elige el turno")).toBeVisible();
  });

  it("rechaza una fecha pasada", () => {
    renderConContexto(<Inicio />, { route: "/" });

    fireEvent.change(campoFecha(), { target: { value: sumarDias(new Date(), -1) } });
    fireEvent.blur(campoFecha());

    expect(
      screen.getByText("No puedes reservar para una fecha que ya pasó"),
    ).toBeVisible();
    expect(botonReservar()).toHaveAttribute("aria-disabled", "true");
  });

  it("muestra los turnos del API y habilita una selección válida", async () => {
    renderConContexto(<Inicio />, { route: "/" });
    await screen.findByRole("button", { name: /Almuerzo/ });

    // proximo lunes a partir de hoy
    let fecha = new Date();
    while (fecha.getDay() !== 1) {
      fecha = new Date(fecha.getFullYear(), fecha.getMonth(), fecha.getDate() + 1);
    }

    fireEvent.change(campoFecha(), { target: { value: hoyISO(fecha) } });
    fireEvent.click(turno("Almuerzo"));
    fireEvent.blur(campoFecha());

    expect(within(widget()).getByRole("button", { name: /^Desayuno/ })).toBeVisible();
    expect(botonReservar()).not.toHaveAttribute("aria-disabled");
  });

  it("guarda el borrador y habilita el CTA cuando la seleccion es válida", async () => {
    renderConContexto(<Inicio />, { route: "/" });
    await screen.findByRole("button", { name: /Almuerzo/ });

    const manana = sumarDias(new Date(), 1);
    fireEvent.change(campoFecha(), { target: { value: manana } });
    fireEvent.change(campoPersonas(), { target: { value: "6" } });
    fireEvent.click(turno("Almuerzo"));

    expect(botonReservar()).not.toHaveAttribute("aria-disabled");
    expect(botonReservar()).toHaveAttribute("href", "/login");
    expect(estadoGuardado().borrador).toEqual({
      fecha: manana,
      personas: 6,
      turno: "almuerzo",
    });
  });

  it("deja lista la fecha y las personas para /reservar al apretar Reservar mesa", async () => {
    renderConContexto(<Inicio />, { route: "/" });
    await screen.findByRole("button", { name: /Almuerzo/ });

    const manana = sumarDias(new Date(), 1);
    fireEvent.change(campoFecha(), { target: { value: manana } });
    fireEvent.change(campoPersonas(), { target: { value: "5" } });
    fireEvent.click(turno("Almuerzo"));

    fireEvent.click(botonReservar());

    // Solo viajan fecha y personas; el turno se elige de nuevo en /reservar.
    expect(
      JSON.parse(window.localStorage.getItem("elhuarike.seleccion-reserva.v1")),
    ).toEqual({ fecha: manana, personas: 5 });
  });

  it("avisa cuando el grupo supera las 12 personas", () => {
    renderConContexto(<Inicio />, { route: "/" });

    fireEvent.change(campoPersonas(), { target: { value: "16" } });

    expect(
      screen.getByText(/Para grupos de más de 12 personas/),
    ).toBeVisible();
  });

  it("muestra el estado y los horarios devueltos por la API", async () => {
    renderConContexto(<Inicio />, { route: "/" });
    await screen.findByText("Desayunos");

    expect(screen.getAllByText(/Abierto ahora|Cerrado/).length).toBeGreaterThan(0);
    expect(screen.getByText("Desayunos")).toBeVisible();
    expect(screen.getByText("Almuerzos")).toBeVisible();
  });

  it("muestra las especialidades que devuelve la API con precio y badge", async () => {
    renderConContexto(<Inicio />, { route: "/" });
    const seccion = especialidades();

    await within(seccion).findByRole("heading", {
      level: 3,
      name: "Jalea real",
    });

    especialidadesPublicas.especialidades.forEach((plato) => {
      expect(
        within(seccion).getByRole("heading", { level: 3, name: plato.nombre }),
      ).toBeVisible();
      expect(within(seccion).getByText(`S/ ${plato.precio}`)).toBeVisible();
    });

    // Solo el plato con etiqueta lleva badge.
    expect(within(seccion).getAllByText("Más pedido")).toHaveLength(1);
  });

  it("no deja rastro de las especialidades estáticas anteriores", async () => {
    renderConContexto(<Inicio />, { route: "/" });
    const seccion = especialidades();

    await within(seccion).findByRole("heading", {
      level: 3,
      name: "Jalea real",
    });

    ["Cebiche clásico", "Arroz con mariscos", "Causa crocante", "El marinero"].forEach(
      (nombre) => {
        expect(within(seccion).queryByText(nombre)).toBeNull();
      },
    );
  });

  it("muestra el estado vacío cuando no hay especialidades", async () => {
    server.use(
      http.get(`${urlApi()}/especialidades`, () =>
        HttpResponse.json({ especialidades: [] }),
      ),
    );
    renderConContexto(<Inicio />, { route: "/" });
    const seccion = especialidades();

    expect(
      await within(seccion).findByText("No hay especialidades disponibles"),
    ).toBeVisible();
    expect(
      within(seccion).getByRole("heading", { name: "Lo que más se pide" }),
    ).toBeVisible();
    especialidadesPublicas.especialidades.forEach((plato) => {
      expect(within(seccion).queryByText(plato.nombre)).toBeNull();
    });
  });

  it("avisa cuando falla la carga de especialidades", async () => {
    server.use(
      http.get(`${urlApi()}/especialidades`, () =>
        HttpResponse.json({ message: "boom" }, { status: 500 }),
      ),
    );
    renderConContexto(<Inicio />, { route: "/" });
    const seccion = especialidades();

    expect(
      await within(seccion).findByText("No pudimos cargar las especialidades"),
    ).toBeVisible();
    expect(within(seccion).queryByText("Jalea real")).toBeNull();
  });
});
