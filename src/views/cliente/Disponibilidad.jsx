import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { AppHeader } from "@/components/cliente/Cabeceras";
import { Button, Chip, EmptyState, Icon } from "@/components/ui";
import { ALTA_DEMANDA, DISPONIBILIDAD } from "@/content/cliente";
import { CONTACTO } from "@/content/sitio";
import { fechaCorta, hoyISO, sumarDias } from "@/lib/horario";
import {
  MESAS,
  TURNOS_RESERVA,
  construirReserva,
  diaSemana,
  estadosDelDia,
  fechaConDia,
  fechaLarga,
  horaConTurno,
  mesasLibres,
  resumenDeSlot,
  slotsDisponibles,
} from "@/lib/reservas";
import { useCuenta } from "@/store/cuentaContexto";
import { useMesas } from "@/store/mesasContexto";
import { useReservas } from "@/store/reservasContexto";

/** Cada filtro rápido es una ventana de fechas; el selector elige dentro. */
const RANGOS = {
  hoy: [0, 0],
  manana: [1, 1],
  semana: [2, 6],
};

const rangoDe = (idFiltro) => RANGOS[idFiltro] ?? RANGOS.hoy;

const filtroDeFecha = (fecha, hoy) => {
  if (fecha === hoy) return "hoy";
  if (fecha === sumarDias(new Date(`${hoy}T00:00:00`), 1)) return "manana";
  return "semana";
};

/**
 * Disponibilidad del cliente: fecha, turno, hora y mesa.
 *
 * Todo lo que se ve se deriva del borrador guardado y de las reservas reales:
 * un turno sin mesas para el grupo se deshabilita y, si el horario elegido se
 * llena, la pantalla entra en el estado de alta demanda con lista de espera.
 */
export const Disponibilidad = () => {
  const { sesion } = useCuenta();
  const { mesas: mesasDelSalon } = useMesas();
  const { reservas, borrador, actualizarBorrador, crearReserva } = useReservas();
  const navegar = useNavigate();
  const [filtroManual, setFiltroManual] = useState(null);

  const hoy = hoyISO();
  const { fecha, hora, personas, mesaId } = borrador;

  const fechas = useMemo(() => {
    const referencia = new Date(`${hoy}T00:00:00`);
    const activo = filtroManual ?? filtroDeFecha(fecha, hoy);
    const [desde, hasta] = rangoDe(activo);
    return {
      activo,
      dias: Array.from({ length: hasta - desde + 1 }, (_, indice) =>
        sumarDias(referencia, desde + indice),
      ),
    };
  }, [filtroManual, fecha, hoy]);

  // El borrador arranca siempre en una fecha válida de la ventana.
  useEffect(() => {
    if (!fecha || fecha < hoy) {
      actualizarBorrador({ fecha: hoy, hora: null, mesaId: null });
    }
  }, [fecha, hoy, actualizarBorrador]);

  const estados = useMemo(
    () =>
      estadosDelDia({ fechaISO: fecha, personas, reservas, mesas: mesasDelSalon }),
    [fecha, personas, reservas, mesasDelSalon],
  );

  const mesas = useMemo(
    () =>
      hora
        ? mesasLibres({
            fechaISO: fecha,
            hora,
            personas,
            reservas,
            mesas: mesasDelSalon,
          })
        : [],
    [fecha, hora, personas, reservas, mesasDelSalon],
  );

  // Si la mesa elegida deja de estar libre para el grupo actual, se limpia:
  // nunca se confirma una mesa ocupada. Una franja llena sí se puede elegir:
  // es el camino a la lista de espera.
  useEffect(() => {
    if (!fecha || !mesaId) return;
    if (!mesas.some((mesa) => mesa.id === mesaId)) {
      actualizarBorrador({ mesaId: null });
    }
  }, [fecha, mesaId, mesas, actualizarBorrador]);

  const mesaElegida =
    mesasDelSalon.find((mesa) => mesa.id === mesaId) ??
    MESAS.find((mesa) => mesa.id === mesaId) ??
    null;
  const sinMesas = Boolean(hora) && mesas.length === 0;
  const alternativas = useMemo(
    () =>
      slotsDisponibles({
          fechaISO: fecha,
          personas,
          reservas,
          mesas: mesasDelSalon,
        })
        .filter((candidata) => candidata !== hora)
        .slice(0, 2),
    [fecha, personas, reservas, hora, mesasDelSalon],
  );

  const elegirFiltro = (id) => {
    const [desde] = rangoDe(id);
    const objetivo = sumarDias(new Date(`${hoy}T00:00:00`), desde);
    setFiltroManual(id);
    actualizarBorrador({ fecha: objetivo, hora: null, mesaId: null });
  };

  const elegirFecha = (evento) => {
    actualizarBorrador({ fecha: evento.target.value, hora: null, mesaId: null });
  };

  const elegirHora = (nuevaHora) => {
    actualizarBorrador({ hora: nuevaHora, mesaId: null });
  };

  const unirseAListaEspera = () => {
    const reserva = construirReserva({
      correo: sesion.correo,
      nombre: sesion.nombre,
      telefono: CONTACTO.celular,
      borrador: { ...borrador, mesaId: null },
      reservas,
      estado: "lista-espera",
    });
    crearReserva(reserva);
    navegar(`/reservar/confirmacion/${reserva.folio}`, { replace: true });
  };

  const continuar = () => navegar("/reservar/platos");

  const resumen = (
    <aside className="summary-card" aria-label={DISPONIBILIDAD.resumenTitulo}>
      <p className="summary-card__title">{DISPONIBILIDAD.resumenTitulo}</p>

      <div className="summary-card__rows">
        <div className="summary-row">
          <span className="summary-row__label">Fecha</span>
          <span className="summary-row__value">
            {fecha ? fechaConDia(fecha) : "Sin elegir"}
          </span>
        </div>
        <div className="summary-row">
          <span className="summary-row__label">Hora</span>
          <span className="summary-row__value">
            {hora ? horaConTurno(hora) : "Sin elegir"}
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

      {mesaElegida ? (
        <p className="summary-card__ok">
          <Icon name="check" size={16} />
          {DISPONIBILIDAD.sinConflictos}
        </p>
      ) : null}

      <div className="summary-card__actions">
        <Button onClick={continuar} disabled={!hora || !mesaElegida}>
          {DISPONIBILIDAD.continuar}
        </Button>
        <a className="auth__link" href="#filtros">
          {DISPONIBILIDAD.cambiarFecha}
        </a>
      </div>

      <p className="summary-card__note">{DISPONIBILIDAD.notaResumen}</p>
    </aside>
  );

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
            {DISPONIBILIDAD.filtros.map((filtro) => (
              <Chip
                key={filtro.id}
                activo={fechas.activo === filtro.id}
                onClick={() => elegirFiltro(filtro.id)}
              >
                {filtro.label}
              </Chip>
            ))}
          </div>

          <div className="booking-bar__spacer" />

          <div className="date-field">
            <span className="date-field__icon" aria-hidden="true">
              <Icon name="calendar" size={20} />
            </span>
            <label className="visually-hidden" htmlFor="fecha-reserva">
              {DISPONIBILIDAD.etiquetaFecha}
            </label>
            <select id="fecha-reserva" value={fecha ?? hoy} onChange={elegirFecha}>
              {fechas.dias.map((dia) => (
                <option key={dia} value={dia}>
                  {`${fechaCorta(dia)} · ${diaSemana(dia)}`}
                </option>
              ))}
            </select>
          </div>

          <div className="booking-bar__group">
            <label className="booking-bar__label" htmlFor="personas-reserva">
              {DISPONIBILIDAD.etiquetaPersonas}
            </label>
            <select
              className="select-brand"
              id="personas-reserva"
              value={personas}
              onChange={(evento) =>
                actualizarBorrador({ personas: evento.target.value })
              }
            >
              {Array.from({ length: 6 }, (_, indice) => indice + 1).map((numero) => (
                <option key={numero} value={numero}>
                  {DISPONIBILIDAD.textoPersonas(numero)}
                </option>
              ))}
            </select>
          </div>

          <div className="booking-bar__group">
            {DISPONIBILIDAD.personasRapidas.map((numero) => (
              <Chip
                key={numero}
                activo={Number(personas) === numero}
                aria-label={`${numero} personas`}
                onClick={() => actualizarBorrador({ personas: numero })}
              >
                {numero}
              </Chip>
            ))}
          </div>
        </div>

        <div className="booking-layout">
          <div className="booking-layout__main">
            <section className="slots" aria-label="Horarios disponibles">
              <div className="slots__head">
                <p className="slots__title">
                  {fecha ? fechaLarga(fecha) : "Elige una fecha"}
                </p>
                <p className="slots__meta">
                  {hora
                    ? resumenDeSlot({
                        fechaISO: fecha,
                        hora,
                        personas,
                        reservas,
                        mesas: mesasDelSalon,
                      })
                    : DISPONIBILIDAD.elegirHora}
                </p>
              </div>

              {TURNOS_RESERVA.map((turno) => (
                <div className="slots__row" key={turno.id}>
                  <span className="slots__turno">{turno.nombre}</span>
                  {turno.slots.map((opcion) => {
                    const estado = estados[opcion];
                    const seleccionada = hora === opcion;
                    const clases = [
                      "slot",
                      seleccionada ? "is-selected" : "",
                      estado === "ocupado" ? "is-busy" : "",
                      estado === "alta-demanda" ? "is-peak" : "",
                    ]
                      .filter(Boolean)
                      .join(" ");

                    return (
                      <button
                        key={opcion}
                        type="button"
                        className={clases}
                        aria-pressed={seleccionada}
                        onClick={() => elegirHora(opcion)}
                      >
                        {opcion}
                        {estado === "ocupado" ? (
                          <span className="slot__estado">· ocupado</span>
                        ) : null}
                        {estado === "alta-demanda" ? (
                          <span className="slot__estado">· alta demanda</span>
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              ))}

              <p className="slots__meta">{DISPONIBILIDAD.notaOcupadas}</p>
            </section>

            {sinMesas ? (
              <>
                <div className="alert-brand" role="status">
                  <span className="alert-brand__icon" aria-hidden="true">
                    <Icon name="alert" size={26} />
                  </span>
                  <div>
                    <p className="alert-brand__title">
                      {ALTA_DEMANDA.avisoTitulo(hora)}
                    </p>
                    <p className="alert-brand__text">
                      {ALTA_DEMANDA.avisoTexto(personas, hora)}
                    </p>
                  </div>
                </div>

                <div className="alt-grid">
                  <div className="alt-card">
                    <p className="alt-card__eyebrow">{ALTA_DEMANDA.otraHoraEtiqueta}</p>
                    <p className="alt-card__title">
                      {alternativas.length > 0
                        ? ALTA_DEMANDA.otraHoraTitulo(alternativas)
                        : ALTA_DEMANDA.otraHoraEtiqueta}
                    </p>
                    <p className="alt-card__text">
                      {alternativas.length > 0
                        ? ALTA_DEMANDA.otraHoraTexto(personas, "cena")
                        : "No quedan horarios libres para este grupo hoy."}
                    </p>
                    <div className="alt-card__chips">
                      {alternativas.map((opcion) => (
                        <Chip key={opcion} onClick={() => elegirHora(opcion)}>
                          {opcion}
                        </Chip>
                      ))}
                    </div>
                    {alternativas.length > 0 ? (
                      <Button
                        variante="secondary"
                        onClick={() => elegirHora(alternativas[0])}
                      >
                        {ALTA_DEMANDA.verHorarios(alternativas[0])}
                      </Button>
                    ) : null}
                  </div>

                  <div className="alt-card">
                    <p className="alt-card__eyebrow">{ALTA_DEMANDA.esperaEtiqueta}</p>
                    <p className="alt-card__title">{ALTA_DEMANDA.esperaTitulo}</p>
                    <p className="alt-card__text">
                      {ALTA_DEMANDA.esperaTexto(personas, hora)}
                    </p>
                    <p className="alt-card__ok">
                      <Icon name="check" size={16} />
                      {ALTA_DEMANDA.esperaNota}
                    </p>
                  </div>
                </div>

                <div className="alt-actions">
                  <Button onClick={unirseAListaEspera}>
                    {ALTA_DEMANDA.esperaBoton}
                  </Button>
                  <Button
                    variante="secondary"
                    icono="whatsapp"
                    as="a"
                    href={CONTACTO.whatsappUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {ALTA_DEMANDA.whatsapp}
                  </Button>
                </div>

                <p className="alt-pie">{ALTA_DEMANDA.pie(CONTACTO.celular)}</p>
              </>
            ) : (
              <section className="mesas" aria-label="Mesas disponibles">
                <div className="mesas__head">
                  <p className="mesas__title">
                    {DISPONIBILIDAD.mesasTitulo(personas)}
                  </p>
                  <p className="mesas__meta">
                    {hora
                      ? `${fechaLarga(fecha)} · ${hora}`
                      : DISPONIBILIDAD.elegirHora}
                  </p>
                </div>

                {!hora ? (
                  <EmptyState
                    icono="clock"
                    titulo={DISPONIBILIDAD.sinHoraTitulo}
                    mensaje={DISPONIBILIDAD.sinHoraMensaje}
                  />
                ) : (
                  <div className="mesa-grid">
                    {mesas.map((mesa) => {
                      const elegida = mesa.id === mesaId;
                      return (
                        <button
                          key={mesa.id}
                          type="button"
                          className={`mesa-card ${elegida ? "is-selected" : ""}`.trim()}
                          aria-pressed={elegida}
                          onClick={() =>
                            actualizarBorrador({
                              mesaId: elegida ? null : mesa.id,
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
            )}
          </div>

          {sinMesas ? null : resumen}
        </div>
      </div>
    </>
  );
};
