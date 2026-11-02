import { Badge } from "@/components/ui";

/**
 * KPI de reportes: etiqueta, cifra grande y detalle.
 *
 * `tono="alerta"` cambia el borde y agrega el badge «Revisar», sin cambiar el
 * color del texto: el estado nunca depende solo del color.
 */
export const KpiCard = ({
  etiqueta,
  valor,
  detalle,
  tono = "neutral",
  accion = null,
  className = "",
}) => (
  <article className={`panel-kpi panel-kpi--${tono} ${className}`.trim()}>
    <p className="panel-kpi__label">{etiqueta}</p>
    <p className="panel-kpi__valor">{valor}</p>
    {detalle ? <p className="panel-kpi__detalle">{detalle}</p> : null}
    {accion}
    {tono === "alerta" ? <Badge tono="accent">Revisar</Badge> : null}
  </article>
);
