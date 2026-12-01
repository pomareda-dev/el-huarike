import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { Modal } from "react-bootstrap";

import { AppHeader } from "@/components/cliente/Cabeceras";
import { Badge, Button, EmptyState, Icon, ToastBrand } from "@/components/ui";
import { MIS_RESERVAS } from "@/content/cliente";
import { adaptarReserva, cancelarReservaApi, cargarMisReservasApi } from "@/lib/clienteApi";
import {
  descripcionMesa,
  diaCorto,
  diaNumero,
  estadoReserva,
  fechaLargaConAnio,
  horaConTurno,
  mesCorto,
  soles,
  totalPreorden,
} from "@/lib/reservas";
import { useCuenta } from "@/store/cuentaContexto";

/**
 * «Mis reservas» del cliente: próximas con acciones y pasadas atenuadas.
 *
 * Cancelar respeta la regla de negocio (sin costo hasta 2 horas antes) y pide
 * confirmación antes de tocar el estado; el aviso posterior informa el folio.
 */
export const MisReservas = () => {
  const { sesion } = useCuenta();
  const [detalle, setDetalle] = useState(null);
  const [aviso, setAviso] = useState(null);
  const [estado, setEstado] = useState({ cargando: true, proximas: [], pasadas: [], error: null });

  const cargar = () => {
    setEstado((anterior) => ({ ...anterior, cargando: true, error: null }));
    cargarMisReservasApi()
      .then((respuesta) => setEstado({
        cargando: false,
        proximas: (respuesta.proximas ?? respuesta.data?.proximas ?? []).map(adaptarReserva),
        pasadas: (respuesta.pasadas ?? respuesta.data?.pasadas ?? []).map(adaptarReserva),
        error: null,
      }))
      .catch((error) => setEstado({ cargando: false, proximas: [], pasadas: [], error }));
  };

  useEffect(() => { void Promise.resolve().then(cargar); }, []);
  const { proximas, pasadas } = estado;

  if (!sesion) return <Navigate to="/login" replace />;

  const cancelar = async (reserva) => {
    const confirmado =
      typeof window !== "undefined" &&
      typeof window.confirm === "function" &&
      window.confirm(MIS_RESERVAS.confirmarCancelacion(reserva.folio));
    if (!confirmado) return;

    try {
      await cancelarReservaApi(reserva.folio);
      setAviso(reserva.folio);
      cargar();
    } catch (error) {
      setAviso({ error: error.message });
    }
  };

  const filasDetalle = (reserva) => {
    const { porciones, subtotal } = totalPreorden(reserva.platos);
    const filas = [
      { etiqueta: "Fecha", valor: fechaLargaConAnio(reserva.fecha) },
      { etiqueta: "Hora", valor: horaConTurno(reserva.hora) },
      { etiqueta: "Mesa", valor: descripcionMesa(reserva) },
      { etiqueta: "Personas", valor: reserva.personas },
      { etiqueta: "Folio", valor: reserva.folio },
    ];
    if (porciones > 0) {
      filas.push({
        etiqueta: "Preorden",
        valor: `${porciones} porciones · ${soles(subtotal)}`,
      });
    }
    if (reserva.notas) {
      filas.push({ etiqueta: "Notas", valor: reserva.notas });
    }
    return filas;
  };

  const listaPasadas = (titulo) => (
    <section className="resa-section" aria-label={titulo}>
      <div className="resa-section__head">
        <h2 className="resa-section__title">{titulo}</h2>
        <span className="resa-section__meta">
          {pasadas.length > 0 ? MIS_RESERVAS.rangoPasadas : MIS_RESERVAS.sinPasadas}
        </span>
      </div>

      {pasadas.map((reserva) => (
        <div className="resa-pasada" key={reserva.folio}>
          <span>
            {`${fechaLargaConAnio(reserva.fecha)} · ${horaConTurno(reserva.hora)}`}
          </span>
          <span className="resa-pasada__mesa">{descripcionMesa(reserva)}</span>
          <Badge tono="neutral">Finalizada</Badge>
          <button
            type="button"
            className="resa-pasada__accion"
            onClick={() => setDetalle(reserva)}
          >
            {MIS_RESERVAS.verDetalle}
          </button>
        </div>
      ))}
    </section>
  );

  return (
    <>
      <AppHeader
        titulo={MIS_RESERVAS.titulo}
        accion={
          <Link
            className="app-header__action"
            to="/contacto"
            aria-label="Ayuda con tus reservas"
          >
            <Icon name="info" size={20} />
          </Link>
        }
      />

      <div className="app-page">
        <div className="app-page__head">
          <h1 className="app-page__title">{MIS_RESERVAS.titulo}</h1>
          <p className="app-page__lead" role="status">
            {MIS_RESERVAS.bajada(proximas.length)}
          </p>
        </div>

        {proximas.length === 0 && pasadas.length === 0 ? (
          <EmptyState
            icono="calendar"
            titulo={MIS_RESERVAS.vacioTitulo}
            mensaje={MIS_RESERVAS.vacioMensaje}
            accion={
              <Button as={Link} to="/reservar">
                {MIS_RESERVAS.vacioAccion}
              </Button>
            }
          />
        ) : null}

        {proximas.length > 0 ? (
          <div className="resa-list">
            {proximas.map((reserva) => {
              const estado = estadoReserva(reserva);
              const cancelable = reserva.estado !== "cancelada";

              return (
                <article className="resa-card" key={reserva.folio}>
                  <div className="resa-card__date">
                    <span className="resa-card__dia">{diaCorto(reserva.fecha)}</span>
                    <span className="resa-card__numero">
                      {diaNumero(reserva.fecha)}
                    </span>
                    <span className="resa-card__mes">{mesCorto(reserva.fecha)}</span>
                  </div>
                  <span className="resa-card__sep" aria-hidden="true" />
                  <div className="resa-card__body">
                    <p className="resa-card__title">{horaConTurno(reserva.hora)}</p>
                    <p className="resa-card__meta">{descripcionMesa(reserva)}</p>
                    <p className="resa-card__folio">
                      {MIS_RESERVAS.folio(reserva.folio)}
                    </p>
                  </div>
                  <div className="resa-card__side">
                    <Badge tono={estado.tono}>{estado.etiqueta}</Badge>
                    <div className="resa-card__actions">
                      <Button
                        variante="secondary"
                        tamano="sm"
                        onClick={() => setDetalle(reserva)}
                      >
                        {MIS_RESERVAS.verDetalle}
                      </Button>
                      {cancelable ? (
                        <Button
                          variante="ghost"
                          tamano="sm"
                          onClick={() => cancelar(reserva)}
                        >
                          {MIS_RESERVAS.cancelar}
                        </Button>
                      ) : (
                        <span className="resa-card__nota">
                          {MIS_RESERVAS.noCancelable}
                        </span>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : null}

        {estado.cargando ? <p role="status">Cargando tus reservas…</p> : null}
        {estado.error ? <div role="alert" className="field__error">{estado.error.message} <button type="button" className="auth__link" onClick={cargar}>Reintentar</button></div> : null}
        {pasadas.length > 0 ? listaPasadas(MIS_RESERVAS.pasadas) : null}
      </div>

      <Modal
        show={Boolean(detalle)}
        onHide={() => setDetalle(null)}
        centered
        aria-labelledby="detalle-titulo"
      >
        <Modal.Header closeButton>
          <Modal.Title id="detalle-titulo" className="text-card-title">
            {MIS_RESERVAS.detalleTitulo}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {detalle ? (
            <div className="summary-card__rows">
              {filasDetalle(detalle).map((fila) => (
                <div className="summary-row" key={fila.etiqueta}>
                  <span className="summary-row__label">{fila.etiqueta}</span>
                  <span className="summary-row__value">{fila.valor}</span>
                </div>
              ))}
            </div>
          ) : null}
        </Modal.Body>
        <Modal.Footer>
          <Button variante="secondary" onClick={() => setDetalle(null)}>
            {MIS_RESERVAS.detalleCerrar}
          </Button>
        </Modal.Footer>
      </Modal>

      <ToastBrand
        mostrar={Boolean(aviso)}
        tono="info"
        titulo={typeof aviso === "string" ? MIS_RESERVAS.cancelada(aviso) : "No pudimos cancelar"}
        mensaje={typeof aviso === "string" ? MIS_RESERVAS.canceladaMensaje : aviso?.error}
        onClose={() => setAviso(null)}
      />
    </>
  );
};
