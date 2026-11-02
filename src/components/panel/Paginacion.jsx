import { Button } from "@/components/ui";

/** Pie de tabla del panel: resumen a la izquierda y navegación a la derecha. */
export const Paginacion = ({
  resumen,
  pagina,
  totalPaginas,
  onCambio,
  etiqueta = (actual, total) => `Página ${actual} de ${total}`,
  anterior = "Anterior",
  siguiente = "Siguiente",
}) => (
  <div className="panel-paginacion">
    {resumen ? <p className="panel-paginacion__resumen">{resumen}</p> : null}
    <div className="panel-paginacion__nav">
      <p className="panel-paginacion__pagina">{etiqueta(pagina, totalPaginas)}</p>
      <Button
        variante="ghost"
        tamano="sm"
        type="button"
        disabled={pagina <= 1}
        onClick={() => onCambio(pagina - 1)}
      >
        {anterior}
      </Button>
      <Button
        variante="ghost"
        tamano="sm"
        type="button"
        disabled={pagina >= totalPaginas}
        onClick={() => onCambio(pagina + 1)}
      >
        {siguiente}
      </Button>
    </div>
  </div>
);
