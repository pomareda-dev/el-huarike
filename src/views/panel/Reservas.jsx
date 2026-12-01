import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import { EstadoReserva, Paginacion, PanelEncabezado } from "@/components/panel";
import { Button, Campo, Chip, EmptyState, Icon, ToastBrand } from "@/components/ui";
import { COPY_RESERVAS } from "@/content/panel";
import { hoyISO } from "@/lib/horario";
import { ESTADOS_FILTRO, TURNOS_FILTRO } from "@/lib/panel";
import { fechaLargaConAnio } from "@/lib/reservas";

import { descargarCsvReservasPanel, listarCambiosPanel, tokenPanel } from "./api";
import { useRecursoPanel } from "./useRecursoPanel";

/** Cada cuánto se pregunta al servidor si hubo cambios (bien bajo 120 req/min). */
const INTERVALO_CAMBIOS_MS = 30000;

const textoMesa = (reserva) =>
  reserva.mesa
    ? `Mesa ${reserva.mesa.numero}${reserva.mesa.zona ? ` · ${reserva.mesa.zona}` : ""}`
    : COPY_RESERVAS.sinMesa;

/**
 * Lista de reservas del día, contra `GET /panel/reservas`.
 *
 * Un solo DOM semántico: la tabla se convierte en tarjetas por CSS en mobile
 * (cada celda muestra su `data-label`). Los filtros y la paginación los
 * resuelve el servidor: la vista pinta `data`, `meta` y `meta.resumen`, y
 * ofrece reintentar si la carga falla (estado que el prototipo no alcanzaba).
 *
 * Después de la primera carga la lista se refresca sola: cada 30 s pregunta
 * `GET /panel/cambios?desde` y vuelve a pedir la página si alguien más tocó
 * una reserva o una mesa. Un fallo del refresco se ignora en silencio (la
 * vista sigue mostrando lo que ya tenía) y el siguiente tick reintenta.
 */
export const Reservas = () => {
  const ubicacion = useLocation();
  const navegar = useNavigate();
  const hoy = hoyISO();
  const [fecha, setFecha] = useState(ubicacion.state?.fecha ?? hoy);

  const [textoTipeado, setTextoTipeado] = useState("");
  const [texto, setTexto] = useState("");
  const [turno, setTurno] = useState("todos");
  const [estado, setEstado] = useState("todas");
  const claveFiltros = `${texto}|${turno}|${estado}|${fecha}`;
  const [paginacion, setPaginacion] = useState({
    clave: claveFiltros,
    pagina: 1,
  });
  const pagina = paginacion.clave === claveFiltros ? paginacion.pagina : 1;
  const [aviso, setAviso] = useState(
    ubicacion.state?.aviso ? { titulo: ubicacion.state.aviso, tono: "success" } : null,
  );
  const [exportando, setExportando] = useState(false);

  // La búsqueda viaja al servidor: asentar el tipeo evita una petición por tecla.
  useEffect(() => {
    const temporizador = setTimeout(() => setTexto(textoTipeado), 300);
    return () => clearTimeout(temporizador);
  }, [textoTipeado]);

  const { cargando, datos, error, recargar } = useRecursoPanel(
    "panel/reservas",
    {
      query: {
        fecha,
        turno: turno === "todos" ? undefined : turno,
        estado: estado === "todas" ? "todos" : estado,
        texto: texto || undefined,
        page: pagina,
      },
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
      navegar(ubicacion.pathname, { replace: true, state: { fecha } });
    }
  }, [ubicacion.state?.aviso, ubicacion.pathname, fecha, navegar]);

  const reservas = datos?.data ?? [];
  const meta = datos?.meta ?? null;
  const total = meta?.total ?? 0;
  const hayDatos = Boolean(datos);

  // Ancla del polling: el instante de la última carga exitosa. Se usa "ahora"
  // y no el `actualizado_en` máximo de la página porque la página trae solo una
  // página de filas: un cambio en otra fila quedaría fuera de `desde` para
  // siempre. Al avanzar el ancla en cada carga, un cambio que llegue mientras
  // la petición está en vuelo se recupera igual en el tick siguiente.
  const desde = useRef(null);
  useEffect(() => {
    if (datos) desde.current = new Date().toISOString();
  }, [datos]);

  useEffect(() => {
    if (!hayDatos) return undefined;
    let intervalo = null;

    const consultar = async () => {
      const anterior = desde.current;
      if (!anterior) return;
      try {
        const respuesta = await listarCambiosPanel(tokenPanel(), anterior);
        if ((respuesta?.cambios ?? []).length === 0) return;
        // `actualizado_en` puede venir con el reloj del servidor: manda la
        // recarga, no el payload (la lista se vuelve a pedir entera).
        await recargar();
      } catch {
        // Silencio deliberado: el refresco nunca rompe ni vacía la vista.
      }
    };

    const arrancar = () => {
      if (intervalo !== null) return;
      intervalo = window.setInterval(consultar, INTERVALO_CAMBIOS_MS);
    };
    const detener = () => {
      if (intervalo === null) return;
      window.clearInterval(intervalo);
      intervalo = null;
    };
    // Una pestaña oculta no consulta: el refresco es para quien está mirando.
    const alCambiarVisibilidad = () => {
      if (document.hidden) detener();
      else arrancar();
    };

    if (!document.hidden) arrancar();
    document.addEventListener("visibilitychange", alCambiarVisibilidad);
    return () => {
      detener();
      document.removeEventListener("visibilitychange", alCambiarVisibilidad);
    };
  }, [hayDatos, recargar]);

  const hayFiltros = texto !== "" || turno !== "todos" || estado !== "todas";
  const limpiar = () => {
    setTextoTipeado("");
    setTexto("");
    setTurno("todos");
    setEstado("todas");
  };

  const nombreTurno =
    turno === "todos"
      ? "todos los turnos"
      : `turno ${TURNOS_FILTRO.find((opcion) => opcion.id === turno)?.nombre.toLowerCase()}`;

  const exportar = async () => {
    setExportando(true);
    try {
      await descargarCsvReservasPanel(tokenPanel(), {
        fecha,
        turno: turno === "todos" ? undefined : turno,
        estado: estado === "todas" ? "todos" : estado,
        texto: texto || undefined,
      });
      setAviso({ titulo: COPY_RESERVAS.exportado, tono: "success" });
    } catch (fallo) {
      setAviso({ titulo: fallo.message, tono: "danger" });
    } finally {
      setExportando(false);
    }
  };

  return (
    <>
      <PanelEncabezado
        titulo={COPY_RESERVAS.titulo}
        badge={
          meta ? `${total} ${total === 1 ? "reserva" : "reservas"}` : undefined
        }
        subtitulo={`${fechaLargaConAnio(fecha)} · ${nombreTurno}`}
        acciones={
          <>
            <Button
              variante="secondary"
              type="button"
              onClick={exportar}
              disabled={exportando}
            >
              {COPY_RESERVAS.exportar}
            </Button>
            <Button as={Link} to="/panel/reservas/nueva" variante="primary">
              {COPY_RESERVAS.nueva}
            </Button>
          </>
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
              value={textoTipeado}
              onChange={(evento) => setTextoTipeado(evento.target.value)}
              placeholder="Lucía Ramírez"
            />
          </div>
          <div className="panel-filtros__campo">
            <Campo
              id="reservas-fecha"
              label={COPY_RESERVAS.fecha}
              ayuda={COPY_RESERVAS.fechaAyuda}
              type="date"
              value={fecha}
              onChange={(evento) => setFecha(evento.target.value)}
            />
          </div>
          <div className="panel-filtros__campo">
            <Campo
              id="reservas-turno"
              label={COPY_RESERVAS.turno}
              select
              value={turno}
              onChange={(evento) => setTurno(evento.target.value)}
              ayuda={nombreTurno}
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
        {cargando && !datos ? (
          <div className="panel-reservas__cargando" role="status">
            <span className="panel-sr-only">{COPY_RESERVAS.cargando}</span>
            {Array.from({ length: 6 }).map((_, indice) => (
              <span
                key={indice}
                className="panel-skeleton panel-reservas__skeleton"
              />
            ))}
          </div>
        ) : error ? (
          <div className="panel-vacio">
            <EmptyState
              icono="alert"
              titulo={COPY_RESERVAS.errorTitulo}
              mensaje={COPY_RESERVAS.errorTexto}
              accion={
                <Button variante="primary" type="button" onClick={() => recargar()}>
                  {COPY_RESERVAS.reintentar}
                </Button>
              }
            />
          </div>
        ) : total === 0 ? (
          <div className="panel-vacio">
            <EmptyState
              icono="calendar"
              titulo={COPY_RESERVAS.vacioTitulo}
              mensaje={`${COPY_RESERVAS.vacioTexto} (${nombreTurno}, estado ${ESTADOS_FILTRO.find((opcion) => opcion.id === estado)?.etiqueta.toLowerCase()}).`}
              accion={
                <div className="panel-vacio__acciones">
                  {hayFiltros ? (
                    <Button variante="secondary" type="button" onClick={limpiar}>
                      {COPY_RESERVAS.limpiar}
                    </Button>
                  ) : null}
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
                  {reservas.map((reserva) => (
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
              resumen={COPY_RESERVAS.resumen(
                meta.resumen.reservas,
                meta.resumen.personas,
              )}
              pagina={meta.pagina}
              totalPaginas={meta.total_paginas}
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
        titulo={aviso?.titulo}
        tono={aviso?.tono ?? "success"}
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
