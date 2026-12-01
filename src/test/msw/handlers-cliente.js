import { http, HttpResponse } from "msw";

import { urlApi } from "@/services/api";

const base = urlApi();
const manana = "2026-12-01";

export const reservaCliente = {
  folio: "HRK-2481", fecha: manana, fecha_larga: "Martes 1 de diciembre de 2026",
  hora: "20:00", turno: "cena", personas: 4, estado: "confirmada",
  estado_etiqueta: "Confirmada", nombre: "Lucía Ramírez", correo: "demo@elhuarike.com",
  telefono: "+51 987 654 321", notas: "", subtotal: 45, tolerancia_minutos: 15,
  mesa: { id: 4, numero: 4, zona: "Salón", capacidad: 4 },
  platos: [{ plato_id: 1, nombre: "Cebiche clásico", precio: 45, cantidad: 1, importe: 45 }],
};

export const handlersCliente = [
  http.get(`${base}/disponibilidad/mesas`, () => HttpResponse.json({
    mesas: [{ id: 4, numero: 4, zona: "Salón", capacidad: 4 }, { id: 6, numero: 6, zona: "Terraza", capacidad: 6 }],
  })),
  http.post(`${base}/reservas`, async ({ request }) => {
    const cuerpo = await request.json();
    if (!cuerpo.fecha) return HttpResponse.json({ message: "Datos inválidos", errors: { fecha: ["La fecha es obligatoria."] } }, { status: 422 });
    if (Number(cuerpo.mesa_id) === 999) return HttpResponse.json({ message: "La mesa ya no está disponible.", motivo: "conflicto", mesas: [{ id: 4, numero: 4, zona: "Salón", capacidad: 4 }] }, { status: 409 });
    return HttpResponse.json({ data: { ...reservaCliente, ...cuerpo } }, { status: 201 });
  }),
  http.get(`${base}/reservas/:folio`, ({ params }) => params.folio === reservaCliente.folio
    ? HttpResponse.json({ data: reservaCliente })
    : params.folio === "PROHIBIDA"
      ? HttpResponse.json({ message: "No tienes permiso para ver esta reserva." }, { status: 403 })
    : HttpResponse.json({ message: "No encontramos la reserva." }, { status: 404 })),
  http.patch(`${base}/reservas/:folio/cancelar`, ({ params }) => params.folio === reservaCliente.folio
    ? HttpResponse.json({ data: { ...reservaCliente, estado: "cancelada" } })
    : HttpResponse.json({ message: "No encontramos la reserva." }, { status: 404 })),
  http.get(`${base}/mis-reservas`, () => HttpResponse.json({ proximas: [reservaCliente], pasadas: [] })),
];
