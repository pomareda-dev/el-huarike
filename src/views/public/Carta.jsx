import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Modal } from "react-bootstrap";

import { Badge, Button, Chip, EmptyState, Icon, Photo } from "@/components/ui";
import { FILTROS_CARTA } from "@/content/sitio";
import { fotoUrl } from "@/services/foto";
import { useRecursoPublico } from "./useRecursoPublico";

/** Minusculas y sin tildes, para que "cebiche" encuentre "Cebiche clásico". */
const normalizar = (texto) =>
  texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

const CATEGORIA_TODAS = { id: "todas", nombre: "Todas" };

const coincideFiltro = (plato, filtro) => {
  if (filtro === "todos") return true;
  if (filtro === "para-compartir")
    return plato.etiquetas.includes("Para compartir");
  if (filtro === "vegetariano") return plato.etiquetas.includes("Vegetariano");
  if (filtro === "sin-picante") {
    return !plato.etiquetas.some((etiqueta) =>
      normalizar(etiqueta).includes("picante"),
    );
  }
  return true;
};

const estadoInicial = {
  categoria: CATEGORIA_TODAS.id,
  filtro: FILTROS_CARTA[0].id,
  busqueda: "",
};

export const Carta = () => {
  const { datos, cargando, error, recargar } = useRecursoPublico("carta");
  const categoriasCarta = useMemo(
    () =>
      (datos?.categorias ?? [])
        .filter((categoria) => categoria.activa !== false)
        .map((categoria) => ({
          ...categoria,
          id: String(categoria.id),
          platos: (categoria.platos ?? []).map((plato) => ({
            ...plato,
            id: String(plato.id),
            foto: fotoUrl(plato.foto),
          })),
        })),
    [datos],
  );
  const [categoria, setCategoria] = useState(estadoInicial.categoria);
  const [filtro, setFiltro] = useState(estadoInicial.filtro);
  const [busqueda, setBusqueda] = useState(estadoInicial.busqueda);
  const [platoSeleccionado, setPlatoSeleccionado] = useState(null);

  const grupos = useMemo(() => {
    const termino = normalizar(busqueda.trim());

    return categoriasCarta.filter(
      (grupo) => categoria === CATEGORIA_TODAS.id || grupo.id === categoria,
    )
      .map((grupo) => ({
        ...grupo,
        platos: grupo.platos.filter((plato) => {
          const contenido = normalizar(`${plato.nombre} ${plato.descripcion}`);
          const coincideBusqueda =
            termino.length === 0 || contenido.includes(termino);
          return coincideBusqueda && coincideFiltro(plato, filtro);
        }),
      }))
      .filter((grupo) => grupo.platos.length > 0);
  }, [busqueda, categoria, filtro, categoriasCarta]);

  const total = grupos.reduce((suma, grupo) => suma + grupo.platos.length, 0);
  const hayFiltros =
    busqueda.trim() !== "" ||
    categoria !== estadoInicial.categoria ||
    filtro !== estadoInicial.filtro;

  const limpiarFiltros = () => {
    setBusqueda(estadoInicial.busqueda);
    setCategoria(estadoInicial.categoria);
    setFiltro(estadoInicial.filtro);
  };

  const conteoPorCategoria = (id) => {
    if (id === CATEGORIA_TODAS.id) {
      return categoriasCarta.reduce(
        (suma, grupo) => suma + grupo.platos.length,
        0,
      );
    }
    return (
      categoriasCarta.find((grupo) => grupo.id === id)?.platos.length ?? 0
    );
  };

  return (
    <>
      <div className="shell page-head">
        <nav className="breadcrumb-brand" aria-label="Ruta de navegación">
          <Link to="/">Inicio</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">La Carta</span>
        </nav>
        <h1 className="text-page-title">La Carta</h1>
        <p className="text-body text-muted-ink">
          Consulta nuestra gran variedad de platos que tenemos para ti.
        </p>
        <div>
          <Button
            variante="secondary"
            disabled
            title="Disponible próximamente"
            icono="book"
          >
            Descargar carta (PDF)
          </Button>
        </div>
      </div>

      <div className="toolbar">
        <div className="shell">
          <div className="toolbar__row">
            <div className="search-field">
              <span className="search-field__icon" aria-hidden="true">
                <Icon name="search" size={18} />
              </span>
              <label className="visually-hidden" htmlFor="buscar-plato">
                Buscar un plato
              </label>
              <input
                className="field__control"
                id="buscar-plato"
                type="search"
                placeholder="Buscar un plato"
                value={busqueda}
                onChange={(evento) => setBusqueda(evento.target.value)}
              />
              {busqueda ? (
                <button
                  type="button"
                  className="search-field__clear"
                  aria-label="Limpiar búsqueda"
                  onClick={() => setBusqueda("")}
                >
                  <Icon name="x" size={18} />
                </button>
              ) : null}
            </div>

            <div className="chip-row">
              {[CATEGORIA_TODAS, ...categoriasCarta].map((opcion) => (
                <Chip
                  key={opcion.id}
                  activo={categoria === opcion.id}
                  contador={conteoPorCategoria(opcion.id)}
                  onClick={() => setCategoria(opcion.id)}
                >
                  {opcion.nombre}
                </Chip>
              ))}
            </div>
          </div>
        </div>
      </div>

      <section
        className="band band--surface band--tight"
        aria-label="Platos de la carta"
        aria-busy={cargando}
      >
        <div className="shell">
          {cargando ? (
            <p className="text-body text-muted-ink" role="status">Cargando la carta…</p>
          ) : null}
          {error ? (
            <EmptyState
              icono="alert"
              titulo="No pudimos cargar la carta"
              mensaje="Revisa tu conexión e inténtalo de nuevo."
              accion={<Button variante="secondary" onClick={recargar}>Reintentar</Button>}
            />
          ) : null}
          {!cargando && !error ? (
            <>
          <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
            <div className="chip-row">
              {FILTROS_CARTA.map((opcion) => (
                <Chip
                  key={opcion.id}
                  activo={filtro === opcion.id}
                  onClick={() => setFiltro(opcion.id)}
                >
                  {opcion.label}
                </Chip>
              ))}
            </div>
            <p
              className="text-caption text-muted-ink ms-auto mb-0"
              role="status"
            >
              {total === 1 ? "1 plato" : `${total} platos`}
            </p>
          </div>

          <div className="row g-4">
            <div className="col-12 col-lg-8">
              {total === 0 ? (
                <EmptyState
                  icono="search"
                  titulo="No encontramos platos con esos filtros"
                  mensaje="Prueba con otra palabra o quita los filtros para ver la carta completa."
                  accion={
                    hayFiltros ? (
                      <Button variante="secondary" onClick={limpiarFiltros}>
                        Limpiar filtros
                      </Button>
                    ) : null
                  }
                />
              ) : (
                grupos.map((grupo) => (
                  <div key={grupo.id} className="mb-4">
                    <h2 className="text-card-title mb-2">{grupo.nombre}</h2>
                    <div className="dish-list">
                      {grupo.platos.map((plato) => (
                        <article
                          key={plato.id}
                          className={`dish-row${plato.disponible ? "" : " is-unavailable"}`}
                        >
                          <div>
                            <div className="dish-row__head">
                              <h3 className="text-card-title dish-row__name">
                                {plato.nombre}
                              </h3>
                              {plato.disponible ? null : (
                                <Badge tono="danger" icono="alert">
                                  Agotado
                                </Badge>
                              )}
                            </div>
                            <p className="text-body dish-row__desc">
                              {plato.descripcion}
                            </p>
                            {plato.etiquetas.length > 0 ? (
                              <div className="dish-row__meta">
                                {plato.etiquetas.map((etiqueta) => (
                                  <Badge key={etiqueta} tono="neutral">
                                    {etiqueta}
                                  </Badge>
                                ))}
                              </div>
                            ) : null}
                          </div>

                          <div className="dish-row__side">
                            <span className="price price--lg">
                              S/ {plato.precio}
                            </span>
                            {plato.disponible ? (
                              <Button
                                variante="ghost"
                                tamano="sm"
                                onClick={() => setPlatoSeleccionado(plato)}
                                aria-label={`Ver detalle de ${plato.nombre}`}
                              >
                                Ver detalle
                              </Button>
                            ) : (
                              <span className="text-caption text-muted-ink">
                                Vuelve mañana
                              </span>
                            )}
                          </div>
                        </article>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="col-12 col-lg-4">
              <div className="rail">
                <div className="rail-card">
                  <h2 className="text-card-title">Especialidades de la casa</h2>
                  {categoriasCarta.flatMap((categoria) => categoria.platos).slice(0, 3).map((plato) => (
                    <div className="mini-dish" key={plato.id}>
                      <Photo
                        src={plato.foto}
                        alt={plato.nombre}
                        label={plato.nombre}
                        ratio="square"
                      />
                      <span className="d-flex flex-column flex-grow-1">
                        <span className="text-body-strong">{plato.nombre}</span>
                        <span className="price">S/ {plato.precio}</span>
                      </span>
                    </div>
                  ))}
                </div>

                <div className="rail-card">
                  <h2 className="text-card-title">
                    ¿Alergias o restricciones?
                  </h2>
                  <p className="text-body text-muted-ink">
                    Avísanos al reservar y la cocina se adapta.
                  </p>
                  <Button as={Link} to="/contacto" variante="ghost">
                    Escríbenos
                  </Button>
                </div>

                <div className="rail-card">
                  <h2 className="text-card-title">Reserva tu mesa</h2>
                  <p className="text-body text-muted-ink">
                    Confirmamos en el siguiente paso y te llega el detalle por
                    WhatsApp.
                  </p>
                  <Button as={Link} to="/login">
                    Reservar
                  </Button>
                </div>
              </div>
            </div>
          </div>

          <p className="legal-note">
            <Icon name="info" size={16} />
            Los precios incluyen IGV. Las fotos son referenciales. La
            disponibilidad de platos puede variar según la pesca del día.
          </p>
            </>
          ) : null}
        </div>
      </section>

      <Modal
        show={Boolean(platoSeleccionado)}
        onHide={() => setPlatoSeleccionado(null)}
        centered
        aria-labelledby="plato-modal-titulo"
      >
        {platoSeleccionado ? (
          <>
            <Modal.Header closeButton>
              <Modal.Title
                as="h2"
                id="plato-modal-titulo"
                className="text-card-title"
              >
                {platoSeleccionado.nombre}
              </Modal.Title>
            </Modal.Header>
            <Modal.Body className="d-flex flex-column gap-2">
              <Photo
                src={platoSeleccionado.foto}
                alt={platoSeleccionado.nombre}
                label={platoSeleccionado.nombre}
                ratio="landscape"
              />
              <p className="text-body text-muted-ink">
                {platoSeleccionado.descripcion}
              </p>
              <div className="dish-row__meta">
                <span className="price price--lg">
                  S/ {platoSeleccionado.precio}
                </span>
                {platoSeleccionado.etiquetas.map((etiqueta) => (
                  <Badge key={etiqueta} tono="neutral">
                    {etiqueta}
                  </Badge>
                ))}
              </div>
            </Modal.Body>
            <Modal.Footer>
              <Button
                variante="secondary"
                onClick={() => setPlatoSeleccionado(null)}
              >
                Cerrar
              </Button>
              <Button as={Link} to="/login">
                Reservar mesa
              </Button>
            </Modal.Footer>
          </>
        ) : null}
      </Modal>
    </>
  );
};
