import { Link } from "react-router-dom";

import { Badge } from "@/components/ui";

/**
 * Encabezado de una vista del panel: migas opcionales, título, badge de
 * contexto, bajada y acciones a la derecha. En mobile el título se reduce y las
 * acciones pasan debajo.
 */
export const PanelEncabezado = ({
  titulo,
  badge,
  tonoBadge = "accent",
  subtitulo,
  acciones,
  migas = null,
}) => (
  <header className="panel-encabezado">
    <div className="panel-encabezado__texto">
      {migas ? <p className="panel-migas">{migas}</p> : null}
      <div className="panel-encabezado__linea">
        <h1 className="panel-titulo">{titulo}</h1>
        {badge ? (
          typeof badge === "string" ? (
            <Badge tono={tonoBadge}>{badge}</Badge>
          ) : (
            badge
          )
        ) : null}
      </div>
      {subtitulo ? <p className="panel-bajada">{subtitulo}</p> : null}
    </div>
    {acciones ? <div className="panel-encabezado__acciones">{acciones}</div> : null}
  </header>
);

/** Migas de pan de las vistas de detalle. */
export const PanelMigas = ({ items = [] }) => (
  <p className="panel-migas">
    {items.map((item, indice) => (
      <span key={`${item.texto}-${indice}`}>
        {indice > 0 ? <span aria-hidden="true"> / </span> : null}
        {item.ruta ? <Link to={item.ruta}>{item.texto}</Link> : item.texto}
      </span>
    ))}
  </p>
);
