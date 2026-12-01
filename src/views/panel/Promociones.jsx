import { PanelEncabezado } from "@/components/panel";
import { EmptyState } from "@/components/ui";
import { COPY_PROMOCIONES } from "@/content/panel";

/**
 * Stub de la Fase 3: la vista completa (CRUD + foto contra
 * `GET/POST/PUT/DELETE /panel/promociones**`) llega con T3.5.
 */
export const Promociones = () => (
  <>
    <PanelEncabezado
      titulo={COPY_PROMOCIONES.titulo}
      subtitulo={COPY_PROMOCIONES.subtitulo}
      migas={null}
    />
    <EmptyState
      icono="star"
      titulo={COPY_PROMOCIONES.vacioTitulo}
      mensaje={COPY_PROMOCIONES.vacioTexto}
      className="panel-vacio"
    />
  </>
);
