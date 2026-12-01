import { MemoryRouter } from "react-router-dom";
import { render } from "@testing-library/react";
import { vi } from "vitest";

import { SiteProvider } from "@/store/SiteProvider";

/** Monta una vista del sitio publico con router y sitio, como lo hace `App`. */
export const renderConContexto = (ui, { route = "/" } = {}) =>
  render(
    <MemoryRouter initialEntries={[route]}>
      <SiteProvider>{ui}</SiteProvider>
    </MemoryRouter>,
  );

/** Estado que el sitio dejo guardado en `localStorage`. */
export const estadoGuardado = () => ({
  borrador: JSON.parse(window.localStorage.getItem("elhuarike.widget-reserva.v1") ?? "null"),
  mensajes: JSON.parse(window.localStorage.getItem("elhuarike.contacto.v1") ?? "[]"),
});

/** Portapapeles falso para probar el copiado de codigos de promo. */
export const stubPortapapeles = () => {
  const writeText = vi.fn().mockResolvedValue(undefined);
  Object.defineProperty(navigator, "clipboard", {
    value: { writeText },
    configurable: true,
  });
  return writeText;
};
