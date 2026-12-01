import { useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import { PanelEncabezado } from "@/components/panel";
import { Badge, Button, Chip, EmptyState, Icon } from "@/components/ui";
import { COPY_CALENDARIO } from "@/content/panel";
import { hoyISO, sumarDias } from "@/lib/horario";
import { moverMes, tituloMes } from "@/lib/panel";
import { diaSemana, fechaLarga, mesConAnio } from "@/lib/reservas";

import { useRecursoPanel } from "./useRecursoPanel";

const DIAS = ["L", "M", "X", "J", "V", "S", "D"];

/** Personas por reserva que acepta el endpoint público de disponibilidad. */
const PERSONAS = [1, 2, 3, 4, 5, 6];

/** Tono del badge por estado de franja: el estado lo decide el servidor. */
const TONO_FRANJA = {
  disponible: "success",
  "alta-demanda": "accent",
  ocupado: "neutral",
};

const capitalizar = (texto) =>
  texto ? texto.charAt(0).toUpperCase() + texto.slice(1) : "";

const formatearFecha = (fechaISO) => fechaLarga(fechaISO);

const aFecha = (fechaISO) => new Date(`${fechaISO}T00:00:00`);

/**
 * Calendario de ocupación del panel contra el API.
 *
 * El servidor es dueño de las reglas: `GET panel/calendario?anio&mes` trae las
 * 42 celdas del mes y `GET panel/calendario/semana?fecha` las 7 de la semana
 * (lunes primero). Cada celda ya incluye reservas, personas, ocupación por
 * turno, `pasado`, `es_hoy`, `ocupadas_pico` y `mesas_activas`: la vista solo
 * los pinta y repregunta al API al navegar entre meses o semanas.
 *
 * El panel del día consume además el endpoint público
 * `GET /disponibilidad?fecha&personas`, que devuelve el estado de cada franja
 * (`disponible`, `alta-demanda`, `ocupado`) y las mesas libres por hora.
 */
export const Calendario = () => {
  const navegar = useNavigate();
  const ubicacion = useLocation();
  const hoy = hoyISO();
  const anclaHoy = aFecha(hoy);

  const [vista, setVista] = useState("mes");
  // `mes` es 0-based, como `moverMes`/`tituloMes`; al API va 1-based.
  const [mesVisible, setMesVisible] = useState({
    anio: anclaHoy.getFullYear(),
    mes: anclaHoy.getMonth(),
  });
  const [seleccionada, setSeleccionada] = useState(hoy);
  const [personas, setPersonas] = useState(2);

  const esMes = vista === "mes";

  const { cargando, datos, error, recargar } = useRecursoPanel(
    esMes ? "panel/calendario" : "panel/calendario/semana",
    {
      query: esMes
        ? { anio: mesVisible.anio, mes: mesVisible.mes + 1 }
        : { fecha: seleccionada },
      alSinSesion: () =>
        navegar("/login", {
          state: { desde: `${ubicacion.pathname}${ubicacion.search}` },
        }),
    },
  );

  const celdas = useMemo(() => datos?.celdas ?? [], [datos]);

  const celdaDelDia = useMemo(
    () => celdas.find((celda) => celda.fecha === seleccionada) ?? null,
    [celdas, seleccionada],
  );

  // Media de la ocupación que el servidor manda por día (solo presentación).
  const promedio = useMemo(() => {
    const base = esMes ? celdas.filter((celda) => celda.del_mes) : celdas;
    if (base.length === 0) return 0;
    return Math.round(
      base.reduce((suma, celda) => suma + (celda.ocupacion?.promedio ?? 0), 0) /
        base.length,
    );
  }, [celdas, esMes]);

  // Franjas del día: estado por slot calculado por el servidor (endpoint
  // público /disponibilidad, sin reglas de negocio en el cliente).
  const {
    cargando: franjasCargando,
    datos: disponibilidad,
    error: franjasError,
    recargar: recargarFranjas,
  } = useRecursoPanel("disponibilidad", {
    query: { fecha: seleccionada, personas },
  });

  const grupos = useMemo(() => {
    const porTurno = new Map();
    for (const slot of disponibilidad?.slots ?? []) {
      const clave = slot.turno ?? "";
      if (!porTurno.has(clave)) porTurno.set(clave, []);
      porTurno.get(clave).push(slot);
    }
    return [...porTurno.entries()].map(([turno, slots]) => ({ turno, slots }));
  }, [disponibilidad]);

  const sugerida =
    (disponibilidad?.slots ?? []).find(
      (slot) => slot.estado === "disponible",
    ) ?? null;
  const diaPasado = celdaDelDia?.pasado === true;
  const puedeReservar = Boolean(sugerida) && Boolean(celdaDelDia) && !diaPasado;

  const cambiarPeriodo = (direccion) => {
    if (esMes) {
      const objetivo = moverMes(mesVisible, direccion);
      setMesVisible(objetivo);
      setSeleccionada(
        `${objetivo.anio}-${String(objetivo.mes + 1).padStart(2, "0")}-01`,
      );
      return;
    }
    setSeleccionada(sumarDias(aFecha(seleccionada), 7 * direccion));
  };

  const volverAHoy = () => {
    setMesVisible({ anio: anclaHoy.getFullYear(), mes: anclaHoy.getMonth() });
    setSeleccionada(hoy);
  };

  const seleccionar = (celda) => {
    if (celda.pasado) return;
    setSeleccionada(celda.fecha);
  };

  const irANueva = (hora) =>
    navegar("/panel/reservas/nueva", {
      state: { fecha: seleccionada, hora },
    });

  const etiquetaAnterior = esMes
    ? COPY_CALENDARIO.navAnterior
    : "Semana anterior";
  const etiquetaSiguiente = esMes
    ? COPY_CALENDARIO.navSiguiente
    : "Semana siguiente";

  return (
    <>
      <PanelEncabezado
        titulo={COPY_CALENDARIO.titulo}
        subtitulo={`${mesConAnio(esMes ? `${mesVisible.anio}-${String(mesVisible.mes + 1).padStart(2, "0")}-01` : seleccionada)} · ${COPY_CALENDARIO.ocupacionMedia(promedio)}`}
        migas={null}
        acciones={
          <>
            <div className="panel-segmentado" role="group" aria-label="Vista del calendario">
              <button
                type="button"
                className={`panel-segmentado__opcion${esMes ? " is-active" : ""}`}
                aria-pressed={esMes}
                onClick={() => setVista("mes")}
              >
                {COPY_CALENDARIO.mes}
              </button>
              <button
                type="button"
                className={`panel-segmentado__opcion${esMes ? "" : " is-active"}`}
                aria-pressed={!esMes}
                onClick={() => setVista("semana")}
              >
                {COPY_CALENDARIO.semana}
              </button>
            </div>
            <Button variante="secondary" type="button" onClick={volverAHoy}>
              {COPY_CALENDARIO.hoy}
            </Button>
            <Button as={Link} to="/panel/reservas/nueva" variante="primary">
              {COPY_CALENDARIO.nueva}
            </Button>
          </>
        }
      />

      {error ? (
        <div className="panel-vacio">
          <EmptyState
            icono="alert"
            titulo={COPY_CALENDARIO.errorTitulo}
            mensaje={COPY_CALENDARIO.errorTexto}
            accion={
              <Button variante="primary" type="button" onClick={() => recargar()}>
                {COPY_CALENDARIO.reintentar}
              </Button>
            }
          />
        </div>
      ) : (
        <div className="panel-split">
          <section
            className="panel-card panel-calendario"
            aria-label="Calendario de ocupación"
          >
            <div className="panel-calendario__head">
              <div className="panel-calendario__mes">
                <button
                  type="button"
                  className="panel-icono-boton"
                  aria-label={etiquetaAnterior}
                  onClick={() => cambiarPeriodo(-1)}
                >
                  <Icon name="chevron-left" size={20} />
                </button>
                <p className="panel-calendario__titulo">
                  {tituloMes(
                    esMes ? mesVisible.anio : Number(seleccionada.slice(0, 4)),
                    esMes ? mesVisible.mes : Number(seleccionada.slice(5, 7)) - 1,
                  )}
                </p>
                <button
                  type="button"
                  className="panel-icono-boton"
                  aria-label={etiquetaSiguiente}
                  onClick={() => cambiarPeriodo(1)}
                >
                  <Icon name="chevron-right" size={20} />
                </button>
              </div>
              <p className="panel-section-subtitle">
                {COPY_CALENDARIO.ocupacionMedia(promedio)}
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
            ) : esMes ? (
              <>
                <div className="panel-calendario__dias" aria-hidden="true">
                  {DIAS.map((dia) => (
                    <span key={dia}>{dia}</span>
                  ))}
                </div>
                <div className="panel-calendario__grilla">
                  {celdas.map((celda) => {
                    const activa = celda.fecha === seleccionada;
                    return (
                      <button
                        key={celda.fecha}
                        type="button"
                        className={[
                          "panel-dia",
                          celda.del_mes ? "" : "is-otro-mes",
                          celda.pasado ? "is-pasado" : "",
                          activa ? "is-seleccionado" : "",
                        ]
                          .filter(Boolean)
                          .join(" ")}
                        disabled={celda.pasado || !celda.del_mes}
                        aria-pressed={activa}
                        aria-label={`${formatearFecha(celda.fecha)}${celda.es_hoy ? ", hoy" : ""}, ${celda.ocupacion?.promedio ?? 0} % de ocupación`}
                        onClick={() => seleccionar(celda)}
                      >
                        <span className="panel-dia__numero">
                          {celda.dia}
                          {celda.es_hoy ? (
                            <span className="panel-dia__hoy">hoy</span>
                          ) : null}
                        </span>
                        <span className="panel-dia__conteo" aria-hidden="true">
                          {celda.ocupadas_pico}/{celda.mesas_activas}
                        </span>
                        <span className="panel-dia__barras" aria-hidden="true">
                          <span className="panel-dia__barra">
                            <span className="panel-dia__barra-label">
                              {COPY_CALENDARIO.almuerzo}
                            </span>
                            <span className="panel-dia__barra-pista">
                              <span
                                className="panel-dia__barra-valor"
                                style={{
                                  width: `${celda.ocupacion?.almuerzo ?? 0}%`,
                                }}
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
                                style={{ width: `${celda.ocupacion?.cena ?? 0}%` }}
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
                {celdas.map((celda) => (
                  <button
                    key={celda.fecha}
                    type="button"
                    className={`panel-semana__dia${celda.fecha === seleccionada ? " is-seleccionado" : ""}`}
                    disabled={celda.pasado}
                    aria-pressed={celda.fecha === seleccionada}
                    aria-label={`${formatearFecha(celda.fecha)}, ${celda.ocupacion?.promedio ?? 0} % de ocupación`}
                    onClick={() => seleccionar(celda)}
                  >
                    <span className="panel-semana__dia-nombre">
                      {capitalizar(diaSemana(celda.fecha))}
                    </span>
                    <span className="panel-semana__dia-numero">{celda.dia}</span>
                    <span className="panel-semana__dia-dato">
                      {celda.reservas} reservas
                    </span>
                    <span className="panel-semana__dia-dato">
                      {celda.ocupacion?.promedio ?? 0} %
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
              <p className="panel-dia-panel__titulo">{formatearFecha(seleccionada)}</p>
              <p className="panel-section-subtitle">
                {COPY_CALENDARIO.resumenDia(
                  celdaDelDia?.reservas ?? 0,
                  celdaDelDia?.personas ?? 0,
                )}
              </p>
            </div>

            <div className="panel-dia-panel__turno">
              <p className="panel-form__legend" id="calendario-personas">
                {COPY_CALENDARIO.personas}
              </p>
              <div
                className="panel-chips"
                role="group"
                aria-labelledby="calendario-personas"
              >
                {PERSONAS.map((cantidad) => (
                  <Chip
                    key={cantidad}
                    activo={personas === cantidad}
                    onClick={() => setPersonas(cantidad)}
                  >
                    {cantidad}
                  </Chip>
                ))}
              </div>
            </div>

            <div
              className="panel-dia-panel__franjas"
              role="group"
              aria-label={COPY_CALENDARIO.franjasDia}
            >
              {grupos.map((grupo) => (
                <div className="panel-dia-panel__turno" key={grupo.turno}>
                  <p className="panel-form__legend">
                    {capitalizar(grupo.turno)}
                  </p>
                  {grupo.slots.map((slot) => (
                    <div className="panel-franja" key={`${grupo.turno}-${slot.hora}`}>
                      <span className="panel-franja__hora">{slot.hora}</span>
                      <Badge tono={TONO_FRANJA[slot.estado] ?? "neutral"}>
                        {COPY_CALENDARIO.estadoFranja[slot.estado] ?? slot.estado}
                      </Badge>
                    </div>
                  ))}
                </div>
              ))}

              {grupos.length === 0 && !franjasCargando ? (
                <p className="panel-section-subtitle">
                  {franjasError
                    ? COPY_CALENDARIO.errorTexto
                    : COPY_CALENDARIO.sinFranjas}
                </p>
              ) : null}

              {grupos.length === 0 && franjasError ? (
                <Button
                  variante="secondary"
                  type="button"
                  onClick={recargarFranjas}
                >
                  {COPY_CALENDARIO.reintentar}
                </Button>
              ) : null}
            </div>

            {puedeReservar ? (
              <>
                <p className="panel-dia-panel__nota">
                  {COPY_CALENDARIO.mesasLibres(sugerida.mesas_libres, sugerida.hora)}
                </p>
                <Button
                  variante="primary"
                  className="btn-block-brand"
                  onClick={() => irANueva(sugerida.hora)}
                >
                  {COPY_CALENDARIO.reservarEn(sugerida.hora)}
                </Button>
              </>
            ) : franjasCargando ? null : (
              <EmptyState
                icono="clock"
                titulo={diaPasado ? "Ese día ya pasó" : "Sin mesas libres ese día"}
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
      )}
    </>
  );
};
