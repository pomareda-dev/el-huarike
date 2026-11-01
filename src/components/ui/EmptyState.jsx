import { Icon } from "./Icon";

/** Estado vacio con accion de recuperacion (patron `EmptyState` del kit). */
export const EmptyState = ({
  icono = "search",
  titulo,
  mensaje,
  accion,
  className = "",
}) => (
  <div className={`empty-state ${className}`.trim()} role="status">
    <span className="empty-state__icon">
      <Icon name={icono} size={26} />
    </span>
    <p className="text-card-title">{titulo}</p>
    {mensaje ? <p className="text-body text-muted-ink">{mensaje}</p> : null}
    {accion}
  </div>
);
