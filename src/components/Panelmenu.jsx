import { Link, useLocation } from "react-router-dom";

export const Panelmenu = () => {
  const { pathname } = useLocation();

  return (
    <div id="layoutSidenav_nav">
      <nav
        className="sb-sidenav accordion sb-sidenav-dark"
        id="sidenavAccordion"
      >
        <div className="sb-sidenav-menu">
          <div className="nav">
            <Link
              className={"nav-link" + (pathname === "/panel" ? " active" : "")}
              to="/panel"
            >
              <div className="sb-nav-link-icon">
                <i className="fas fa-chart-area"></i>
              </div>
              Dashboard
            </Link>

            <Link
              className={
                "nav-link" + (pathname === "/panel/listarmesa" ? " active" : "")
              }
              to="/panel/listarmesa"
            >
              <div className="sb-nav-link-icon">
                <i className="fas fa-table"></i>
              </div>
              Gestionar Mesas
            </Link>
          </div>
        </div>
        <div className="sb-sidenav-footer">
          <div className="small">Panel administrativo</div>
        </div>
      </nav>
    </div>
  );
};
