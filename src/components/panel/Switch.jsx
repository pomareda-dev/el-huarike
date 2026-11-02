/**
 * Interruptor accesible del panel (`role="switch"`).
 *
 * El estado no se comunica solo por color: la etiqueta visible cambia de texto
 * en la vista («Recibe reservas» / «No recibe reservas»).
 */
export const Switch = ({
  id,
  checked,
  onChange,
  label,
  ariaLabel,
  disabled = false,
  className = "",
}) => (
  <label
    className={`panel-switch${disabled ? " is-disabled" : ""} ${className}`.trim()}
    htmlFor={id}
  >
    <input
      id={id}
      type="checkbox"
      role="switch"
      className="panel-switch__input"
      checked={Boolean(checked)}
      onChange={(evento) => onChange(evento.target.checked)}
      disabled={disabled}
      aria-checked={Boolean(checked)}
      aria-label={ariaLabel}
    />
    <span className="panel-switch__track" aria-hidden="true">
      <span className="panel-switch__thumb" />
    </span>
    {label ? <span className="panel-switch__label">{label}</span> : null}
  </label>
);
