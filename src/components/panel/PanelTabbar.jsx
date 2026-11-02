import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import { Icon } from "@/components/ui";
import { NAV_PANEL, SHELL_PANEL } from "@/content/panel";
import { useCuenta } from "@/store/cuentaContexto";

const PRINCIPALES = NAV_PANEL.filter((item) =>
  ["reservas", "calendario", "mesas"].includes(item.id),
);
const SECUNDARIAS = NAV_PANEL.filter((item) =>
  ["carta", "reportes", "usuarios"].includes(item.id),
);

/**
 * Tab bar mobile (64 px) con las tres secciones del día y la hoja «Más».
 * La hoja incluye Carta, Reportes, Usuarios y el cierre de sesión, igual que
 * `admin-usuarios-mobile` del prototipo.
 */
export const PanelTabbar = () => {
  const { pathname } = useLocation();
  const { salir } = useCuenta();
  const navegar = useNavigate();
  const [abierta, setAbierta] = useState(false);
  const activa = (ruta) => pathname === ruta || pathname.startsWith(`${ruta}/`);
  const masActiva = SECUNDARIAS.some((item) => activa(item.ruta));

  const cerrar = () => {
    setAbierta(false);
    salir();
    navegar("/login", { replace: true });
  };

  return (
    <>
      <nav className="panel-tabbar" aria-label="Secciones principales">
        {PRINCIPALES.map((item) => (
          <Link
            key={item.id}
            to={item.ruta}
            className={`panel-tab${activa(item.ruta) ? " is-active" : ""}`}
            aria-current={activa(item.ruta) ? "page" : undefined}
          >
            <Icon name={item.icono} size={22} />
            <span>{item.nombre}</span>
          </Link>
        ))}
        <button
          type="button"
          className={`panel-tab${masActiva ? " is-active" : ""}`}
          aria-expanded={abierta}
          aria-controls="panel-hoja-mas"
          onClick={() => setAbierta(true)}
        >
          <Icon name="grid" size={22} />
          <span>{SHELL_PANEL.mas}</span>
        </button>
      </nav>

      {abierta ? (
        <div className="panel-sheet-backdrop" onClick={() => setAbierta(false)}>
          <div
            className="panel-sheet"
            id="panel-hoja-mas"
            role="dialog"
            aria-modal="true"
            aria-label="Más secciones"
            onClick={(evento) => evento.stopPropagation()}
          >
            <p className="panel-sheet__title">{SHELL_PANEL.mas}</p>
            {SECUNDARIAS.map((item) => (
              <Link
                key={item.id}
                to={item.ruta}
                className="panel-sheet__item"
                onClick={() => setAbierta(false)}
              >
                <Icon name={item.icono} size={20} />
                <span>{item.nombre}</span>
              </Link>
            ))}
            <button type="button" className="panel-sheet__item" onClick={cerrar}>
              <Icon name="user" size={20} />
              <span>{SHELL_PANEL.salir}</span>
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
};
