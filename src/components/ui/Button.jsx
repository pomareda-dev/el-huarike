import { Button as BootstrapButton } from "react-bootstrap";

import { Icon } from "./Icon";

/**
 * Boton del design system: base `.btn` de Bootstrap (foco, teclado y estados
 * vienen de ahi) y las variantes de marca definidas en `public.css`:
 * 44 de alto, radio 10 y padding 12/24, como en Figma.
 *
 * Cuando recibe `as` (por ejemplo `as={Link}` o `as="a"`) se renderiza el
 * elemento directamente en vez de pasar por el `Button` de react-bootstrap:
 * ese componente fuerza `role="button"` en cualquier ancla, y un enlace de
 * navegacion tiene que seguir siendo un enlace para lectores de pantalla.
 * En ese caso `disabled` se traduce a `aria-disabled`, sin `href` navegable.
 */
const VARIANTES = {
  primary: "btn-brand-primary",
  secondary: "btn-brand-secondary",
  ghost: "btn-brand-ghost",
  peligro: "btn-brand-danger",
  onDark: "btn-brand-on-dark",
  whatsapp: "btn-brand-whatsapp",
};

const TAMANOS = {
  sm: "btn-brand-sm",
  lg: "btn-brand-lg",
};

export const Button = ({
  variante = "primary",
  tamano,
  icono,
  iconoDerecha,
  children,
  className = "",
  as,
  disabled = false,
  onClick,
  ...resto
}) => {
  const clases = [
    "btn",
    "btn-brand",
    VARIANTES[variante] ?? VARIANTES.primary,
    TAMANOS[tamano] ?? "",
    disabled ? "disabled" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const contenido = (
    <>
      {icono ? <Icon name={icono} size={18} /> : null}
      {children}
      {iconoDerecha ? <Icon name={iconoDerecha} size={18} /> : null}
    </>
  );

  if (as) {
    const Etiqueta = as;
    return (
      <Etiqueta
        className={clases}
        aria-disabled={disabled || undefined}
        tabIndex={disabled ? -1 : undefined}
        onClick={
          disabled
            ? (evento) => evento.preventDefault()
            : onClick
        }
        {...resto}
      >
        {contenido}
      </Etiqueta>
    );
  }

  return (
    <BootstrapButton
      variant="brand"
      className={clases}
      disabled={disabled}
      onClick={onClick}
      {...resto}
    >
      {contenido}
    </BootstrapButton>
  );
};
