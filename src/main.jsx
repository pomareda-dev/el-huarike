import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import "bootstrap/dist/css/bootstrap.min.css";
// Tokens del design system de Figma y tema de Bootstrap construido sobre ellos.
import "./styles/tokens.css";
// Estilos del sitio publico (se importan antes que los del panel para que
// `styles.css` conserve la ultima palabra en el panel de administracion).
import "./styles/public.css";
// Area de cliente: autenticacion y app de reservas.
import "./styles/cliente.css";
import "./styles.css";

import App from "./App.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
