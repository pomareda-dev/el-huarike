import { Link, useLocation, useNavigate } from "react-router-dom";

import logoBlanco from "@/assets/huarike_logo_white.png";
import { Icon } from "@/components/ui";
import { NAV_PANEL, SHELL_PANEL } from "@/content/panel";
import { iniciales } from "@/lib/cuenta";
import { useCuenta } from "@/store/cuentaContexto";

/**
 * Sidebar del panel (240 px, solo escritorio).
 *
 * El bloque del usuario cierra la sesión y vuelve al login, igual que el
 * prototipo. La ruta activa se marca por prefijo y con `aria-current`, no solo
 * con color.
 */
export const PanelSidebar = () => {
  const { pathname } = useLocation();
  const { sesion, salir } = useCuenta();
  const navegar = useNavigate();
  const activa = (ruta) => pathname === ruta || pathname.startsWith(`${ruta}/`);

  const cerrar = () => {
    salir();
    navegar("/login", { replace: true });
  };

  return (
    <aside className="panel-sidebar" aria-label="Menú del panel">
      <Link className="panel-sidebar__brand" to="/panel/reservas">
        <img src={logoBlanco} alt="El Huarike" />
        <span>{SHELL_PANEL.subtitulo}</span>
      </Link>

      <nav className="panel-sidebar__nav" aria-label="Secciones del panel">
        {NAV_PANEL.map((item) => (
          <Link
            key={item.id}
            to={item.ruta}
            className={`panel-nav-item${activa(item.ruta) ? " is-active" : ""}`}
            aria-current={activa(item.ruta) ? "page" : undefined}
          >
            <Icon name={item.icono} size={20} />
            <span>{item.nombre}</span>
          </Link>
        ))}
      </nav>

      <button type="button" className="panel-sidebar__user" onClick={cerrar}>
        <span className="panel-avatar" aria-hidden="true">
          {iniciales(sesion?.nombre)}
        </span>
        <span className="panel-sidebar__user-data">
          <span className="panel-sidebar__user-name">{sesion?.nombre}</span>
          <span className="panel-sidebar__user-role">
            {sesion?.rol === "admin" ? "Administrador" : "Cliente"}
          </span>
        </span>
      </button>
    </aside>
  );
};
