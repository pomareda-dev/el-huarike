import { Icon } from "@/components/ui";
import { CONTACTO, HORARIOS_TEXTO } from "@/content/sitio";
import { estadoLocal } from "@/lib/horario";

/**
 * Barra superior de 40px. En desktop muestra direccion, telefonos y redes; en
 * mobile se reduce a distrito, estado del local y telefono, como el prototipo.
 */
export const Topbar = () => {
  const estado = estadoLocal();

  return (
    <div className="topbar">
      <div className="shell topbar__inner">
        <span className="topbar__item d-none d-lg-inline-flex">
          <Icon name="map-pin" size={14} />
          <span>{CONTACTO.direccion}</span>
        </span>

        <span className="topbar__item d-lg-none">
          <Icon name="map-pin" size={14} />
          <span>{CONTACTO.distrito}</span>
        </span>

        <span className="topbar__item d-lg-none" aria-live="polite">
          {estado.abierto ? "Abierto ahora" : "Cerrado ahora"}
        </span>

        <a
          className="topbar__item d-none d-lg-inline-flex"
          href={CONTACTO.telefonoFijoEnlace}
        >
          <Icon name="phone" size={14} />
          <span>{CONTACTO.telefonoFijo}</span>
        </a>

        <a
          className="topbar__item"
          href={CONTACTO.celularEnlace}
          aria-label={`Llamar al ${CONTACTO.celular}`}
        >
          <Icon name="phone" size={14} />
          <span>{CONTACTO.celular}</span>
        </a>

        <span className="topbar__item d-none d-xl-inline-flex">
          <Icon name="clock" size={14} />
          <span>{HORARIOS_TEXTO[1].detalle}</span>
        </span>

        <div className="topbar__social">
          <a
            href={CONTACTO.facebook}
            target="_blank"
            rel="noreferrer"
            aria-label="El Huarike en Facebook"
          >
            <Icon name="facebook" size={16} />
          </a>
          <a
            href={CONTACTO.instagram}
            target="_blank"
            rel="noreferrer"
            aria-label="El Huarike en Instagram"
          >
            <Icon name="instagram" size={16} />
          </a>
        </div>
      </div>
    </div>
  );
};
