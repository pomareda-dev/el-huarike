import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import { AppHeader } from "@/components/cliente/Cabeceras";
import { Badge, Button, EmptyState, Icon, ToastBrand } from "@/components/ui";
import { CONFIRMACION } from "@/content/cliente";
import { CONTACTO } from "@/content/sitio";
import { adaptarReserva, cancelarReservaApi, cargarReservaApi } from "@/lib/clienteApi";
import {
  DURACION_MINUTOS,
  descripcionMesa,
  estadoReserva,
  fechaLargaConAnio,
  horaConTurno,
  inicioDeReserva,
  soles,
  totalPreorden,
} from "@/lib/reservas";

/** Fecha local en el formato compacto que pide el estándar iCalendar. */
const formatoIcs = (fecha) => {
  const dos = (numero) => String(numero).padStart(2, "0");
  return `${fecha.getFullYear()}${dos(fecha.getMonth() + 1)}${dos(fecha.getDate())}T${dos(fecha.getHours())}${dos(fecha.getMinutes())}00`;
};

const puedeDescargar = () =>
  typeof URL !== "undefined" && typeof URL.createObjectURL === "function";

/**
 * Confirmación de la reserva recién creada.
 *
 * La card es la única fuente del dato: folio, fecha, hora, mesa y personas.
 * Desde acá se descarga el evento para el calendario y se sigue a Mis reservas,
 * donde la reserva se puede cancelar. Sin backend, la reserva se creó en este
 * navegador.
 */
export const Confirmacion = () => {
  const { folio } = useParams();
  const navegar = useNavigate();

  const [calendarioDescargado, setCalendarioDescargado] = useState(false);
  const [estado, setEstado] = useState({ cargando: true, reserva: null, error: null });
  const [cancelando, setCancelando] = useState(false);

  useEffect(() => {
    let vigente = true;
    void Promise.resolve().then(() => {
      setEstado({ cargando: true, reserva: null, error: null });
      return cargarReservaApi(folio);
    })
      .then((respuesta) => {
        if (vigente) setEstado({ cargando: false, reserva: adaptarReserva(respuesta.data ?? respuesta), error: null });
      })
      .catch((error) => {
        if (vigente) setEstado({ cargando: false, reserva: null, error });
      });
    return () => { vigente = false; };
  }, [folio]);

  if (estado.cargando) {
    return <div className="app-page app-page--center" role="status">Cargando tu reserva…</div>;
  }

  const reserva = estado.reserva;

  if (!reserva) {
    return (
      <>
        <AppHeader titulo={CONFIRMACION.titulo} />
        <div className="app-page app-page--center">
          <EmptyState
            icono="alert"
            titulo={CONFIRMACION.sinReserva.titulo}
            mensaje={estado.error?.message ?? CONFIRMACION.sinReserva.mensaje}
            accion={
              <Button as={Link} to="/reservar">
                {CONFIRMACION.sinReserva.accion}
              </Button>
            }
          />
        </div>
      </>
    );
  }

  const enEspera = reserva.estado === "lista-espera";
  const { porciones, subtotal } = totalPreorden(reserva.platos);
  const etiquetaEstado = estadoReserva(reserva);

  const descargarCalendario = () => {
    const inicio = inicioDeReserva(reserva);
    if (!inicio) return;
    const fin = new Date(inicio.getTime() + DURACION_MINUTOS * 60 * 1000);

    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//El Huarike//Reservas//ES",
      "BEGIN:VEVENT",
      `UID:${reserva.folio}@elhuarike.com`,
      `DTSTAMP:${formatoIcs(new Date())}`,
      `DTSTART:${formatoIcs(inicio)}`,
      `DTEND:${formatoIcs(fin)}`,
      `SUMMARY:El Huarike · ${horaConTurno(reserva.hora)}`,
      `LOCATION:${CONTACTO.direccion}`,
      `DESCRIPTION:Folio ${reserva.folio}`,
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");

    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const enlace = document.createElement("a");
    enlace.href = url;
    enlace.download = `${reserva.folio}.ics`;
    document.body.appendChild(enlace);
    enlace.click();
    enlace.remove();
    URL.revokeObjectURL(url);
    setCalendarioDescargado(true);
  };

  const deshacer = async () => {
    setCancelando(true);
    try {
      await cancelarReservaApi(reserva.folio);
      navegar("/reservar", { replace: true });
    } finally {
      setCancelando(false);
    }
  };

  return (
    <>
      <AppHeader titulo={CONFIRMACION.titulo} />

      <div className="app-page app-page--center">
        <div className="success-hero">
          <span className="success-hero__icon" aria-hidden="true">
            <Icon name="check" size={34} />
          </span>
          <h1 className="app-page__title">{CONFIRMACION.titulo}</h1>
          <p className="success-hero__lead">
            {enEspera
              ? CONFIRMACION.bajadaEspera(CONTACTO.celular)
              : CONFIRMACION.bajada(CONTACTO.celular)}
          </p>
        </div>

        <div className="confirm-card">
          <div className="confirm-card__head">
            <p className="confirm-card__folio">
              {CONFIRMACION.folio(reserva.folio)}
            </p>
            <Badge tono={etiquetaEstado.tono}>{etiquetaEstado.etiqueta}</Badge>
          </div>

          <div className="confirm-card__rows">
            <div className="summary-row">
              <span className="summary-row__label">
                {CONFIRMACION.etiquetas.fecha}
              </span>
              <span className="summary-row__value">
                {fechaLargaConAnio(reserva.fecha)}
              </span>
            </div>
            <div className="summary-row">
              <span className="summary-row__label">
                {CONFIRMACION.etiquetas.hora}
              </span>
              <span className="summary-row__value">
                {horaConTurno(reserva.hora)}
              </span>
            </div>
            <div className="summary-row">
              <span className="summary-row__label">
                {CONFIRMACION.etiquetas.mesa}
              </span>
              <span className="summary-row__value">{descripcionMesa(reserva)}</span>
            </div>
            <div className="summary-row">
              <span className="summary-row__label">
                {CONFIRMACION.etiquetas.personas}
              </span>
              <span className="summary-row__value">{reserva.personas}</span>
            </div>
            {porciones > 0 ? (
              <div className="summary-row">
                <span className="summary-row__label">Preorden</span>
                <span className="summary-row__value">
                  {porciones} porciones · {soles(subtotal)}
                </span>
              </div>
            ) : null}
          </div>

          <div className="confirm-card__actions">
            <Button
              onClick={descargarCalendario}
              disabled={!puedeDescargar()}
              title={
                puedeDescargar()
                  ? "Descarga un archivo .ics para tu calendario"
                  : "Tu navegador no permite descargar archivos"
              }
              icono="calendar"
            >
              {CONFIRMACION.agregarCalendario}
            </Button>
            <Button variante="secondary" as={Link} to="/mis-reservas">
              {CONFIRMACION.verReservas}
            </Button>
          </div>
          <div className="d-grid">
            <Button variante="ghost" onClick={deshacer} disabled={cancelando}>
              Deshacer
            </Button>
          </div>
        </div>

        <Link className="auth__link mx-auto" to="/reservar">
          {CONFIRMACION.otraReserva}
        </Link>
      </div>

      <ToastBrand
        mostrar={calendarioDescargado}
        tono="info"
        titulo="Calendario descargado"
        mensaje="Abre el archivo .ics para sumar la reserva a tu calendario."
        onClose={() => setCalendarioDescargado(false)}
      />
    </>
  );
};
