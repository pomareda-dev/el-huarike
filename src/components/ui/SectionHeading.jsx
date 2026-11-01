/**
 * Encabezado de seccion: eyebrow opcional, titulo, descripcion y accion a la
 * derecha. El titulo es un `h2` por defecto para que la jerarquia de la pagina
 * quede ordenada (el `h1` lo pone el encabezado de cada vista).
 */
export const SectionHeading = ({
  eyebrow,
  titulo,
  descripcion,
  accion,
  centrado = false,
  as: Etiqueta = "h2",
  id,
  className = "",
}) => (
  <div
    className={[
      "section-heading",
      centrado ? "section-heading--center" : "",
      className,
    ]
      .filter(Boolean)
      .join(" ")}
  >
    <div className="section-heading__text">
      {eyebrow ? <span className="eyebrow">{eyebrow}</span> : null}
      <Etiqueta className="text-section" id={id}>
        {titulo}
      </Etiqueta>
      {descripcion ? (
        <p className="text-body text-muted-ink">{descripcion}</p>
      ) : null}
    </div>
    {accion ? <div className="section-heading__action">{accion}</div> : null}
  </div>
);
