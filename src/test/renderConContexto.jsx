import { MemoryRouter } from "react-router-dom";
import { render } from "@testing-library/react";
import { vi } from "vitest";

import { SiteProvider } from "@/store/SiteProvider";

/** Monta una vista con router y store, como lo hace `App`. */
export const renderConContexto = (ui, { route = "/" } = {}) =>
  render(
    <MemoryRouter initialEntries={[route]}>
      <SiteProvider>{ui}</SiteProvider>
    </MemoryRouter>,
  );

/** Estado que el sitio dejo guardado en `localStorage`. */
export const estadoGuardado = () => {
  const crudo = window.localStorage.getItem("elhuarike.sitio.v1");
  return crudo ? JSON.parse(crudo) : null;
};

/** Portapapeles falso para probar el copiado de codigos de promo. */
export const stubPortapapeles = () => {
  const writeText = vi.fn().mockResolvedValue(undefined);
  Object.defineProperty(navigator, "clipboard", {
    value: { writeText },
    configurable: true,
  });
  return writeText;
};
