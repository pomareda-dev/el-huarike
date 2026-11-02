import { Link, useNavigate, Outlet } from "react-router-dom";

import logoElHuarike from "@/assets/huarike_logo.png";
import { EnlaceNav, ItemTabbar } from "@/components/cliente/Cabeceras";
import { Button } from "@/components/ui";
import { NAV_CLIENTE, TABBAR_CLIENTE } from "@/content/cliente";
import { iniciales } from "@/lib/cuenta";
import { useCuenta } from "@/store/cuentaContexto";
import { useReservas } from "@/store/reservasContexto";

/**
 * Shell del área de cliente.
 *
 * Escritorio: topbar de 72 con logotipo, navegación, «Salir» y avatar.
 * Mobile: tab bar de 64 al pie con cuatro ítems; cada pantalla pone su propio
 * header de 56 con el título. La navegación activa se marca con color y con una
 * barra de forma, para que no dependa solo del color.
 */
export const ClienteLayout = () => {
  const { sesion, salir } = useCuenta();
  const { limpiarBorrador } = useReservas();
  const navegar = useNavigate();

  const cerrarSesion = () => {
    limpiarBorrador();
    salir();
    navegar("/login", { replace: true });
  };

  return (
    <div className="app-shell">
      <a className="skip-link" href="#contenido">
        Saltar al contenido
      </a>

      <header className="app-topbar">
        <div className="app-topbar__inner">
          <Link
            className="app-topbar__brand"
            to="/reservar"
            aria-label="El Huarike · reservas"
          >
            <img src={logoElHuarike} alt="El Huarike" />
          </Link>

          <nav className="app-nav" aria-label="Secciones del área de cliente">
            {NAV_CLIENTE.map((enlace) => (
              <EnlaceNav key={enlace.to} to={enlace.to}>
                {enlace.label}
              </EnlaceNav>
            ))}
          </nav>

          <div className="app-topbar__actions">
            <Button variante="secondary" onClick={cerrarSesion}>
              Salir
            </Button>
            <Link
              className="avatar"
              to="/cuenta"
              aria-label={`Tu cuenta: ${sesion?.nombre ?? ""}`}
            >
              {iniciales(sesion?.nombre)}
            </Link>
          </div>
        </div>
      </header>

      <main className="app-main" id="contenido" tabIndex={-1}>
        <Outlet />
      </main>

      <nav className="tabbar" aria-label="Navegación principal">
        {TABBAR_CLIENTE.map((item) => (
          <ItemTabbar
            key={item.to}
            to={item.to}
            end={item.end}
            icono={item.icono}
            label={item.label}
          />
        ))}
      </nav>
    </div>
  );
};
