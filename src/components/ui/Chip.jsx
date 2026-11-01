import { Icon } from "./Icon";

/**
 * Chip de filtro. En el UI Kit mide 42; en el sitio se lleva a 44 como minimo
 * para cumplir el target tactil de mobile que exige el prototipo.
 */
export const Chip = ({
  activo = false,
  contador,
  icono,
  children,
  className = "",
  ...resto
}) => (
  <button
    type="button"
    className={`chip-brand ${activo ? "is-active" : ""} ${className}`.trim()}
    aria-pressed={activo}
    {...resto}
  >
    {icono ? <Icon name={icono} size={16} /> : null}
    <span>{children}</span>
    {contador === undefined ? null : (
      <span className="chip-brand__count">{contador}</span>
    )}
  </button>
);
