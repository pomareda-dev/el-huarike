import { beforeEach, describe, expect, it } from "vitest";
import { fireEvent, screen, within } from "@testing-library/react";

import { Inicio } from "./Inicio";
import { estadoGuardado, renderConContexto } from "@/test/renderConContexto";
import { hoyISO, sumarDias } from "@/lib/horario";
import { server } from "@/test/msw/server";
import { handlersPublico } from "@/test/msw/handlers-publico";

beforeEach(() => server.use(...handlersPublico));

// El widget de reserva vive en la seccion "Reserva en 3 pasos".
const widget = () => screen.getByRole("region", { name: "Reserva en 3 pasos" });
const campoFecha = () => within(widget()).getByLabelText(/^Fecha/);
const campoPersonas = () => within(widget()).getByLabelText(/^Personas/);
const botonReservar = () =>
  within(widget()).getByRole("link", { name: "Reservar mesa" });
const turno = (nombre) =>
  within(widget()).getByRole("button", { name: new RegExp(nombre) });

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
});
