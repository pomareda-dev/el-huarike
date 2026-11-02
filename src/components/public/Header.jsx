import { useEffect, useState } from "react";
import { Offcanvas } from "react-bootstrap";
import { Link, NavLink } from "react-router-dom";

import logoElHuarike from "@/assets/huarike_logo.png";
import { Button, Icon } from "@/components/ui";
import { CONTACTO, NAVEGACION } from "@/content/sitio";

/**
 * Barra de la promocion elegida. Vive debajo del header, se puede cerrar y
 * sobrevive al recargado porque el estado esta en `SiteProvider` y en
 * `localStorage`.
 */
const PromoBar = ({ promocion, onQuitar }) => {
  if (!promocion) return null;

  return (
    <div className="promo-bar">
      <div className="shell status-strip__inner">
        <span className="status-strip__item">
          <Icon name="check" size={16} />
          <span className="promo-bar__strong">{promocion.nombre}</span>
          <span className="status-strip__note">
            · código {promocion.codigo} guardado para tu reserva
          </span>
        </span>
        <span className="ms-auto d-flex">
          <Button variante="ghost" tamano="sm" icono="x" onClick={onQuitar}>
            Quitar
          </Button>
        </span>
      </div>
    </div>
  );
};

/**
 * Header de 88px con navegacion, WhatsApp y el CTA «Reservar». El CTA entra al
 * flujo de reservas por `/login`, que es la ruta que ya existe en la
 * aplicacion. En mobile la navegacion pasa a un panel lateral (`Offcanvas` de
 * react-bootstrap, que aporta foco atrapado y cierre con Escape).
 */
export const Header = ({ promocion, onQuitarPromocion }) => {
  const [desplazado, setDesplazado] = useState(false);
  const [menuAbierto, setMenuAbierto] = useState(false);

  useEffect(() => {
    const alDesplazar = () => setDesplazado(window.scrollY > 8);
    alDesplazar();
    window.addEventListener("scroll", alDesplazar, { passive: true });
    return () => window.removeEventListener("scroll", alDesplazar);
  }, []);

  const enlaceActivo = ({ isActive }) =>
    `site-nav__link${isActive ? " is-active" : ""}`;

  return (
    <header
      className={`site-header${desplazado ? " site-header--scrolled" : ""}`}
    >
      <div className="shell site-header__inner">
        <Link
          className="brand brand--logo"
          to="/"
          aria-label="El Huarike, ir al inicio"
        >
          <img
            className="brand__logo"
            src={logoElHuarike}
            alt=""
            width={406}
            height={51}
            decoding="async"
          />
        </Link>

        <nav
          className="site-nav d-none d-lg-flex"
          aria-label="Navegación principal"
        >
          {NAVEGACION.map((enlace) => (
            <NavLink
              key={enlace.to}
              to={enlace.to}
              end={enlace.end}
              className={enlaceActivo}
            >
              {enlace.label}
            </NavLink>
          ))}
        </nav>

        <div className="header-actions ms-auto ms-lg-0">
          <Button
            as="a"
            href={CONTACTO.whatsappUrl}
            target="_blank"
            rel="noreferrer"
            variante="secondary"
            icono="whatsapp"
            className="d-none d-md-inline-flex"
          >
            WhatsApp
          </Button>
          <Button as={Link} to="/login">
            Reservar
          </Button>
          <button
            type="button"
            className="btn btn-brand btn-brand-ghost d-lg-none"
            aria-label="Abrir menú de navegación"
            aria-expanded={menuAbierto}
            aria-controls="menu-mobile"
            onClick={() => setMenuAbierto(true)}
          >
            <Icon name="grid" size={22} />
          </button>
        </div>
      </div>

      <PromoBar promocion={promocion} onQuitar={onQuitarPromocion} />

      <Offcanvas
        show={menuAbierto}
        onHide={() => setMenuAbierto(false)}
        placement="end"
        className="mobile-nav__panel"
        aria-labelledby="menu-mobile"
        id="menu-mobile"
      >
        <Offcanvas.Header closeButton>
          <Offcanvas.Title id="menu-mobile">Menú</Offcanvas.Title>
        </Offcanvas.Header>
        <Offcanvas.Body className="d-flex flex-column">
          <nav aria-label="Navegación principal en móvil">
            {NAVEGACION.map((enlace) => (
              <NavLink
                key={enlace.to}
                to={enlace.to}
                end={enlace.end}
                className={({ isActive }) =>
                  `mobile-nav__link${isActive ? " is-active" : ""}`
                }
                onClick={() => setMenuAbierto(false)}
              >
                {enlace.label}
                <Icon name="chevron-right" size={18} />
              </NavLink>
            ))}
          </nav>

          <div className="d-flex flex-column gap-2 mt-3">
            <Button as={Link} to="/login" onClick={() => setMenuAbierto(false)}>
              Reservar mesa
            </Button>
            <Button
              as="a"
              href={CONTACTO.whatsappUrl}
              target="_blank"
              rel="noreferrer"
              variante="secondary"
              icono="whatsapp"
            >
              WhatsApp
            </Button>
            <a
              className="mobile-nav__link border-0"
              href={CONTACTO.celularEnlace}
            >
              <span className="d-inline-flex align-items-center gap-2">
                <Icon name="phone" size={18} />
                {CONTACTO.celular}
              </span>
            </a>
          </div>
        </Offcanvas.Body>
      </Offcanvas>
    </header>
  );
};
