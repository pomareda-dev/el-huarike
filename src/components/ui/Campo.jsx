import { Form } from "react-bootstrap";

import { Icon } from "./Icon";

/**
 * Campo de formulario del sitio y del área de cliente: etiqueta asociada,
 * control, ayuda y error, sobre el `Form` de react-bootstrap.
 *
 * `Form.Label`/`Form.Control`/`Form.Select` aportan la asociación etiqueta-control
 * y el estado `is-invalid`; el estilo de marca viene de `.field .form-control`
 * en `public.css`. El error se anuncia con `role="alert"` y queda enlazado al
 * control por `aria-describedby`, así un lector de pantalla sabe qué corregir.
 *
 * `multilinea` renderiza un `textarea` y `select` un `Form.Select` cuyas
 * `<option>` se pasan como hijos.
 */
export const Campo = ({
  id,
  label,
  ayuda,
  error,
  requerido = false,
  multilinea = false,
  select = false,
  children,
  className = "",
  inputRef,
  ...resto
}) => {
  const ayudaId = ayuda ? `${id}-ayuda` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  // Se describe con lo que realmente se muestra: si hay error, la ayuda no se
  // renderiza y no debe quedar referenciada.
  const descrito = error ? errorId : ayudaId;

  const comunes = {
    id,
    ref: inputRef,
    isInvalid: Boolean(error),
    "aria-invalid": error ? true : undefined,
    "aria-describedby": descrito,
    "aria-required": requerido || undefined,
    className,
    ...resto,
  };

  return (
    <Form.Group className="field">
      <Form.Label className="field__label" htmlFor={id}>
        {label}
        {requerido ? (
          <span className="field__required" aria-hidden="true">
            *
          </span>
        ) : null}
      </Form.Label>

      {select ? (
        <Form.Select {...comunes}>{children}</Form.Select>
      ) : (
        <Form.Control as={multilinea ? "textarea" : "input"} {...comunes} />
      )}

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
    </Form.Group>
  );
};
