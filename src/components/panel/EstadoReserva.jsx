import { Badge } from "@/components/ui";
import { estadoDeReserva } from "@/lib/panel";

/**
 * Badge del estado de una reserva (texto + tono, nunca solo color).
 *
 * Con el API el texto llega hecho (`estado_etiqueta`); el tono sigue siendo
 * un mapa local del slug, porque el servidor no envía color.
 */
export const EstadoReserva = ({ reserva, tono = null }) => {
  const estado = estadoDeReserva(reserva);
  const etiqueta = reserva?.estado_etiqueta ?? estado.etiqueta;
  return <Badge tono={tono ?? estado.tono}>{etiqueta}</Badge>;
};
