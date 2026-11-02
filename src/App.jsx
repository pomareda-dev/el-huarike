import { BrowserRouter as Router, Navigate, Route, Routes } from "react-router-dom";

import { RequiereAdmin } from "@/components/cliente/RequiereAdmin";
import { RequiereSesion } from "@/components/cliente/RequiereSesion";
import { ScrollToTop } from "@/components/ScrollToTop";
import { ClienteLayout } from "@/layout/ClienteLayout";
import { PanelLayout } from "@/layout/PanelLayout";
import { PublicLayout } from "@/layout/PublicLayout";
import { CartaProvider } from "@/store/CartaProvider";
import { CuentaProvider } from "@/store/CuentaProvider";
import { MesasProvider } from "@/store/MesasProvider";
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

import { Calendario } from "@/views/panel/Calendario";
import { Carta as CartaPanel } from "@/views/panel/Carta";
import { Categorias } from "@/views/panel/Categorias";
import { Mesas } from "@/views/panel/Mesas";
import { PlatoEditar } from "@/views/panel/PlatoEditar";
import { Reportes } from "@/views/panel/Reportes";
import { ReservaDetalle } from "@/views/panel/ReservaDetalle";
import { ReservaNueva } from "@/views/panel/ReservaNueva";
import { Reservas } from "@/views/panel/Reservas";
import { Usuarios } from "@/views/panel/Usuarios";

const App = () => (
  <Router>
    <SiteProvider>
      <CuentaProvider>
        <ReservasProvider>
          <MesasProvider>
            <CartaProvider>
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

                {/* Autenticación: login único; el rol decide el destino */}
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
                  <Route
                    path="/reservar/confirmacion/:folio"
                    element={<Confirmacion />}
                  />
                  <Route path="/mis-reservas" element={<MisReservas />} />
                  <Route path="/cuenta" element={<Cuenta />} />
                </Route>

                {/* Panel de administración: solo sesión con rol admin */}
                <Route
                  element={
                    <RequiereAdmin>
                      <PanelLayout />
                    </RequiereAdmin>
                  }
                >
                  <Route
                    path="/panel"
                    element={<Navigate to="/panel/reservas" replace />}
                  />
                  <Route path="/panel/reservas" element={<Reservas />} />
                  <Route
                    path="/panel/reservas/nueva"
                    element={<ReservaNueva />}
                  />
                  <Route
                    path="/panel/reservas/:folio"
                    element={<ReservaDetalle />}
                  />
                  <Route
                    path="/panel/reservas/:folio/editar"
                    element={<ReservaNueva />}
                  />
                  <Route path="/panel/calendario" element={<Calendario />} />
                  <Route path="/panel/mesas" element={<Mesas />} />
                  <Route path="/panel/listarmesa" element={<Navigate to="/panel/mesas" replace />} />
                  <Route path="/panel/carta" element={<CartaPanel />} />
                  <Route
                    path="/panel/carta/categorias"
                    element={<Categorias />}
                  />
                  <Route path="/panel/carta/nueva" element={<PlatoEditar />} />
                  <Route
                    path="/panel/carta/:platoId"
                    element={<PlatoEditar />}
                  />
                  <Route path="/panel/reportes" element={<Reportes />} />
                  <Route path="/panel/usuarios" element={<Usuarios />} />
                </Route>
              </Routes>
            </CartaProvider>
          </MesasProvider>
        </ReservasProvider>
      </CuentaProvider>
    </SiteProvider>
  </Router>
);

export default App;
