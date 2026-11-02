/**
 * Gráfico de ocupación por turno (dos barras).
 *
 * Es CSS puro: cada barra lleva su cifra encima y su etiqueta debajo, así que
 * el dato no depende del color ni del alto de la barra.
 */
export const BarChart = ({
  datos = [],
  vacio = false,
  mensajeVacio = "Sin reservas para esta fecha",
  className = "",
}) => (
  <div className={`panel-chart ${className}`.trim()}>
    {vacio ? (
      <div className="panel-chart__vacio" role="status">
        <div className="panel-chart__barras" aria-hidden="true">
          {datos.map((dato) => (
            <span key={dato.etiqueta} className="panel-chart__barra is-vacia" />
          ))}
        </div>
        <p className="panel-bajada">{mensajeVacio}</p>
      </div>
    ) : (
      <div className="panel-chart__barras">
        {datos.map((dato) => (
          <div className="panel-chart__columna" key={dato.etiqueta}>
            <span className="panel-chart__valor">{dato.valor} %</span>
            <span
              className={`panel-chart__barra${dato.id === "cena" ? " is-cena" : ""}`}
              style={{ height: `${Math.max(4, Math.min(100, dato.valor))}%` }}
              role="img"
              aria-label={`${dato.etiqueta}: ${dato.valor} % de ocupación`}
            />
            <span className="panel-chart__etiqueta">{dato.etiqueta}</span>
          </div>
        ))}
      </div>
    )}
    <span className="panel-chart__referencia" aria-hidden="true">
      100 %
    </span>
  </div>
);
