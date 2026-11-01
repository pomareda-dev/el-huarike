import { Link } from "react-router-dom";

import { Button } from "@/components/ui";

/** Pagina 404 dentro del shell publico. */
export const NotFound = () => (
  <div className="band band--surface">
    <div className="shell text-center d-flex flex-column align-items-center gap-3">
      <span className="eyebrow">Error 404</span>
      <h1 className="text-page-title">Esta página no existe</h1>
      <p className="text-body text-muted-ink" style={{ maxWidth: "52ch" }}>
        Puede que el enlace haya cambiado. Desde el inicio llegas a la carta, a
        las promociones y a nuestras mesas.
      </p>
      <div className="d-flex flex-wrap gap-2 justify-content-center">
        <Button as={Link} to="/">
          Volver al inicio
        </Button>
        <Button as={Link} to="/carta" variante="secondary">
          Ver la carta
        </Button>
      </div>
    </div>
  </div>
);
