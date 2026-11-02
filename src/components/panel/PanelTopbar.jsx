import { useEffect, useState } from "react";

import { Badge } from "@/components/ui";
import { SHELL_PANEL } from "@/content/panel";
import { turnoDelDia } from "@/lib/panel";

const capitalizar = (texto) =>
  texto ? texto.charAt(0).toUpperCase() + texto.slice(1) : "";

const formatearDia = (ahora) =>
  capitalizar(
    new Intl.DateTimeFormat("es-PE", {
      weekday: "long",
      day: "numeric",
      month: "long",
    })
      .format(ahora)
      .replace(",", ""),
  );

const formatearHora = (ahora) =>
  new Intl.DateTimeFormat("es-PE", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(ahora);

/**
 * Topbar del panel: título de la sección, fecha y Hora reales y turno vigente.
 * Se actualiza cada minuto para que la demostración no quede congelada.
 */
export const PanelTopbar = ({ titulo }) => {
  const [ahora, setAhora] = useState(() => new Date());

  useEffect(() => {
    const temporizador = window.setInterval(() => setAhora(new Date()), 60000);
    return () => window.clearInterval(temporizador);
  }, []);

  const turno = turnoDelDia(ahora);

  return (
    <header className="panel-topbar">
      <p className="panel-topbar__title">{titulo ?? SHELL_PANEL.topbar}</p>
      <div className="panel-topbar__meta">
        <p className="panel-topbar__fecha">
          {formatearDia(ahora)} · {formatearHora(ahora)}
        </p>
        <Badge tono={turno === "cerrado" ? "neutral" : "accent"}>
          {SHELL_PANEL.turnos[turno]}
        </Badge>
      </div>
    </header>
  );
};
