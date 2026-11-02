import { Icon } from "./Icon";

/** Badge de 28 de alto y radio pill, como el del UI Kit. */
export const Badge = ({ tono = "neutral", icono, children, className = "" }) => (
  <span className={`badge-brand badge-brand--${tono} ${className}`.trim()}>
    {icono ? <Icon name={icono} size={14} /> : null}
    {children}
  </span>
);
