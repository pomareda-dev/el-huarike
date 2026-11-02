import { describe, expect, it } from "vitest";
import { fireEvent, screen } from "@testing-library/react";

import { Contacto } from "./Contacto";
import { estadoGuardado, renderConContexto } from "@/test/renderConContexto";

const escribir = (etiqueta, valor) =>
  fireEvent.change(screen.getByLabelText(new RegExp(`^${etiqueta}`)), {
    target: { value: valor },
  });

const completarFormulario = () => {
  escribir("Nombre completo", "Lucía Ramírez");
  escribir("Teléfono", "+51 987 654 321");
  escribir("Correo", "lucia@correo.com");
  fireEvent.change(screen.getByLabelText(/^Motivo/), {
    target: { value: "reserva-grupal" },
  });
  escribir("Mensaje", "Quisiera reservar para 10 personas el sábado.");
  fireEvent.click(screen.getByLabelText(/He leído y acepto/));
};

describe("Contacto", () => {
  it("no envía el formulario vacío y avisa qué falta en cada campo", () => {
    renderConContexto(<Contacto />, { route: "/contacto" });

    fireEvent.click(screen.getByRole("button", { name: "Enviar mensaje" }));

    expect(screen.getByText("Escribe tu nombre completo")).toBeVisible();
    expect(
      screen.getByText("Escribe un teléfono válido (6 a 15 dígitos)"),
    ).toBeVisible();
    expect(
      screen.getByText(
        "Escribe un correo válido, por ejemplo nombre@correo.com",
      ),
    ).toBeVisible();
    expect(screen.getByText("Elige el motivo del mensaje")).toBeVisible();
    expect(
      screen.getByText("Cuéntanos un poco más (mínimo 10 caracteres)"),
    ).toBeVisible();
    expect(
      screen.getByText("Necesitamos tu aceptación para tratar tus datos"),
    ).toBeVisible();

    expect(screen.queryByText("Mensaje enviado")).not.toBeInTheDocument();
    expect(estadoGuardado()?.mensajes ?? []).toHaveLength(0);
  });

  it("valida en vivo al salir del campo y deja de marcar cuando se corrige", () => {
    renderConContexto(<Contacto />, { route: "/contacto" });

    const nombre = screen.getByLabelText(/^Nombre completo/);
    fireEvent.blur(nombre);
    expect(screen.getByText("Escribe tu nombre completo")).toBeVisible();

    fireEvent.change(nombre, { target: { value: "Ana" } });
    expect(
      screen.queryByText("Escribe tu nombre completo"),
    ).not.toBeInTheDocument();
  });

  it("envía un mensaje válido, lo guarda y muestra el panel de éxito", () => {
    renderConContexto(<Contacto />, { route: "/contacto" });

    completarFormulario();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Enviar mensaje" }));

    // hay dos "Mensaje enviado": el panel de éxito y el aviso flotante
    expect(
      screen.getByRole("heading", { name: "Mensaje enviado" }),
    ).toBeVisible();
    expect(screen.getByText("Tus mensajes en este navegador")).toBeVisible();
    expect(screen.getByText(/Lucía Ramírez · Reserva grupal/)).toBeVisible();

    const guardado = estadoGuardado();
    expect(guardado.mensajes).toHaveLength(1);
    expect(guardado.mensajes[0]).toMatchObject({
      nombre: "Lucía Ramírez",
      motivo: "reserva-grupal",
    });
  });

  it("permite borrar el historial guardado", () => {
    renderConContexto(<Contacto />, { route: "/contacto" });

    completarFormulario();
    fireEvent.click(screen.getByRole("button", { name: "Enviar mensaje" }));
    expect(screen.getByText("Tus mensajes en este navegador")).toBeVisible();

    fireEvent.click(screen.getByRole("button", { name: "Borrar historial" }));

    expect(
      screen.queryByText("Tus mensajes en este navegador"),
    ).not.toBeInTheDocument();
    expect(estadoGuardado().mensajes).toEqual([]);
  });

  it("precarga el motivo desde la URL", () => {
    renderConContexto(<Contacto />, {
      route: "/contacto?motivo=evento-privado",
    });

    expect(screen.getByLabelText(/^Motivo/)).toHaveValue("evento-privado");
  });
});
