import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import {
  BarChart,
  EstadoReserva,
  KpiCard,
  Paginacion,
  PanelEncabezado,
} from "@/components/panel";
import { Button, Campo, Chip, EmptyState, ToastBrand } from "@/components/ui";
import { COPY_REPORTES, COPY_RESERVAS } from "@/content/panel";
import { hoyISO, sumarDias } from "@/lib/horario";
import { fechaConDia } from "@/lib/reservas";

import { cambiarEstadoReservaPanel, tokenPanel } from "./api";
import { useRecursoPanel } from "./useRecursoPanel";

const ESTADOS_REPROGRAMABLES = ["confirmada", "por-confirmar", "lista-espera"];

/** Menos columnas, la cifra de cada barra se lee; con muchas, solo la barra. */
const DIAS_CON_CIFRA = 7;

/**
 * Mensaje de error tal como lo manda el servidor: el primer error de campo
 * (`422` por campo, p. ej. el rango de más de 366 días) es más útil que el
 * `message` genérico, y no se reescribe con texto propio.
 */
const mensajeDelServidor = (fallo) => {
  const deCampo = fallo?.errors ? Object.values(fallo.errors).flat()[0] : null;
  return deCampo ?? fallo?.message ?? COPY_REPORTES.errorTexto;
};

const techoDeSerie = (dias) =>
  Math.max(1, ...dias.map((dia) => Number(dia.reservas) || 0));

/**
 * Reportes del día contra el API: los KPI y la ocupación salen de
 * `GET /panel/reportes`, la serie diaria de `GET /panel/reportes/rango` y la
 * lista de abajo de `GET /panel/reservas` (la misma que usa Reservas).
 *
 * Cero cálculo local de métricas: el servidor decide qué es una reserva
 * vigente, cómo se calcula la ocupación por turno y cuánto pesa el no-show.
 * La ocupación del prototipo, que incluso dependía de una simulación en el
 * cliente, quedó reemplazada por el `ocupacion` del contrato.
 */
export const Reportes = () => {
  const ubicacion = useLocation();
  const navegar = useNavigate();
  const [fecha, setFecha] = useState(hoyISO());
  const [pagina, setPagina] = useState(1);
  const [tramo, setTramo] = useState(COPY_REPORTES.rangos[0].id);
  const [confirmando, setConfirmando] = useState(null);
  const [aviso, setAviso] = useState(null);

  const alSinSesion = () =>
    navegar("/login", {
      state: { desde: `${ubicacion.pathname}${ubicacion.search}` },
    });

  const metricas = useRecursoPanel("panel/reportes", {
    query: { fecha },
    alSinSesion,
  });

  // La serie termina en el día elegido (hoy por defecto): el rango es
  // aritmética de fechas de la vista, el servidor valida el tope de 366 días.
  const desdeSerie = sumarDias(new Date(`${fecha}T00:00:00`), -(tramo - 1));
  const serie = useRecursoPanel("panel/reportes/rango", {
    query: { desde: desdeSerie, hasta: fecha },
    alSinSesion,
  });

  const lista = useRecursoPanel("panel/reservas", {
    query: { fecha, page: pagina },
    alSinSesion,
  });

  const datos = metricas.datos;
  const ocupacion = datos?.ocupacion ?? null;
  const dias = serie.datos?.dias ?? [];
  const techo = techoDeSerie(dias);
  const delDia = lista.datos?.data ?? [];
  const meta = lista.datos?.meta ?? null;

  const cambiarFecha = (valor) => {
    setFecha(valor);
    setPagina(1);
  };

  const confirmar = async (reserva) => {
    setConfirmando(reserva.folio);
    try {
      await cambiarEstadoReservaPanel(tokenPanel(), reserva.folio, "confirmada");
      setAviso({ titulo: "Reserva confirmada" });
      await lista.recargar();
    } catch (fallo) {
      setAviso({ titulo: fallo.message, tono: "danger" });
    } finally {
      setConfirmando(null);
    }
  };

  return (
    <>
      <PanelEncabezado
        titulo={COPY_REPORTES.titulo}
        subtitulo={`${fechaConDia(fecha)} · día completo`}
        acciones={
          <div className="panel-reportes__fecha">
            <Campo
              id="reportes-fecha"
              label={COPY_REPORTES.fecha}
              type="date"
              value={fecha}
              onChange={(evento) => cambiarFecha(evento.target.value)}
            />
          </div>
        }
      />

      {datos ? (
        <div className="panel-grid panel-grid--4 panel-reportes__kpis">
          <KpiCard
            etiqueta={COPY_REPORTES.kpis.reservas}
            valor={datos.reservas}
            detalle={COPY_REPORTES.delta(datos.delta)}
          />
          <KpiCard
            etiqueta={COPY_REPORTES.kpis.comensales}
            valor={datos.comensales}
            detalle={COPY_REPORTES.reservasDetalle(datos.comensales)}
          />
          <KpiCard
            etiqueta={COPY_REPORTES.kpis.ocupacion}
            valor={`${ocupacion.almuerzo} % · ${ocupacion.cena} %`}
            detalle={COPY_REPORTES.ocupacionDetalle}
          />
          <KpiCard
            etiqueta={COPY_REPORTES.kpis.noShow}
            valor={`${datos.no_show} de ${datos.reservas}`}
            detalle={COPY_REPORTES.noShowDetalle(datos.porcentaje_no_show)}
            tono={datos.no_show > 0 ? "alerta" : "neutral"}
          />
        </div>
      ) : metricas.error ? (
        <section className="panel-card" aria-label={COPY_REPORTES.titulo}>
          <div className="panel-vacio">
            <EmptyState
              icono="alert"
              titulo={COPY_REPORTES.errorTitulo}
              mensaje={mensajeDelServidor(metricas.error)}
              accion={
                <Button
                  variante="primary"
                  type="button"
                  onClick={() => metricas.recargar()}
                >
                  {COPY_REPORTES.reintentar}
                </Button>
              }
            />
          </div>
        </section>
      ) : (
        <div
          className="panel-grid panel-grid--4 panel-reportes__kpis"
          role="status"
        >
          <span className="panel-sr-only">Cargando reportes…</span>
          {Array.from({ length: 4 }).map((_, indice) => (
            <span key={indice} className="panel-skeleton panel-kpi" />
          ))}
        </div>
      )}

      {datos ? (
        <section
          className="panel-card panel-reportes__chart"
          aria-label={COPY_REPORTES.kpis.ocupacion}
        >
          <div className="panel-card__head">
            <h2 className="panel-section-title">{COPY_REPORTES.kpis.ocupacion}</h2>
            <p className="panel-section-subtitle">
              {COPY_REPORTES.mesasActivas(datos.mesas_activas)}
            </p>
          </div>
          <BarChart
            datos={[
              {
                id: "almuerzo",
                etiqueta: "Almuerzo",
                valor: ocupacion.almuerzo,
              },
              { id: "cena", etiqueta: "Cena", valor: ocupacion.cena },
            ]}
            vacio={datos.reservas === 0}
          />
        </section>
      ) : null}

      <section
        className="panel-card panel-reportes__chart"
        aria-label={COPY_REPORTES.serieTitulo}
      >
        <div className="panel-card__head">
          <h2 className="panel-section-title">{COPY_REPORTES.serieTitulo}</h2>
          <div className="panel-chips" role="group" aria-label={COPY_REPORTES.rango}>
            {COPY_REPORTES.rangos.map((opcion) => (
              <Chip
                key={opcion.id}
                activo={tramo === opcion.id}
                onClick={() => setTramo(opcion.id)}
              >
                {opcion.nombre}
              </Chip>
            ))}
          </div>
        </div>

        {serie.datos ? (
          dias.length === 0 ? (
            <div className="panel-chart__vacio" role="status">
              <p className="panel-bajada">{COPY_REPORTES.vacioTitulo}</p>
            </div>
          ) : (
            <div className="panel-chart">
              {/* Barras de reservas por día sobre las clases del chart: con
                  muchos días la etiqueta se omite y el dato queda en el nombre
                  accesible de cada barra (COPY_REPORTES.serieReservas). */}
              <div
                className="panel-chart__barras"
                style={{ gap: 4, justifyContent: "space-between", paddingTop: 8 }}
              >
                {dias.map((dia) => (
                  <div
                    key={dia.fecha}
                    className="panel-chart__columna"
                    style={{
                      flex: "1 1 0",
                      width: "auto",
                      minWidth: 4,
                      height: 140,
                    }}
                  >
                    {dias.length <= DIAS_CON_CIFRA ? (
                      <span className="panel-chart__valor">{dia.reservas}</span>
                    ) : null}
                    <span
                      className="panel-chart__barra"
                      style={{
                        height: `${Math.max(4, Math.round((dia.reservas / techo) * 100))}%`,
                      }}
                      role="img"
                      aria-label={COPY_REPORTES.serieReservas(
                        dia.fecha,
                        dia.reservas,
                      )}
                    />
                    {dias.length <= DIAS_CON_CIFRA ? (
                      <span className="panel-chart__etiqueta">
                        {dia.fecha.slice(8, 10)}/{dia.fecha.slice(5, 7)}
                      </span>
                    ) : null}
                  </div>
                ))}
              </div>
            </div>
          )
        ) : serie.error ? (
          <div className="panel-vacio">
            <EmptyState
              icono="alert"
              titulo={COPY_REPORTES.errorTitulo}
              mensaje={mensajeDelServidor(serie.error)}
              accion={
                <Button
                  variante="primary"
                  type="button"
                  onClick={() => serie.recargar()}
                >
                  {COPY_REPORTES.reintentar}
                </Button>
              }
            />
          </div>
        ) : (
          <div className="panel-chart" role="status">
            <span className="panel-sr-only">Cargando la serie diaria…</span>
            <span className="panel-skeleton" style={{ height: 140 }} />
          </div>
        )}
      </section>

      <section
        className="panel-card panel-reportes__lista"
        aria-label={COPY_REPORTES.reservasDelDia}
      >
        <div className="panel-card__head">
          <h2 className="panel-section-title">
            {COPY_REPORTES.reservasDelDia}{" "}
            {meta ? (
              <span className="panel-section-subtitle">
                {delDia.length} de {meta.total}
              </span>
            ) : null}
          </h2>
          <Link
            className="panel-reportes__ver"
            to="/panel/reservas"
            state={{ fecha }}
          >
            {COPY_REPORTES.verTodas}
          </Link>
        </div>

        {lista.datos ? (
          delDia.length === 0 ? (
            <div className="panel-vacio">
              <EmptyState
                icono="calendar"
                titulo={COPY_REPORTES.vacioTitulo}
                mensaje={COPY_REPORTES.vacioTexto}
              />
            </div>
          ) : (
            <>
              <ul className="panel-reportes__filas">
                {delDia.map((reserva) => (
                  <li className="panel-reportes__fila" key={reserva.folio}>
                    <div className="panel-reportes__hora">
                      <span>{reserva.hora}</span>
                      <span className="panel-section-subtitle">
                        {reserva.fecha.slice(8, 10)}/{reserva.fecha.slice(5, 7)}
                      </span>
                    </div>
                    <div className="panel-reportes__cliente">
                      <span className="panel-carta__nombre">{reserva.nombre}</span>
                      <span className="panel-section-subtitle">
                        {reserva.telefono || "Sin teléfono"}
                      </span>
                    </div>
                    <span className="panel-reportes__dato">
                      {COPY_RESERVAS.personas(reserva.personas)}
                    </span>
                    <span className="panel-reportes__dato">
                      {reserva.mesa
                        ? `Mesa ${reserva.mesa.numero} · ${reserva.mesa.zona}`
                        : COPY_RESERVAS.sinMesa}
                    </span>
                    <EstadoReserva reserva={reserva} />
                    <div className="panel-reportes__acciones">
                      <Button
                        as={Link}
                        to={`/panel/reservas/${reserva.folio}`}
                        variante="ghost"
                        tamano="sm"
                      >
                        {COPY_REPORTES.detalle}
                      </Button>
                      {reserva.estado === "por-confirmar" ? (
                        <Button
                          variante="secondary"
                          tamano="sm"
                          type="button"
                          disabled={confirmando === reserva.folio}
                          onClick={() => confirmar(reserva)}
                        >
                          {COPY_REPORTES.confirmar}
                        </Button>
                      ) : ESTADOS_REPROGRAMABLES.includes(reserva.estado) ? (
                        <Button
                          variante="secondary"
                          tamano="sm"
                          type="button"
                          onClick={() =>
                            navegar(`/panel/reservas/${reserva.folio}/editar`)
                          }
                        >
                          {COPY_REPORTES.reprogramar}
                        </Button>
                      ) : null}
                    </div>
                  </li>
                ))}
              </ul>
              {meta && meta.total_paginas > 1 ? (
                <Paginacion
                  pagina={meta.pagina}
                  totalPaginas={meta.total_paginas}
                  onCambio={setPagina}
                  etiqueta={COPY_RESERVAS.pagina}
                  anterior={COPY_RESERVAS.anterior}
                  siguiente={COPY_RESERVAS.siguiente}
                />
              ) : null}
            </>
          )
        ) : lista.error ? (
          <div className="panel-vacio">
            <EmptyState
              icono="alert"
              titulo={COPY_RESERVAS.errorTitulo}
              mensaje={COPY_RESERVAS.errorTexto}
              accion={
                <Button
                  variante="primary"
                  type="button"
                  onClick={() => lista.recargar()}
                >
                  {COPY_RESERVAS.reintentar}
                </Button>
              }
            />
          </div>
        ) : (
          <div className="panel-vacio" role="status">
            <span className="panel-sr-only">{COPY_RESERVAS.cargando}</span>
            {Array.from({ length: 4 }).map((_, indice) => (
              <span key={indice} className="panel-skeleton" />
            ))}
          </div>
        )}
      </section>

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
