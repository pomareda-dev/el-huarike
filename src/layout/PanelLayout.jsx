import { Outlet, useLocation } from "react-router-dom";

import { PanelSidebar } from "@/components/panel/PanelSidebar";
import { PanelTabbar } from "@/components/panel/PanelTabbar";
import { PanelTopbar } from "@/components/panel/PanelTopbar";
import { NAV_PANEL } from "@/content/panel";

/**
 * Shell del panel administrativo.
 *
 * Escritorio: sidebar fijo de 240 y topbar de 72, como el prototipo.
 * Mobile: header de 56 con la sección activa y tab bar de 64; el sidebar y la
 * topbar se ocultan por CSS.
 */
export const PanelLayout = () => {
  const { pathname } = useLocation();
  const seccion =
    NAV_PANEL.find(
      (item) => pathname === item.ruta || pathname.startsWith(`${item.ruta}/`),
    )?.nombre ?? "Panel";

  return (
    <div className="panel-shell">
      <PanelSidebar />
      <div className="panel-shell__body">
        <PanelTopbar />
        <header className="panel-mobile-header">
          <span>{seccion}</span>
        </header>
        <main className="panel-main">
          <Outlet />
        </main>
      </div>
      <PanelTabbar />
    </div>
  );
};
