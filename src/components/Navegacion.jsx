import { NavLink } from "react-router-dom";

const links = [
  { to: "/", label: "Home", end: true },
  { to: "/nosotros", label: "Nosotros" },
  { to: "/servicios", label: "Servicios" },
  { to: "/contacto", label: "Contacto" },
];

export const Navegacion = () => {
  return (
    <div className="container mb-5">
      <header className="d-flex flex-wrap py-3 mb-5 border-bottom">
        <nav className="navbar navbar-expand-lg navbar-dark bg-primary fixed-top">
          <div className="container">
            <a className="navbar-brand" href="/">
              Mi Proyecto
            </a>
            <button
              className="navbar-toggler"
              type="button"
              data-bs-toggle="collapse"
              data-bs-target="#navbarSupportedContent"
              aria-controls="navbarSupportedContent"
              aria-expanded="false"
              aria-label="Toggle navigation"
            >
              <span className="navbar-toggler-icon"></span>
            </button>
            <div
              className="collapse navbar-collapse"
              id="navbarSupportedContent"
            >
              <ul className="navbar-nav me-auto mb-2 mb-lg-0">
                {links.map((link) => (
                  <li className="nav-item" key={link.to}>
                    <NavLink
                      className={({ isActive }) =>
                        "nav-link" + (isActive ? " active" : "")
                      }
                      to={link.to}
                      end={link.end}
                    >
                      {link.label}
                    </NavLink>
                  </li>
                ))}

                <li className="nav-item">
                  <a
                    className="nav-link"
                    href="/login"
                  >
                    Login
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </nav>
      </header>
    </div>
  );
};
