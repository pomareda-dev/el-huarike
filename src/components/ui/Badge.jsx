import { Badge as BootstrapBadge } from "react-bootstrap";

import { Icon } from "./Icon";

/**
 * Badge de 28 de alto y radio pill, como el del UI Kit, sobre el `Badge` de
 * react-bootstrap. `bg={null}` desactiva el color de Bootstrap (usa
 * `!important` y taparía el tono de marca): el color lo define `badge-brand--*`.
 */
export const Badge = ({ tono = "neutral", icono, children, className = "" }) => (
  <BootstrapBadge
    bg={null}
    className={`badge-brand badge-brand--${tono} ${className}`.trim()}
  >
    {icono ? <Icon name={icono} size={14} /> : null}
    {children}
  </BootstrapBadge>
);
