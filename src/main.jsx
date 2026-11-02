import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import "bootstrap/dist/css/bootstrap.min.css";
// Tokens del design system de Figma y tema de Bootstrap construido sobre ellos.
import "./styles/tokens.css";
// Estilos del sitio publico.
import "./styles/public.css";
// Area de cliente: autenticacion y app de reservas.
import "./styles/cliente.css";
// Panel administrativo: shell, componentes compartidos y una hoja por seccion.
import "./styles/panel.css";
import "./styles/panel-reservas.css";
import "./styles/panel-reserva-form.css";
import "./styles/panel-calendario.css";
import "./styles/panel-mesas.css";
import "./styles/panel-carta.css";
import "./styles/panel-plato.css";
import "./styles/panel-reportes.css";
import "./styles/panel-usuarios.css";

import App from "./App.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
