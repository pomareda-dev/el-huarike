import { Link } from "react-router-dom";

import logoOscuro from "@/assets/huarike_logo.png";
import logoBlanco from "@/assets/huarike_logo_white.png";
import { Icon } from "@/components/ui";
import { AUTH_PANEL } from "@/content/cliente";

/**
 * Layout de autenticación.
 *
 * Escritorio: split 50/50 con el panel de marca a la izquierda y la tarjeta del
 * formulario a la derecha, como el prototipo. Mobile: header de 56 con el
 * título de la pantalla, el logotipo y la misma tarjeta sin sombra.
 */
export const AuthLayout = ({ titulo, children, pie }) => (
  <div className="auth">
    <aside className="auth__aside">
      <img className="auth__logo" src={logoBlanco} alt="El Huarike" />
      <hr className="auth__rule" />
      <p className="auth__eyebrow">{AUTH_PANEL.eyebrow}</p>
      <h2 className="auth__claim">{AUTH_PANEL.claim}</h2>
      <p className="auth__lead">{AUTH_PANEL.lead}</p>
      <hr className="auth__rule" />
      <ul className="auth__cifras">
        {AUTH_PANEL.cifras.map((cifra) => (
          <li className="auth__cifra" key={cifra.etiqueta}>
            <span className="auth__cifra-valor">{cifra.valor}</span>
            <span className="auth__cifra-label">{cifra.etiqueta}</span>
          </li>
        ))}
      </ul>
    </aside>

    <div className="auth__main">
      <header className="app-header">
        <p className="app-header__title">{titulo}</p>
        <Link
          className="app-header__action"
          to="/contacto"
          aria-label="Ayuda con tu cuenta o tu reserva"
        >
          <Icon name="info" size={20} />
        </Link>
      </header>

      <div className="auth__mobile-brand">
        <img className="auth__logo" src={logoOscuro} alt="El Huarike" />
        <span>Sistema de reservas</span>
      </div>

      <div className="auth__card">{children}</div>

      {pie ? <p className="auth__pie">{pie}</p> : null}
    </div>
  </div>
);
