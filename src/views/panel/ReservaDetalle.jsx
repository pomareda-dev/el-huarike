import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";

import {
  EstadoReserva,
  ModalPanel,
  PanelEncabezado,
  PanelMigas,
} from "@/components/panel";
import { Button, EmptyState, ToastBrand } from "@/components/ui";
import { COPY_DETALLE } from "@/content/panel";
import { DURACION_MINUTOS, horaConTurno } from "@/lib/reservas";
import { TURNOS_FILTRO } from "@/lib/panel";

import { cambiarEstadoReservaPanel, tokenPanel } from "./api";
import { useRecursoPanel } from "./useRecursoPanel";

const fechaHora = (iso) => {
  const fecha = new Date(iso);
  if (Number.isNaN(fecha.getTime())) return "—";
  return new Intl.DateTimeFormat("es-PE", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  })
    .format(fecha)
    .replace(".", "")
    .replace(",", " a las");
};

const categoriaDe = (entrada) => {
  if (entrada.tipo === "creacion") return "is-info";
  if (entrada.tipo === "estado") {
    return /cancel|asistió|no-show/i.test(entrada.texto)
      ? "is-alerta"
      : "is-ok";
  }
  return "";
};

/**
 * Detalle de una reserva contra `GET /panel/reservas/{folio}`, con las
 * acciones de recepción: editar, confirmar, marcar no asistió y cancelar
 * (con confirmación explícita). El historial viene del recurso: el servidor
 * es el dueño del registro de cambios.
 */
export const ReservaDetalle = () => {
  const { folio } = useParams();
  const ubicacion = useLocation();
  const navegar = useNavigate();
  const [modal, setModal] = useState(false);
  const [aviso, setAviso] = useState(
    ubicacion.state?.aviso ? { titulo: ubicacion.state.aviso, tono: "success" } : null,
  );
  const [cambiando, setCambiando] = useState(false);

  const { cargando, datos, error, recargar } = useRecursoPanel(
    `panel/reservas/${folio}`,
    {
      alSinSesion: () =>
        navegar("/login", {
          state: { desde: `${ubicacion.pathname}${ubicacion.search}` },
        }),
    },
  );

  // El aviso viene del alta o de la edición; se limpia del historial para que
  // una recarga no lo repita.
  useEffect(() => {
    if (ubicacion.state?.aviso) {
      navegar(ubicacion.pathname, { replace: true });
    }
  }, [ubicacion.state?.aviso, ubicacion.pathname, navegar]);

  if (cargando && !datos) {
    return (
      <>
        <PanelMigas
          items={[
            { texto: "Reservas", ruta: "/panel/reservas" },
            { texto: `Reserva ${folio}` },
          ]}
        />
        <div className="panel-reservas__cargando" role="status">
          <span className="panel-sr-only">{COPY_DETALLE.cargando}</span>
          <span className="panel-skeleton panel-reservas__skeleton" />
          <span className="panel-skeleton panel-reservas__skeleton" />
        </div>
      </>
    );
  }

  if (error) {
    const es404 = error.status === 404;
    return (
      <>
        <PanelMigas
          items={[
            { texto: "Reservas", ruta: "/panel/reservas" },
            { texto: `Reserva ${folio}` },
          ]}
        />
        <EmptyState
          icono="alert"
          titulo={es404 ? COPY_DETALLE.sinReserva : COPY_DETALLE.errorTitulo}
          mensaje={
            es404
              ? "Puede que el folio esté mal escrito o que la reserva se haya eliminado."
              : COPY_DETALLE.errorTexto
          }
          accion={
            <Button
              as={Link}
              to="/panel/reservas"
              variante={es404 ? "primary" : "secondary"}
            >
              Volver a las reservas
            </Button>
          }
        />
        {!es404 ? (
          <div className="panel-vacio__acciones">
            <Button variante="primary" type="button" onClick={() => recargar()}>
              {COPY_DETALLE.reintentar}
            </Button>
          </div>
        ) : null}
      </>
    );
  }

  const reserva = datos?.data ?? null;

  if (!reserva) {
    return (
      <>
        <PanelMigas
          items={[
            { texto: "Reservas", ruta: "/panel/reservas" },
            { texto: `Reserva ${folio}` },
          ]}
        />
        <EmptyState
          icono="calendar"
          titulo={COPY_DETALLE.sinReserva}
          mensaje="Puede que el folio esté mal escrito o que la reserva se haya eliminado."
          accion={
            <Button as={Link} to="/panel/reservas" variante="primary">
              Volver a las reservas
            </Button>
          }
        />
      </>
    );
  }

  const historial = reserva.historial ?? [];
  const creacion = historial.find((entrada) => entrada.tipo === "creacion");
  const lineaCreacion = creacion
    ? COPY_DETALLE.creada(
        fechaHora(creacion.cuando),
        creacion.autor ?? reserva.creada_por,
      )
    : reserva.creada_por
      ? `Creada por ${reserva.creada_por}`
      : "";

  const cambiarEstado = async (estado, texto) => {
    setCambiando(true);
    try {
      await cambiarEstadoReservaPanel(tokenPanel(), folio, estado);
      setAviso({ titulo: texto, tono: "success" });
      await recargar();
    } catch (fallo) {
      setAviso({ titulo: fallo.message, tono: "danger" });
    } finally {
      setCambiando(false);
      setModal(false);
    }
  };

  const confirmarCancelacion = () =>
    cambiarEstado("cancelada", COPY_DETALLE.exitoCancelar);

  const digitos = String(reserva.telefono ?? "").replace(/\D/g, "");
  const whatsapp = digitos ? `https://wa.me/${digitos}` : null;
  const turno = reserva.turno
    ? TURNOS_FILTRO.find((opcion) => opcion.id === reserva.turno) ?? null
    : null;
  const puedeConfirmar = ["por-confirmar", "lista-espera"].includes(
    reserva.estado,
  );
  const puedeNoShow = reserva.estado === "confirmada";
  const puedeCancelar = !["cancelada", "finalizada", "no-show"].includes(
    reserva.estado,
  );

  return (
    <>
      <PanelMigas
        items={[
          { texto: "Reservas", ruta: "/panel/reservas" },
          { texto: `Reserva ${reserva.folio}` },
        ]}
      />
      <PanelEncabezado
        titulo={COPY_DETALLE.titulo(reserva.folio)}
        badge={<EstadoReserva reserva={reserva} />}
        subtitulo={lineaCreacion}
        acciones={
          <>
            <Button
              as={Link}
              to={`/panel/reservas/${reserva.folio}/editar`}
              variante="secondary"
            >
              {COPY_DETALLE.editar}
            </Button>
            {puedeConfirmar ? (
              <Button
                variante="primary"
                type="button"
                disabled={cambiando}
                onClick={() =>
                  cambiarEstado("confirmada", COPY_DETALLE.exitoConfirmar)
                }
              >
                {COPY_DETALLE.confirmar}
              </Button>
            ) : null}
            {puedeNoShow ? (
              <Button
                variante="secondary"
                type="button"
                disabled={cambiando}
                onClick={() => cambiarEstado("no-show", COPY_DETALLE.exitoNoShow)}
              >
                {COPY_DETALLE.noShow}
              </Button>
            ) : null}
            {puedeCancelar ? (
              <Button
                variante="peligro"
                type="button"
                disabled={cambiando}
                onClick={() => setModal(true)}
              >
                {COPY_DETALLE.cancelar}
              </Button>
            ) : null}
          </>
        }
      />

      <div className="panel-detalle">
        <div className="panel-split">
          <section
            className="panel-card panel-card__body"
            aria-label="Datos de la reserva"
          >
            <p className="panel-dato__label">{COPY_DETALLE.folio}</p>
            <p className="panel-detalle__folio">{reserva.folio}</p>
            <hr className="panel-divider" />

            <div className="panel-datos-grid">
              <div className="panel-dato">
                <span className="panel-dato__label">{COPY_DETALLE.cliente}</span>
                <span className="panel-dato__valor">{reserva.nombre}</span>
              </div>
              <div className="panel-dato">
                <span className="panel-dato__label">{COPY_DETALLE.fecha}</span>
                <span className="panel-dato__valor">
                  {reserva.fecha_larga}
                </span>
              </div>
              <div className="panel-dato">
                <span className="panel-dato__label">{COPY_DETALLE.telefono}</span>
                <span className="panel-dato__valor">
                  {reserva.telefono || "—"}
                </span>
              </div>
              <div className="panel-dato">
                <span className="panel-dato__label">{COPY_DETALLE.hora}</span>
                <span className="panel-dato__valor">
                  {reserva.hora} · {DURACION_MINUTOS} min
                </span>
              </div>
              <div className="panel-dato">
                <span className="panel-dato__label">{COPY_DETALLE.correo}</span>
                <span className="panel-dato__valor">
                  {reserva.correo || "—"}
                </span>
              </div>
              <div className="panel-dato">
                <span className="panel-dato__label">{COPY_DETALLE.mesa}</span>
                <span className="panel-dato__valor">
                  {reserva.mesa
                    ? `Mesa ${reserva.mesa.numero} · ${reserva.mesa.zona}`
                    : "Sin mesa"}
                </span>
              </div>
              <div className="panel-dato">
                <span className="panel-dato__label">{COPY_DETALLE.personas}</span>
                <span className="panel-dato__valor">
                  {reserva.personas}{" "}
                  {reserva.personas === 1 ? "persona" : "personas"}
                </span>
              </div>
              <div className="panel-dato">
                <span className="panel-dato__label">{COPY_DETALLE.turno}</span>
                <span className="panel-dato__valor">
                  {turno?.nombre ?? horaConTurno(reserva.hora)}
                </span>
              </div>
            </div>

            <hr className="panel-divider" />
            <p className="panel-dato__label">{COPY_DETALLE.notas}</p>
            <p className="panel-detalle__notas">
              {reserva.notas?.trim() ? reserva.notas : COPY_DETALLE.sinNotas}
            </p>

            <hr className="panel-divider" />
            <p className="panel-dato__label">{COPY_DETALLE.historial}</p>
            <ul className="panel-historial">
              {historial.map((entrada, indice) => (
                <li
                  className="panel-historial__item"
                  key={`${entrada.cuando}-${indice}`}
                >
                  <span
                    className={`panel-historial__punto ${categoriaDe(entrada)}`}
                    aria-hidden="true"
                  />
                  <span>
                    <span className="panel-historial__texto">
                      {entrada.texto}
                    </span>
                    <br />
                    <span className="panel-historial__fecha">
                      {fechaHora(entrada.cuando)}
                      {entrada.autor ? ` · ${entrada.autor}` : ""}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <aside
            className="panel-detalle__lateral"
            aria-label="Contacto y políticas"
          >
            <section className="panel-card panel-card__body">
              <p className="panel-resumen__titulo">{COPY_DETALLE.contacto}</p>
              <div className="panel-dato">
                <span className="panel-dato__label">{COPY_DETALLE.telefono}</span>
                <span className="panel-dato__valor">
                  {reserva.telefono || "—"}
                </span>
              </div>
              <div className="panel-dato">
                <span className="panel-dato__label">{COPY_DETALLE.correo}</span>
                <span className="panel-dato__valor">
                  {reserva.correo || "—"}
                </span>
              </div>
              <div className="panel-dato">
                <span className="panel-dato__label">{COPY_DETALLE.canal}</span>
                <span className="panel-dato__valor">WhatsApp</span>
              </div>
              {whatsapp ? (
                <Button
                  as="a"
                  href={whatsapp}
                  target="_blank"
                  rel="noreferrer"
                  variante="secondary"
                  className="btn-block-brand"
                >
                  {COPY_DETALLE.whatsapp}
                </Button>
              ) : null}
              {reserva.telefono ? (
                <Button
                  as="a"
                  href={`tel:${reserva.telefono.replace(/\s/g, "")}`}
                  variante="ghost"
                  className="btn-block-brand"
                >
                  {COPY_DETALLE.llamar}
                </Button>
              ) : null}
            </section>

            <section className="panel-card panel-card__body">
              <p className="panel-resumen__titulo">{COPY_DETALLE.politica}</p>
              <p className="panel-section-subtitle">
                {COPY_DETALLE.politicaTexto}
              </p>
              {puedeCancelar ? (
                <Button
                  variante="peligro"
                  type="button"
                  className="btn-block-brand"
                  onClick={() => setModal(true)}
                >
                  {COPY_DETALLE.cancelar}
                </Button>
              ) : null}
              <p className="panel-form__nota">{COPY_DETALLE.avisoCliente}</p>
            </section>
          </aside>
        </div>
      </div>

      <ModalPanel
        abierto={modal}
        titulo={COPY_DETALLE.modalTitulo}
        tono="peligro"
        onClose={() => setModal(false)}
        acciones={
          <>
            <Button
              variante="secondary"
              type="button"
              onClick={() => setModal(false)}
            >
              {COPY_DETALLE.volver}
            </Button>
            <Button
              variante="peligro"
              type="button"
              disabled={cambiando}
              onClick={confirmarCancelacion}
            >
              {COPY_DETALLE.modalConfirmar}
            </Button>
          </>
        }
      >
        <p>
          {COPY_DETALLE.modalTexto(reserva.folio, reserva.nombre, reserva.hora)}
        </p>
        <p className="panel-form__nota">{COPY_DETALLE.modalAviso}</p>
      </ModalPanel>

      <ToastBrand
        mostrar={Boolean(aviso)}
        titulo={aviso?.titulo}
        tono={aviso?.tono ?? "success"}
        autoCierre={3000}
        onClose={() => setAviso(null)}
      />
    </>
  );
};
