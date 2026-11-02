import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { PanelEncabezado } from "@/components/panel";
import { Badge, Button, EmptyState, Icon } from "@/components/ui";
import { COPY_CALENDARIO } from "@/content/panel";
import { hoyISO } from "@/lib/horario";
import {
  ETIQUETAS_FRANJA,
  calendarioDelMes,
  calendarioSemana,
  estadoFranjaPanel,
  moverMes,
  tituloMes,
} from "@/lib/panel";
import { TURNOS_RESERVA, diaSemana, fechaLarga, mesConAnio } from "@/lib/reservas";
import { useMesas } from "@/store/mesasContexto";
import { useReservas } from "@/store/reservasContexto";

const DIAS = ["L", "M", "X", "J", "V", "S", "D"];

const formatearFecha = (fechaISO) => fechaLarga(fechaISO);

const capitalizar = (texto) =>
  texto ? texto.charAt(0).toUpperCase() + texto.slice(1) : "";

/**
 * Calendario de ocupación del panel.
 *
 * La grilla son 42 botones (lunes a domingo) con el pico de mesas ocupadas del
 * día y las barras de almuerzo y cena. La ocupación sale de las reservas reales
 * más la simulación determinista del cliente, igual que la disponibilidad.
 */
export const Calendario = () => {
  const { reservas } = useReservas();
  const { mesas } = useMesas();
  const navegar = useNavigate();
  const hoy = hoyISO();

  const hoyFecha = new Date(`${hoy}T00:00:00`);
  const [vista, setVista] = useState("mes");
  const [mesVisible, setMesVisible] = useState({
    anio: hoyFecha.getFullYear(),
    mes: hoyFecha.getMonth(),
  });
  const [seleccionada, setSeleccionada] = useState(hoy);
  const [cargando, setCargando] = useState(false);

  const celdas = useMemo(
    () =>
      calendarioDelMes({
        anio: mesVisible.anio,
        mes: mesVisible.mes,
        reservas,
        mesas,
        hoy,
      }),
    [mesVisible, reservas, mesas, hoy],
  );

  const promedioMes = useMemo(() => {
    const delMes = celdas.filter((celda) => celda.delMes);
    if (delMes.length === 0) return 0;
    return Math.round(
      delMes.reduce((suma, celda) => suma + celda.ocupacion.promedio, 0) /
        delMes.length,
    );
  }, [celdas]);

  const semana = useMemo(
    () => calendarioSemana({ fechaISO: seleccionada, reservas, mesas, hoy }),
    [seleccionada, reservas, mesas, hoy],
  );

  const delDia = useMemo(
    () => reservas.filter((reserva) => reserva.fecha === seleccionada),
    [reservas, seleccionada],
  );

  const personasDelDia = delDia
    .filter((reserva) => reserva.estado !== "lista-espera")
    .reduce((suma, reserva) => suma + (Number(reserva.personas) || 0), 0);

  const franjas = useMemo(
    () =>
      TURNOS_RESERVA.map((turno) => ({
        turno,
        slots: turno.slots.map((hora) => ({
          hora,
          ...estadoFranjaPanel({
            fechaISO: seleccionada,
            hora,
            reservas,
            mesas,
          }),
        })),
      })),
    [seleccionada, reservas, mesas],
  );

  const sugerida = franjas
    .flatMap((grupo) => grupo.slots)
    .find((slot) => slot.estado !== "ocupado") ?? null;

  useEffect(() => {
    if (!cargando) return undefined;
    const temporizador = window.setTimeout(() => setCargando(false), 300);
    return () => window.clearTimeout(temporizador);
  }, [cargando]);

  const cambiarMes = (direccion) => {
    setMesVisible((actual) => moverMes(actual, direccion));
    setCargando(true);
    const objetivo = moverMes(mesVisible, direccion);
    setSeleccionada(
      `${objetivo.anio}-${String(objetivo.mes + 1).padStart(2, "0")}-01`,
    );
  };

  const volverAHoy = () => {
    setMesVisible({ anio: hoyFecha.getFullYear(), mes: hoyFecha.getMonth() });
    setSeleccionada(hoy);
    setCargando(true);
  };

  const seleccionar = (celda) => {
    if (celda.pasado) return;
    setSeleccionada(celda.fechaISO);
    if (celda.delMes) {
      setMesVisible({ anio: mesVisible.anio, mes: mesVisible.mes });
    }
  };

  const irANueva = (hora) =>
    navegar("/panel/reservas/nueva", {
      state: { fecha: seleccionada, hora },
    });

  return (
    <>
      <PanelEncabezado
        titulo={COPY_CALENDARIO.titulo}
        subtitulo={`${mesConAnio(`${mesVisible.anio}-${String(mesVisible.mes + 1).padStart(2, "0")}-01`)} · ${COPY_CALENDARIO.ocupacionMedia(promedioMes)}`}
        migas={null}
        acciones={
          <>
            <div className="panel-segmentado" role="group" aria-label="Vista del calendario">
              <button
                type="button"
                className={`panel-segmentado__opcion${vista === "mes" ? " is-active" : ""}`}
                aria-pressed={vista === "mes"}
                onClick={() => setVista("mes")}
              >
                {COPY_CALENDARIO.mes}
              </button>
              <button
                type="button"
                className={`panel-segmentado__opcion${vista === "semana" ? " is-active" : ""}`}
                aria-pressed={vista === "semana"}
                onClick={() => setVista("semana")}
              >
                {COPY_CALENDARIO.semana}
              </button>
            </div>
            <Button variante="secondary" type="button" onClick={volverAHoy}>
              {COPY_CALENDARIO.hoy}
            </Button>
            <Button
              as={Link}
              to="/panel/reservas/nueva"
              variante="primary"
            >
              {COPY_CALENDARIO.nueva}
            </Button>
          </>
        }
      />

      <div className="panel-split">
        <section className="panel-card panel-calendario" aria-label="Calendario de ocupación">
          <div className="panel-calendario__head">
            <div className="panel-calendario__mes">
              <button
                type="button"
                className="panel-icono-boton"
                aria-label={COPY_CALENDARIO.navAnterior}
                onClick={() => cambiarMes(-1)}
              >
                <Icon name="chevron-left" size={20} />
              </button>
              <p className="panel-calendario__titulo">
                {tituloMes(mesVisible.anio, mesVisible.mes)}
              </p>
              <button
                type="button"
                className="panel-icono-boton"
                aria-label={COPY_CALENDARIO.navSiguiente}
                onClick={() => cambiarMes(1)}
              >
                <Icon name="chevron-right" size={20} />
              </button>
            </div>
            <p className="panel-section-subtitle">
              {COPY_CALENDARIO.ocupacionMedia(promedioMes)}
            </p>
          </div>

          {cargando ? (
            <div
              className="panel-calendario__cargando"
              aria-busy="true"
              role="status"
            >
              <span className="panel-skeleton panel-calendario__skeleton" />
              <span className="panel-section-subtitle">
                {COPY_CALENDARIO.cargando}
              </span>
            </div>
          ) : vista === "mes" ? (
            <>
              <div className="panel-calendario__dias" aria-hidden="true">
                {DIAS.map((dia) => (
                  <span key={dia}>{dia}</span>
                ))}
              </div>
              <div className="panel-calendario__grilla">
                {celdas.map((celda) => {
                  const activa = celda.fechaISO === seleccionada;
                  return (
                    <button
                      key={celda.fechaISO}
                      type="button"
                      className={[
                        "panel-dia",
                        celda.delMes ? "" : "is-otro-mes",
                        celda.pasado ? "is-pasado" : "",
                        activa ? "is-seleccionado" : "",
                      ]
                        .filter(Boolean)
                        .join(" ")}
                      disabled={celda.pasado || !celda.delMes}
                      aria-pressed={activa}
                      aria-label={`${formatearFecha(celda.fechaISO)}${celda.esHoy ? ", hoy" : ""}, ${celda.ocupacion.promedio} % de ocupación`}
                      onClick={() => seleccionar(celda)}
                    >
                      <span className="panel-dia__numero">
                        {celda.dia}
                        {celda.esHoy ? (
                          <span className="panel-dia__hoy">hoy</span>
                        ) : null}
                      </span>
                      <span className="panel-dia__conteo" aria-hidden="true">
                        {celda.ocupadasPico}/{celda.mesasActivas}
                      </span>
                      <span className="panel-dia__barras" aria-hidden="true">
                        <span className="panel-dia__barra">
                          <span className="panel-dia__barra-label">
                            {COPY_CALENDARIO.almuerzo}
                          </span>
                          <span className="panel-dia__barra-pista">
                            <span
                              className="panel-dia__barra-valor"
                              style={{ width: `${celda.ocupacion.almuerzo}%` }}
                            />
                          </span>
                        </span>
                        <span className="panel-dia__barra">
                          <span className="panel-dia__barra-label">
                            {COPY_CALENDARIO.cena}
                          </span>
                          <span className="panel-dia__barra-pista">
                            <span
                              className="panel-dia__barra-valor is-cena"
                              style={{ width: `${celda.ocupacion.cena}%` }}
                            />
                          </span>
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="panel-semana">
              {semana.map((dia) => (
                <button
                  key={dia.fechaISO}
                  type="button"
                  className={`panel-semana__dia${dia.fechaISO === seleccionada ? " is-seleccionado" : ""}`}
                  disabled={dia.pasado}
                  aria-pressed={dia.fechaISO === seleccionada}
                  aria-label={`${formatearFecha(dia.fechaISO)}, ${dia.ocupacion.promedio} % de ocupación`}
                  onClick={() =>
                    !dia.pasado && setSeleccionada(dia.fechaISO)
                  }
                >
                  <span className="panel-semana__dia-nombre">
                    {capitalizar(diaSemana(dia.fechaISO))}
                  </span>
                  <span className="panel-semana__dia-numero">{dia.dia}</span>
                  <span className="panel-semana__dia-dato">
                    {dia.reservas} reservas
                  </span>
                  <span className="panel-semana__dia-dato">
                    {dia.ocupacion.promedio} %
                  </span>
                </button>
              ))}
            </div>
          )}

          <div className="panel-leyenda">
            {COPY_CALENDARIO.leyenda.map((item) => (
              <span className="panel-leyenda__item" key={item.id}>
                <span
                  className={`panel-leyenda__swatch ${item.id === "libre" ? "" : `is-${item.id}`}`}
                  aria-hidden="true"
                />
                {item.nombre}
              </span>
            ))}
          </div>
        </section>

        <aside className="panel-card panel-dia-panel" aria-label="Día seleccionado">
          <div className="panel-dia-panel__head">
            <p className="panel-dia-panel__label">
              {COPY_CALENDARIO.diaSeleccionado}
            </p>
            <p className="panel-dia-panel__titulo">
              {formatearFecha(seleccionada)}
            </p>
            <p className="panel-section-subtitle">
              {COPY_CALENDARIO.resumenDia(delDia.length, personasDelDia)}
            </p>
          </div>

          <div className="panel-dia-panel__franjas">
            {franjas.map((grupo) => (
              <div className="panel-dia-panel__turno" key={grupo.turno.id}>
                <p className="panel-form__legend">{grupo.turno.nombre}</p>
                {grupo.slots.map((slot) => {
                  const etiqueta = ETIQUETAS_FRANJA[slot.estado];
                  return (
                    <div className="panel-franja" key={slot.hora}>
                      <span className="panel-franja__hora">{slot.hora}</span>
                      <Badge tono={etiqueta.tono}>{etiqueta.etiqueta}</Badge>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>

          {sugerida && seleccionada >= hoy ? (
            <>
              <p className="panel-dia-panel__nota">
                {COPY_CALENDARIO.mesasLibres(sugerida.libres, sugerida.hora)}
              </p>
              <Button
                variante="primary"
                className="btn-block-brand"
                onClick={() => irANueva(sugerida.hora)}
              >
                {COPY_CALENDARIO.reservarEn(sugerida.hora)}
              </Button>
            </>
          ) : (
            <EmptyState
              icono="clock"
              titulo={
                seleccionada < hoy
                  ? "Ese día ya pasó"
                  : "Sin mesas libres ese día"
              }
              mensaje="Prueba con otro día o revisa las reservas existentes."
              className="panel-vacio"
            />
          )}

          <Link
            className="panel-dia-panel__ver"
            to="/panel/reservas"
            state={{ fecha: seleccionada }}
          >
            {COPY_CALENDARIO.verTodas}
          </Link>
        </aside>
      </div>
    </>
  );
};
