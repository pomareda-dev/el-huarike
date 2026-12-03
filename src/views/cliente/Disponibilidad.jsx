import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { AppHeader } from "@/components/cliente/Cabeceras";
import { Button, Chip, EmptyState, Icon } from "@/components/ui";
import { DISPONIBILIDAD } from "@/content/cliente";
import {
  cargarDisponibilidad,
  cargarMesasDisponibles,
  cargarTurnos,
} from "@/lib/clienteApi";
import { diasEntre, esHoraPasada, hoyISO, sumarDias } from "@/lib/horario";
import { fechaConDia, fechaLarga } from "@/lib/reservas";
import { borrar, leer, CLAVE_SELECCION_RESERVA } from "@/services/storage";
import { useReservas } from "@/store/reservasContexto";

const RANGOS = { hoy: [0, 0], manana: [1, 1], semana: [2, 6] };

/** Filtro de fechas que muestra la fecha indicada entre sus opciones. */
const filtroParaFecha = (fechaISO, hoy) => {
  const dias = diasEntre(hoy, fechaISO);
  if (dias === null || dias <= 0) return "hoy";
  if (dias === 1) return "manana";
  return "semana";
};
const estadoDeSlot = (slot) =>
  slot?.estado ??
  slot?.disponibilidad ??
  (slot?.agotado ? "ocupado" : "disponible");

export const Disponibilidad = () => {
  const { borrador, actualizarBorrador } = useReservas();
  const navegar = useNavigate();
  const hoy = hoyISO();
  // El filtro inicial muestra la fecha que dejó lista el widget de la
  // portada, si la selección sigue vigente; el consumo ocurre en el efecto.
  const [filtro, setFiltro] = useState(() => {
    const seleccion = leer(CLAVE_SELECCION_RESERVA, null);
    return seleccion?.fecha && seleccion.fecha >= hoy
      ? filtroParaFecha(seleccion.fecha, hoy)
      : "hoy";
  });
  const [turnos, setTurnos] = useState([]);
  const [slots, setSlots] = useState([]);
  const [mesas, setMesas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const fecha = borrador.fecha && borrador.fecha >= hoy ? borrador.fecha : hoy;
  const personas = Number(borrador.personas ?? 2);
  const hora = borrador.hora;
  const mesaId = borrador.mesaId;

  const dias = useMemo(() => {
    const [desde, hasta] = RANGOS[filtro] ?? RANGOS.hoy;
    const base = new Date(`${hoy}T00:00:00`);
    return Array.from({ length: hasta - desde + 1 }, (_, i) =>
      sumarDias(base, desde + i),
    );
  }, [filtro, hoy]);

  useEffect(() => {
    if (borrador.fecha !== fecha)
      actualizarBorrador({ fecha, hora: null, mesaId: null, mesa: null });
  }, [borrador.fecha, fecha, actualizarBorrador]);

  // Una hora de hoy que ya pasó no se puede reservar: si el borrador trajo una
  // desde una visita anterior, se limpia para no continuar hacia el pasado.
  useEffect(() => {
    if (fecha === hoy && hora && esHoraPasada(hora, fecha))
      actualizarBorrador({ hora: null, mesaId: null, mesa: null });
  }, [fecha, hoy, hora, actualizarBorrador]);

  // La selección hecha en el widget de la portada llega por storage y se toma
  // una sola vez, al montar: solo fecha y personas, nunca turno ni hora.
  const seleccionTomada = useRef(false);
  useEffect(() => {
    if (seleccionTomada.current) return;
    seleccionTomada.current = true;

    const seleccion = leer(CLAVE_SELECCION_RESERVA, null);
    if (!seleccion) return;
    borrar(CLAVE_SELECCION_RESERVA);
    if (!seleccion.fecha || seleccion.fecha < hoy) return;

    const personas = Number(seleccion.personas);
    actualizarBorrador({
      fecha: seleccion.fecha,
      ...(personas >= 1 && personas <= 6 ? { personas } : {}),
      hora: null,
      mesaId: null,
      mesa: null,
    });
  }, [hoy, actualizarBorrador]);

  useEffect(() => {
    let vigente = true;
    void Promise.resolve()
      .then(() => {
        setCargando(true);
        setError(null);
        return Promise.all([
          cargarTurnos(),
          cargarDisponibilidad(fecha, personas),
        ]);
      })
      .then(([turnosRespuesta, disponibilidad]) => {
        if (!vigente) return;
        setTurnos(turnosRespuesta.turnos ?? turnosRespuesta.data ?? []);
        setSlots(disponibilidad.slots ?? disponibilidad.data ?? []);
      })
      .catch((fallo) => vigente && setError(fallo))
      .finally(() => vigente && setCargando(false));
    return () => {
      vigente = false;
    };
  }, [fecha, personas]);

  useEffect(() => {
    if (!hora) return undefined;
    let vigente = true;
    void Promise.resolve()
      .then(() => cargarMesasDisponibles(fecha, hora, personas))
      .then(
        (respuesta) =>
          vigente && setMesas(respuesta.mesas ?? respuesta.data ?? []),
      )
      .catch((fallo) => vigente && setError(fallo));
    return () => {
      vigente = false;
    };
  }, [fecha, hora, personas]);

  useEffect(() => {
    if (mesaId && !mesas.some((mesa) => String(mesa.id) === String(mesaId)))
      actualizarBorrador({ mesaId: null, mesa: null });
  }, [mesaId, mesas, actualizarBorrador]);

  const elegirFecha = (nuevaFecha) =>
    actualizarBorrador({
      fecha: nuevaFecha,
      hora: null,
      mesaId: null,
      mesa: null,
    });
  const elegirHora = (nuevaHora) =>
    actualizarBorrador({ hora: nuevaHora, mesaId: null, mesa: null });
  const mesaElegida =
    mesas.find((mesa) => String(mesa.id) === String(mesaId)) ??
    borrador.mesa ??
    null;
  const sinMesas = Boolean(hora) && !cargando && mesas.length === 0;

  return (
    <>
      <AppHeader
        titulo="Disponibilidad"
        accion={
          <Link
            className="app-header__action"
            to="/contacto"
            aria-label="Ayuda con tu reserva"
          >
            <Icon name="map-pin" size={20} />
          </Link>
        }
      />
      <div className="app-page">
        <div className="app-page__head">
          <h1 className="app-page__title">{DISPONIBILIDAD.titulo}</h1>
          <p className="app-page__lead">{DISPONIBILIDAD.bajada}</p>
        </div>
        <div className="booking-bar" id="filtros">
          <div className="booking-bar__group booking-bar__group--fechas">
            {DISPONIBILIDAD.filtros.map((item) => (
              <Chip
                key={item.id}
                activo={filtro === item.id}
                onClick={() => {
                  setFiltro(item.id);
                  elegirFecha(
                    sumarDias(new Date(`${hoy}T00:00:00`), RANGOS[item.id][0]),
                  );
                }}
              >
                {item.label}
              </Chip>
            ))}
          </div>
          <div className="booking-bar__spacer" />
          <label htmlFor="fecha-reserva">
            Fecha:
          </label>
          <select
            className="select-brand"
            id="fecha-reserva"
            value={fecha}
            onChange={(e) => elegirFecha(e.target.value)}
          >
            {dias.map((dia) => (
              <option key={dia} value={dia}>
                {fechaConDia(dia)}
              </option>
            ))}
          </select>
          <label className="booking-bar__label" htmlFor="personas-reserva">
            Personas:
          </label>
          <select
            className="select-brand"
            id="personas-reserva"
            value={personas}
            onChange={(e) =>
              actualizarBorrador({
                personas: Number(e.target.value),
                hora: null,
                mesaId: null,
                mesa: null,
              })
            }
          >
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <option key={n} value={n}>
                {DISPONIBILIDAD.textoPersonas(n)}
              </option>
            ))}
          </select>
        </div>
        {error ? (
          <div className="alert-brand" role="alert">
            <div>
              <p className="alert-brand__title">
                No pudimos cargar la disponibilidad
              </p>
              <p className="alert-brand__text">{error.message}</p>
              <Button variante="secondary" onClick={() => elegirFecha(fecha)}>
                Reintentar
              </Button>
            </div>
          </div>
        ) : null}
        <div className="booking-layout">
          <div className="booking-layout__main">
            <section className="slots" aria-label="Horarios disponibles">
              <div className="slots__head">
                <p className="slots__title">{fechaLarga(fecha)}</p>
                <p className="slots__meta" role="status">
                  {hora ? `Hora elegida: ${hora}` : DISPONIBILIDAD.elegirHora}
                </p>
              </div>
              {cargando ? (
                <p role="status">Cargando horarios…</p>
              ) : (
                turnos.map((turno) => (
                  <div className="slots__row" key={turno.id}>
                    <span className="slots__turno">{turno.nombre}</span>
                    {(turno.slots ?? []).map((opcion) => {
                      const registro = slots.find(
                        (slot) => slot.hora === opcion,
                      );
                      const llena = ["ocupado", "lleno"].includes(
                        estadoDeSlot(registro),
                      );
                      const pasada = esHoraPasada(opcion, fecha);
                      return (
                        <button
                          key={opcion}
                          type="button"
                          className={`slot ${hora === opcion ? "is-selected" : ""} ${llena ? "is-busy" : ""}`.trim()}
                          aria-pressed={hora === opcion}
                          disabled={llena || pasada}
                          onClick={() => elegirHora(opcion)}
                        >
                          {opcion}
                          {llena ? (
                            <span className="slot__estado"> · ocupado</span>
                          ) : null}
                        </button>
                      );
                    })}
                  </div>
                ))
              )}
            </section>
            <section className="mesas" aria-label="Mesas disponibles">
              <div className="mesas__head">
                <p className="mesas__title">
                  {DISPONIBILIDAD.mesasTitulo(personas)}
                </p>
                <p className="mesas__meta">
                  {hora ?? DISPONIBILIDAD.elegirHora}
                </p>
              </div>
              {!hora ? (
                <EmptyState
                  icono="clock"
                  titulo={DISPONIBILIDAD.sinHoraTitulo}
                  mensaje={DISPONIBILIDAD.sinHoraMensaje}
                />
              ) : sinMesas ? (
                <EmptyState
                  icono="alert"
                  titulo="No quedan mesas para este horario"
                  mensaje="Probá otra hora o fecha; el servidor confirmará la disponibilidad al reservar."
                />
              ) : (
                <div className="mesa-grid">
                  {mesas.map((mesa) => {
                    const elegida = String(mesa.id) === String(mesaId);
                    return (
                      <button
                        key={mesa.id}
                        type="button"
                        className={`mesa-card ${elegida ? "is-selected" : ""}`.trim()}
                        aria-pressed={elegida}
                        onClick={() =>
                          actualizarBorrador({
                            mesaId: elegida ? null : mesa.id,
                            mesa: elegida ? null : mesa,
                          })
                        }
                      >
                        <span className="mesa-card__head">
                          <Icon name="mesa" size={20} />
                          <span className="mesa-card__nombre">
                            Mesa {mesa.numero}
                          </span>
                        </span>
                        <span className="mesa-card__meta">
                          {mesa.zona} · {mesa.capacidad} personas
                        </span>
                        <span className="mesa-card__accion">
                          {elegida
                            ? DISPONIBILIDAD.mesaElegida
                            : DISPONIBILIDAD.elegirMesa}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
          <aside
            className="summary-card"
            aria-label={DISPONIBILIDAD.resumenTitulo}
          >
            <p className="summary-card__title">
              {DISPONIBILIDAD.resumenTitulo}
            </p>
            <div className="summary-card__rows">
              <div className="summary-row">
                <span className="summary-row__label">Fecha</span>
                <span className="summary-row__value">{fechaConDia(fecha)}</span>
              </div>
              <div className="summary-row">
                <span className="summary-row__label">Hora</span>
                <span className="summary-row__value">
                  {hora ?? "Sin elegir"}
                </span>
              </div>
              <div className="summary-row">
                <span className="summary-row__label">Personas</span>
                <span className="summary-row__value">
                  {DISPONIBILIDAD.textoPersonas(personas)}
                </span>
              </div>
              <div className="summary-row">
                <span className="summary-row__label">Mesa</span>
                <span className="summary-row__value">
                  {mesaElegida
                    ? `Mesa ${mesaElegida.numero} · ${mesaElegida.zona}`
                    : "Sin elegir"}
                </span>
              </div>
            </div>
            <div className="summary-card__actions">
              <Button
                onClick={() => navegar("/reservar/platos")}
                disabled={!hora || !mesaElegida}
              >
                Continuar
              </Button>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
};
