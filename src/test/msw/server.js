// Servidor de MSW para Vitest (entorno jsdom, intercepta el fetch global).
// El ciclo de vida (listen/reset/close) vive en src/test/setup.js.

import { setupServer } from "msw/node";
import { handlers } from "./handlers.js";

export const server = setupServer(...handlers);
