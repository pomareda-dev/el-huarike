import { NavLink } from "react-router-dom";

import { Icon } from "@/components/ui";

/**
 * Header de 56 px de las pantallas de mobile: título de la pantalla y, si hace
 * falta, una acción táctil de 44 × 44 a la derecha. En escritorio no se muestra
 * (`cliente.css` lo oculta), porque el título de la página ya está en el `h1`.
 */
export const AppHeader = ({ titulo, accion = null }) => (
  <header className="app-header">
    <p className="app-header__title">{titulo}</p>
    {accion}
  </header>
);

/** Enlace de navegación de la tab bar o del topbar, con estado activo. */
export const EnlaceNav = ({ to, end, children, className = "app-nav__link" }) => (
  <NavLink
    to={to}
    end={end}
    className={({ isActive }) => `${className} ${isActive ? "is-active" : ""}`.trim()}
  >
    {children}
  </NavLink>
);

/** Ítem completo de la tab bar: icono de 24 más etiqueta. */
export const ItemTabbar = ({ to, end, icono, label }) => (
  <NavLink
    to={to}
    end={end}
    className={({ isActive }) => `tabbar__item ${isActive ? "is-active" : ""}`.trim()}
  >
    <Icon name={icono} size={22} />
    <span>{label}</span>
  </NavLink>
);
