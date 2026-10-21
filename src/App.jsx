import { BrowserRouter as Router, Route, Routes } from "react-router-dom";

import { AppLayout } from "@/layout/AppLayout";
import { PanelLayout } from "@/layout/PanelLayout";

import { Inicio } from "@/views/Inicio";
import { Nosotros } from "@/views/Nosotros";
import { Servicios } from "@/views/Servicios";
import { Contacto } from "@/views/Contacto";
import { Login } from "@/views/Login";
import { Panel } from "@/views/Panel";
import { Listarmesa } from "@/views/Listarmesa";

const App = () => {
  return (
    <Router>
      <Routes>
        {/* Sitio público: AppLayout con Navegacion y Footer */}
        <Route element={<AppLayout />}>
          <Route path="/" element={<Inicio />} />
          <Route path="/nosotros" element={<Nosotros />} />
          <Route path="/servicios" element={<Servicios />} />
          <Route path="/contacto" element={<Contacto />} />
        </Route>

        {/* Panel de administración: PanelLayout con Panelbarra y Panelmenu */}
        <Route element={<PanelLayout />}>
          <Route path="/panel" element={<Panel />} />
          <Route path="/panel/listarmesa" element={<Listarmesa />} />
        </Route>

        {/* Login con su propio layout de página completa */}
        <Route path="/login" element={<Login />} />
      </Routes>
    </Router>
  );
};

export default App;
