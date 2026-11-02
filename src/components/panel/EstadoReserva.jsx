import { Badge } from "@/components/ui";
import { estadoDeReserva } from "@/lib/panel";

/** Badge del estado de una reserva (texto + tono, nunca solo color). */
export const EstadoReserva = ({ reserva, tono = null }) => {
  const estado = estadoDeReserva(reserva);
  return <Badge tono={tono ?? estado.tono}>{estado.etiqueta}</Badge>;
};
