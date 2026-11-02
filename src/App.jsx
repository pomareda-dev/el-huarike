import { BrowserRouter as Router, Route, Routes } from "react-router-dom";

import { ScrollToTop } from "@/components/ScrollToTop";
import { PanelLayout } from "@/layout/PanelLayout";
import { PublicLayout } from "@/layout/PublicLayout";
import { SiteProvider } from "@/store/SiteProvider";

import { Carta } from "@/views/public/Carta";
import { Contacto } from "@/views/public/Contacto";
import { Inicio } from "@/views/public/Inicio";
import { Nosotros } from "@/views/public/Nosotros";
import { NotFound } from "@/views/public/NotFound";
import { Promociones } from "@/views/public/Promociones";

import { Login } from "@/views/Login";
import { Panel } from "@/views/Panel";
import { Listarmesa } from "@/views/Listarmesa";

const App = () => (
  <Router>
    <SiteProvider>
      <ScrollToTop />
      <Routes>
        {/* Sitio público: Inicio · Carta · Promociones · Nosotros · Contacto */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Inicio />} />
          <Route path="/carta" element={<Carta />} />
          <Route path="/promociones" element={<Promociones />} />
          <Route path="/nosotros" element={<Nosotros />} />
          <Route path="/contacto" element={<Contacto />} />
          <Route path="*" element={<NotFound />} />
        </Route>

        {/* Panel de administración: PanelLayout con Panelbarra y Panelmenu */}
        <Route element={<PanelLayout />}>
          <Route path="/panel" element={<Panel />} />
          <Route path="/panel/listarmesa" element={<Listarmesa />} />
        </Route>

        {/* Login con su propio layout de página completa */}
        <Route path="/login" element={<Login />} />
      </Routes>
    </SiteProvider>
  </Router>
);

export default App;
