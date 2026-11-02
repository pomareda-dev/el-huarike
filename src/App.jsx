import { BrowserRouter as Router, Route, Routes } from "react-router-dom";

import { RequiereSesion } from "@/components/cliente/RequiereSesion";
import { ScrollToTop } from "@/components/ScrollToTop";
import { ClienteLayout } from "@/layout/ClienteLayout";
import { PanelLayout } from "@/layout/PanelLayout";
import { PublicLayout } from "@/layout/PublicLayout";
import { CuentaProvider } from "@/store/CuentaProvider";
import { ReservasProvider } from "@/store/ReservasProvider";
import { SiteProvider } from "@/store/SiteProvider";

import { Carta } from "@/views/public/Carta";
import { Contacto } from "@/views/public/Contacto";
import { Inicio } from "@/views/public/Inicio";
import { Nosotros } from "@/views/public/Nosotros";
import { NotFound } from "@/views/public/NotFound";
import { Promociones } from "@/views/public/Promociones";

import { Confirmacion } from "@/views/cliente/Confirmacion";
import { Cuenta } from "@/views/cliente/Cuenta";
import { Disponibilidad } from "@/views/cliente/Disponibilidad";
import { Login } from "@/views/cliente/Login";
import { MisReservas } from "@/views/cliente/MisReservas";
import { Preorden } from "@/views/cliente/Preorden";
import { Registro } from "@/views/cliente/Registro";
import { ReservaDatos } from "@/views/cliente/ReservaDatos";

import { Listarmesa } from "@/views/Listarmesa";
import { Panel } from "@/views/Panel";

const App = () => (
  <Router>
    <SiteProvider>
      <CuentaProvider>
        <ReservasProvider>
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

            {/* Autenticación del cliente: login único y registro */}
            <Route path="/login" element={<Login />} />
            <Route path="/registro" element={<Registro />} />

            {/* Área de cliente: reservas y cuenta, siempre con sesión */}
            <Route
              element={
                <RequiereSesion>
                  <ClienteLayout />
                </RequiereSesion>
              }
            >
              <Route path="/reservar" element={<Disponibilidad />} />
              <Route path="/reservar/platos" element={<Preorden />} />
              <Route path="/reservar/datos" element={<ReservaDatos />} />
              <Route path="/reservar/confirmacion/:folio" element={<Confirmacion />} />
              <Route path="/mis-reservas" element={<MisReservas />} />
              <Route path="/cuenta" element={<Cuenta />} />
            </Route>

            {/* Panel de administración: PanelLayout con Panelbarra y Panelmenu */}
            <Route element={<PanelLayout />}>
              <Route path="/panel" element={<Panel />} />
              <Route path="/panel/listarmesa" element={<Listarmesa />} />
            </Route>
          </Routes>
        </ReservasProvider>
      </CuentaProvider>
    </SiteProvider>
  </Router>
);

export default App;
