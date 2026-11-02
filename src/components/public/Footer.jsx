import { Accordion } from "react-bootstrap";
import { Link } from "react-router-dom";

import logoElHuarike from "@/assets/huarike_logo.png";
import { CONTACTO, HORARIOS_TEXTO, MARCA, NAVEGACION } from "@/content/sitio";

/** Logotipo de la marca: el footer lo usa en la grilla de desktop y en mobile. */
const LogoMarca = () => (
  <img
    className="brand__logo"
    src={logoElHuarike}
    alt={MARCA.nombre}
    width={406}
    height={51}
    decoding="async"
  />
);

const Columnas = () => (
  <>
    <div className="site-footer__col">
      <span className="site-footer__title">Contacto</span>
      <span className="text-body text-muted-ink">{CONTACTO.direccion}</span>
      <a className="site-footer__link" href={CONTACTO.telefonoFijoEnlace}>
        {CONTACTO.telefonoFijo}
      </a>
      <a className="site-footer__link" href={CONTACTO.celularEnlace}>
        {CONTACTO.celular}
      </a>
      <a className="site-footer__link" href={`mailto:${CONTACTO.correo}`}>
        {CONTACTO.correo}
      </a>
    </div>

    <div className="site-footer__col">
      <span className="site-footer__title">Navegación</span>
      {NAVEGACION.map((enlace) => (
        <Link key={enlace.to} className="site-footer__link" to={enlace.to}>
          {enlace.label}
        </Link>
      ))}
      <Link className="site-footer__link" to="/login">
        Mis reservas
      </Link>
    </div>

    <div className="site-footer__col">
      <span className="site-footer__title">Horarios</span>
      {HORARIOS_TEXTO.map((horario) => (
        <span key={horario.nombre} className="d-flex flex-column">
          <span className="text-body-strong">{horario.nombre}</span>
          <span className="text-body text-muted-ink">{horario.detalle}</span>
        </span>
      ))}
    </div>
  </>
);

/**
 * Footer de 4 columnas en desktop y de acordeones cerrados en mobile, como el
 * prototipo: en pantallas chicas el contenido no se apila a la vista, se abre.
 */
export const Footer = () => (
  <footer className="site-footer">
    <div className="shell">
      <div className="site-footer__grid d-none d-lg-grid">
        <div className="site-footer__col align-items-start">
          <LogoMarca />
          <p className="text-body text-muted-ink">“{MARCA.claim}”</p>
          <p className="text-caption text-muted-ink">{MARCA.desde}</p>
        </div>
        <Columnas />
      </div>

      <div className="d-lg-none">
        <div className="mb-2">
          <LogoMarca />
        </div>
        <p className="text-body text-muted-ink mb-3">“{MARCA.claim}”</p>

        <Accordion className="footer-accordion" flush>
          <Accordion.Item eventKey="contacto">
            <Accordion.Header>Contacto</Accordion.Header>
            <Accordion.Body>
              <div className="site-footer__col">
                <span className="text-body text-muted-ink">
                  {CONTACTO.direccion}
                </span>
                <a
                  className="site-footer__link"
                  href={CONTACTO.telefonoFijoEnlace}
                >
                  {CONTACTO.telefonoFijo}
                </a>
                <a className="site-footer__link" href={CONTACTO.celularEnlace}>
                  {CONTACTO.celular}
                </a>
                <a
                  className="site-footer__link"
                  href={`mailto:${CONTACTO.correo}`}
                >
                  {CONTACTO.correo}
                </a>
              </div>
            </Accordion.Body>
          </Accordion.Item>

          <Accordion.Item eventKey="navegacion">
            <Accordion.Header>Navegación</Accordion.Header>
            <Accordion.Body>
              <div className="site-footer__col">
                {NAVEGACION.map((enlace) => (
                  <Link
                    key={enlace.to}
                    className="site-footer__link"
                    to={enlace.to}
                  >
                    {enlace.label}
                  </Link>
                ))}
                <Link className="site-footer__link" to="/login">
                  Mis reservas
                </Link>
              </div>
            </Accordion.Body>
          </Accordion.Item>

          <Accordion.Item eventKey="horarios">
            <Accordion.Header>Horarios</Accordion.Header>
            <Accordion.Body>
              <div className="site-footer__col">
                {HORARIOS_TEXTO.map((horario) => (
                  <span key={horario.nombre} className="d-flex flex-column">
                    <span className="text-body-strong">{horario.nombre}</span>
                    <span className="text-body text-muted-ink">
                      {horario.detalle}
                    </span>
                  </span>
                ))}
              </div>
            </Accordion.Body>
          </Accordion.Item>
        </Accordion>
      </div>

      <div className="site-footer__legal">
        <span>© 2024 El Huarike · {CONTACTO.direccion}</span>
        <span className="site-footer__legal-spacer" />
        <a
          className="site-footer__link"
          href={CONTACTO.libroReclamaciones}
          target="_blank"
          rel="noreferrer"
        >
          Libro de reclamaciones
        </a>
        <Link className="site-footer__link" to="/nosotros">
          Términos y condiciones
        </Link>
      </div>
    </div>
  </footer>
);
