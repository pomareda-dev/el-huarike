import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import { EstadoReserva, Paginacion, PanelEncabezado } from "@/components/panel";
import { Button, Campo, Chip, EmptyState, Icon, ToastBrand } from "@/components/ui";
import { COPY_RESERVAS } from "@/content/panel";
import { hoyISO } from "@/lib/horario";
import {
  ESTADOS_FILTRO,
  POR_PAGINA_RESERVAS,
  TURNOS_FILTRO,
  filtrarReservas,
  paginar,
  resumenReservas,
} from "@/lib/panel";
import { fechaLargaConAnio } from "@/lib/reservas";
import { useReservas } from "@/store/reservasContexto";

const textoMesa = (reserva) =>
  reserva.mesaNumero
    ? `Mesa ${reserva.mesaNumero}${reserva.zona ? ` · ${reserva.zona}` : ""}`
    : COPY_RESERVAS.sinMesa;

/**
 * Lista de reservas del día.
 *
 * Un solo DOM semántico: la tabla se convierte en tarjetas por CSS en mobile
 * (cada celda muestra su `data-label`). Los filtros son de la vista; los datos
 * y la paginación salen de `lib/panel`, así que la regla queda testeada aparte.
 */
export const Reservas = () => {
  const { reservas } = useReservas();
  const ubicacion = useLocation();
  const navegar = useNavigate();
  const hoy = hoyISO();
  const fecha = ubicacion.state?.fecha ?? hoy;

  const [texto, setTexto] = useState("");
  const [turno, setTurno] = useState("todos");
  const [estado, setEstado] = useState("todas");
  const claveFiltros = `${texto}|${turno}|${estado}|${fecha}`;
  const [paginacion, setPaginacion] = useState({
    clave: claveFiltros,
    pagina: 1,
  });
  const pagina = paginacion.clave === claveFiltros ? paginacion.pagina : 1;
  const [aviso, setAviso] = useState(ubicacion.state?.aviso ?? null);

  const filtradas = useMemo(
    () => filtrarReservas(reservas, { fecha, turno, estado, texto }),
    [reservas, fecha, turno, estado, texto],
  );
  const resumen = resumenReservas(filtradas);
  const paginado = paginar(filtradas, {
    pagina,
    porPagina: POR_PAGINA_RESERVAS,
  });

  const reservasDelTurno = useMemo(
    () => filtrarReservas(reservas, { fecha, turno }),
    [reservas, fecha, turno],
  );

  // El aviso viene del alta o de la edición; se limpia del historial para que
  // una recarga no lo repita.
  useEffect(() => {
    if (ubicacion.state?.aviso) {
      navegar(ubicacion.pathname, { replace: true, state: { fecha } });
    }
  }, [ubicacion.state?.aviso, ubicacion.pathname, fecha, navegar]);

  const hayFiltros = texto !== "" || turno !== "todos" || estado !== "todas";
  const limpiar = () => {
    setTexto("");
    setTurno("todos");
    setEstado("todas");
  };

  const nombreTurno =
    turno === "todos"
      ? "todos los turnos"
      : `turno ${TURNOS_FILTRO.find((opcion) => opcion.id === turno)?.nombre.toLowerCase()}`;

  return (
    <>
      <PanelEncabezado
        titulo={COPY_RESERVAS.titulo}
        badge={`${filtradas.length} ${filtradas.length === 1 ? "reserva" : "reservas"}`}
        subtitulo={`${fechaLargaConAnio(fecha)} · ${nombreTurno}`}
        acciones={
          <Button as={Link} to="/panel/reservas/nueva" variante="primary">
            {COPY_RESERVAS.nueva}
          </Button>
        }
      />

      <section className="panel-card" aria-label="Filtros de reservas">
        <div className="panel-filtros">
          <div className="panel-filtros__campo">
            <Campo
              id="reservas-buscar"
              label={COPY_RESERVAS.buscar}
              ayuda={COPY_RESERVAS.buscarAyuda}
              type="search"
              value={texto}
              onChange={(evento) => setTexto(evento.target.value)}
              placeholder="Lucía Ramírez"
            />
          </div>
          <div className="panel-filtros__campo">
            <Campo
              id="reservas-turno"
              label={COPY_RESERVAS.turno}
              select
              value={turno}
              onChange={(evento) => setTurno(evento.target.value)}
              ayuda={`${TURNOS_FILTRO.find((opcion) => opcion.id === turno)?.nombre} · ${reservasDelTurno.length} ${reservasDelTurno.length === 1 ? "reserva" : "reservas"}`}
            >
              {TURNOS_FILTRO.map((opcion) => (
                <option key={opcion.id} value={opcion.id}>
                  {opcion.nombre}
                </option>
              ))}
            </Campo>
          </div>
          <div className="panel-filtros__fila">
            <span className="panel-filtros__label">{COPY_RESERVAS.estado}</span>
            <div className="panel-chips">
              {ESTADOS_FILTRO.map((opcion) => (
                <Chip
                  key={opcion.id}
                  activo={estado === opcion.id}
                  onClick={() => setEstado(opcion.id)}
                >
                  {opcion.etiqueta}
                </Chip>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="panel-card panel-reservas" aria-label="Reservas del día">
        {paginado.total === 0 ? (
          <div className="panel-vacio">
            <EmptyState
              icono="calendar"
              titulo={COPY_RESERVAS.vacioTitulo}
              mensaje={`${COPY_RESERVAS.vacioTexto} (${nombreTurno}, estado ${ESTADOS_FILTRO.find((opcion) => opcion.id === estado)?.etiqueta.toLowerCase()}).`}
              accion={
                <div className="panel-vacio__acciones">
                  <Button variante="secondary" type="button" onClick={limpiar}>
                    {COPY_RESERVAS.limpiar}
                  </Button>
                  <Button as={Link} to="/panel/reservas/nueva" variante="primary">
                    {COPY_RESERVAS.nueva}
                  </Button>
                </div>
              }
            />
          </div>
        ) : (
          <>
            <div className="panel-tabla-envoltura">
              <table className="panel-tabla panel-tabla--reservas">
                <caption className="panel-sr-only">
                  Reservas del {fechaLargaConAnio(fecha)}
                </caption>
                <thead>
                  <tr>
                    {COPY_RESERVAS.columnas.map((columna) => (
                      <th key={columna} scope="col">
                        {columna}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {paginado.items.map((reserva) => (
                    <tr key={reserva.folio}>
                      <td data-label="Hora">
                        <span className="panel-tabla__hora">{reserva.hora}</span>
                      </td>
                      <td data-label="Cliente">{reserva.nombre}</td>
                      <td data-label="Personas">
                        <span className="panel-tabla__personas">
                          <Icon name="users" size={18} />
                          {reserva.personas}
                        </span>
                      </td>
                      <td data-label="Mesa">{textoMesa(reserva)}</td>
                      <td data-label="Estado">
                        <EstadoReserva reserva={reserva} />
                      </td>
                      <td data-label="Acciones">
                        <div className="panel-tabla__acciones">
                          <Button
                            as={Link}
                            to={`/panel/reservas/${reserva.folio}`}
                            variante="ghost"
                            tamano="sm"
                          >
                            {COPY_RESERVAS.ver}
                          </Button>
                          <Button
                            as={Link}
                            to={`/panel/reservas/${reserva.folio}/editar`}
                            variante="ghost"
                            tamano="sm"
                          >
                            {COPY_RESERVAS.editar}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Paginacion
              resumen={COPY_RESERVAS.resumen(resumen.reservas, resumen.personas)}
              pagina={paginado.pagina}
              totalPaginas={paginado.totalPaginas}
              onCambio={(nueva) =>
                setPaginacion({ clave: claveFiltros, pagina: nueva })
              }
              etiqueta={COPY_RESERVAS.pagina}
              anterior={COPY_RESERVAS.anterior}
              siguiente={COPY_RESERVAS.siguiente}
            />
          </>
        )}
      </section>

      <ToastBrand
        mostrar={Boolean(aviso)}
        titulo={aviso}
        autoCierre={3000}
        onClose={() => setAviso(null)}
      />

      {hayFiltros ? (
        <p className="panel-form__nota panel-reservas__nota">
          Mostrando filas filtradas de {fechaLargaConAnio(fecha)}.
        </p>
      ) : null}
    </>
  );
};
