import { PanelEncabezado } from "@/components/panel";
import { EmptyState } from "@/components/ui";
import { COPY_HORARIOS } from "@/content/panel";

/**
 * Stub de la Fase 3: la vista completa (CRUD de `GET/POST/PUT/DELETE
 * /panel/horarios**` y `/panel/turnos**`) llega con T3.5b.
 */
export const Horarios = () => (
  <>
    <PanelEncabezado
      titulo={COPY_HORARIOS.titulo}
      subtitulo={COPY_HORARIOS.subtitulo}
      migas={null}
    />
    <EmptyState
      icono="clock"
      titulo={COPY_HORARIOS.franjaVacio}
      mensaje={COPY_HORARIOS.vacioTexto}
      className="panel-vacio"
    />
  </>
);
