import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  BarChart,
  EstadoReserva,
  KpiCard,
  PanelEncabezado,
} from "@/components/panel";
import { Button, Campo, EmptyState, ToastBrand } from "@/components/ui";
import { COPY_REPORTES } from "@/content/panel";
import { hoyISO } from "@/lib/horario";
import {
  csvDeReservas,
  descargarCsv,
  estadoDeReserva,
  metricasDelDia,
  ocupacionTurno,
  reservasDelDia,
} from "@/lib/panel";
import { fechaConDia } from "@/lib/reservas";
import { useCuenta } from "@/store/cuentaContexto";
import { useMesas } from "@/store/mesasContexto";
import { useReservas } from "@/store/reservasContexto";

const ESTADOS_REPROGRAMABLES = ["confirmada", "por-confirmar", "lista-espera"];

/**
 * Reportes del día: cuatro KPI, ocupación por turno y las reservas del día.
 *
 * La ocupación sale de las reservas reales más la simulación determinista del
 * cliente, así el número coincide con lo que ve recepción en el calendario.
 */
export const Reportes = () => {
  const { reservas, actualizarReserva } = useReservas();
  const { mesas } = useMesas();
  const { sesion } = useCuenta();
  const navegar = useNavigate();
  const [fecha, setFecha] = useState(hoyISO());
  const [aviso, setAviso] = useState(null);

  const metricas = metricasDelDia({
    fechaISO: fecha,
    reservas,
    mesas,
    ahora: new Date(),
  });
  const delDia = reservasDelDia(reservas, fecha).filter(
    (reserva) => reserva.estado !== "lista-espera",
  );
  const capacidadCena = ocupacionTurno({
    fechaISO: fecha,
    turnoId: "cena",
    reservas,
    mesas,
  }).capacidad;

  const exportar = () => {
    descargarCsv(`reservas-${fecha}.csv`, csvDeReservas(delDia));
  };

  const confirmar = (reserva) => {
    actualizarReserva(
      reserva.folio,
      { estado: "confirmada" },
      {
        autor: sesion?.nombre,
        tipo: "estado",
        texto: "Reserva confirmada",
      },
    );
    setAviso("Reserva confirmada");
  };

  return (
    <>
      <PanelEncabezado
        titulo={COPY_REPORTES.titulo}
        subtitulo={`${fechaConDia(fecha)} · día completo`}
        acciones={
          <>
            <div className="panel-reportes__fecha">
              <Campo
                id="reportes-fecha"
                label={COPY_REPORTES.fecha}
                type="date"
                value={fecha}
                onChange={(evento) => setFecha(evento.target.value)}
              />
            </div>
            <Button variante="secondary" type="button" onClick={exportar}>
              {COPY_REPORTES.exportar}
            </Button>
          </>
        }
      />

      <div className="panel-grid panel-grid--4 panel-reportes__kpis">
        <KpiCard
          etiqueta={COPY_REPORTES.kpis.reservas}
          valor={metricas.reservas}
          detalle={COPY_REPORTES.delta(metricas.delta)}
        />
        <KpiCard
          etiqueta={COPY_REPORTES.kpis.comensales}
          valor={metricas.comensales}
          detalle={COPY_REPORTES.reservasDetalle(metricas.comensales)}
        />
        <KpiCard
          etiqueta={COPY_REPORTES.kpis.ocupacion}
          valor={`${metricas.ocupacion.almuerzo} % · ${metricas.ocupacion.cena} %`}
          detalle={COPY_REPORTES.ocupacionDetalle}
        />
        <KpiCard
          etiqueta={COPY_REPORTES.kpis.noShow}
          valor={`${metricas.noShow} de ${metricas.reservas}`}
          detalle={COPY_REPORTES.noShowDetalle(metricas.porcentajeNoShow)}
          tono={metricas.noShow > 0 ? "alerta" : "neutral"}
        />
      </div>

      <section className="panel-card panel-reportes__chart" aria-label="Ocupación por turno">
        <div className="panel-card__head">
          <h2 className="panel-section-title">Ocupación por turno</h2>
          <p className="panel-section-subtitle">
            {COPY_REPORTES.capacidad(capacidadCena)}
          </p>
        </div>
        <BarChart
          datos={[
            { id: "almuerzo", etiqueta: "Almuerzo", valor: metricas.ocupacion.almuerzo },
            { id: "cena", etiqueta: "Cena", valor: metricas.ocupacion.cena },
          ]}
          vacio={delDia.length === 0}
        />
      </section>

      <section className="panel-card panel-reportes__lista" aria-label="Reservas del día">
        <div className="panel-card__head">
          <h2 className="panel-section-title">
            {COPY_REPORTES.reservasDelDia}{" "}
            <span className="panel-section-subtitle">
              {delDia.length} de {delDia.length}
            </span>
          </h2>
          <Link
            className="panel-reportes__ver"
            to="/panel/reservas"
            state={{ fecha }}
          >
            {COPY_REPORTES.verTodas}
          </Link>
        </div>

        {delDia.length === 0 ? (
          <div className="panel-vacio">
            <EmptyState
              icono="calendar"
              titulo={COPY_REPORTES.vacioTitulo}
              mensaje={COPY_REPORTES.vacioTexto}
            />
          </div>
        ) : (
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
                  {reserva.personas} personas
                </span>
                <span className="panel-reportes__dato">
                  {reserva.mesaNumero
                    ? `Mesa ${reserva.mesaNumero} · ${reserva.zona}`
                    : "Sin mesa"}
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
                  ) : (
                    <span className="panel-section-subtitle">
                      {estadoDeReserva(reserva).etiqueta}
                    </span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <ToastBrand
        mostrar={Boolean(aviso)}
        titulo={aviso}
        autoCierre={3000}
        onClose={() => setAviso(null)}
      />
    </>
  );
};
