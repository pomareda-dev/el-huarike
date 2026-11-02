import { Icon } from "@/components/ui";

/**
 * Campo de formulario del área de cliente: etiqueta asociada, control, ayuda y
 * error. El error se anuncia con `role="alert"` y queda enlazado al control por
 * `aria-describedby`, así un lector de pantalla sabe qué corregir.
 */
export const Campo = ({
  id,
  label,
  ayuda,
  error,
  requerido = false,
  multilinea = false,
  className = "",
  inputRef,
  ...resto
}) => {
  const ayudaId = ayuda ? `${id}-ayuda` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const descrito = [errorId, ayudaId].filter(Boolean).join(" ") || undefined;
  const clases = `field__control ${error ? "is-invalid" : ""} ${className}`.trim();

  const comunes = {
    id,
    className: clases,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": descrito,
    "aria-required": requerido || undefined,
    ref: inputRef,
    ...resto,
  };

  return (
    <div className="field">
      <label className="field__label" htmlFor={id}>
        {label}
        {requerido ? (
          <span className="field__required" aria-hidden="true">
            *
          </span>
        ) : null}
      </label>

      {multilinea ? <textarea {...comunes} /> : <input {...comunes} />}

      {error ? (
        <p className="field__error" id={errorId} role="alert">
          <Icon name="alert" size={14} />
          {error}
        </p>
      ) : ayuda ? (
        <p className="field__hint" id={ayudaId}>
          {ayuda}
        </p>
      ) : null}
    </div>
  );
};
