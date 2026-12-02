import { useEffect, useMemo, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";

import { AppHeader } from "@/components/cliente/Cabeceras";
import { Button, Chip, EmptyState, Icon, Photo } from "@/components/ui";
import { PREORDEN } from "@/content/cliente";
import { cargarCartaCliente } from "@/lib/clienteApi";
import { fechaLarga, soles, totalPreorden } from "@/lib/reservas";
import { fotoUrl } from "@/services/foto";
import { useReservas } from "@/store/reservasContexto";

const normalizar = (texto) =>
  String(texto ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

const TODAS = { id: "todas", nombre: "Todas" };

/**
 * Preorden opcional de platos.
 *
 * Se entra después de elegir mesa, así que la pantalla necesita fecha, hora y
 * mesa en el borrador: sin eso vuelve a disponibilidad. Los platos salen de la
 * misma carta del sitio público, filtrados por buscador y categoría.
 */
export const Preorden = () => {
  const { borrador, preorden, agregarPlato, quitarPlato, limpiarPreorden } =
    useReservas();
  const [categoriasActivas, setCategoriasActivas] = useState([]);
  const [errorCarta, setErrorCarta] = useState(null);
  const navegar = useNavigate();
  const [busqueda, setBusqueda] = useState("");
  const [categoria, setCategoria] = useState(TODAS.id);

  useEffect(() => {
    let vigente = true;
    cargarCartaCliente()
      .then((respuesta) => {
        if (!vigente) return;
        const categorias =
          respuesta.categorias ?? respuesta.data?.categorias ?? [];
        // El API guarda rutas relativas ("storage/platos/abc.jpg"): hay que
        // resolverlas contra su origen, como hace la carta pública.
        setCategoriasActivas(
          categorias.map((grupo) => ({
            ...grupo,
            platos: (grupo.platos ?? []).map((plato) => ({
              ...plato,
              foto: fotoUrl(plato.foto),
            })),
          })),
        );
      })
      .catch((error) => vigente && setErrorCarta(error));
    return () => { vigente = false; };
  }, []);

  const grupos = useMemo(() => {
    const termino = normalizar(busqueda.trim());
    return categoriasActivas.filter(
      (grupo) => categoria === TODAS.id || grupo.id === categoria,
    )
      .map((grupo) => ({
        ...grupo,
        platos: grupo.platos.filter((plato) => {
          if (plato.disponible === false) return false;
          const contenido = normalizar(`${plato.nombre} ${plato.descripcion}`);
          return termino === "" || contenido.includes(termino);
        }),
      }))
      .filter((grupo) => grupo.platos.length > 0);
  }, [busqueda, categoria, categoriasActivas]);

  const platos = grupos.flatMap((grupo) => grupo.platos);
  const { porciones, subtotal } = totalPreorden(preorden);

  const conMesa = Boolean(borrador.fecha && borrador.hora && borrador.mesaId);
  if (!conMesa) return <Navigate to="/reservar" replace />;

  const mesa = borrador.mesa;
  const cantidadDe = (id) =>
    preorden.find((plato) => plato.id === id)?.cantidad ?? 0;

  const limpiarFiltros = () => {
    setBusqueda("");
    setCategoria(TODAS.id);
  };

  const seguir = (sinPreorden) => {
    if (sinPreorden) limpiarPreorden();
    navegar("/reservar/datos");
  };

  return (
    <>
      <AppHeader
        titulo={PREORDEN.titulo}
        accion={
          <Link
            className="app-header__action"
            to="/reservar"
            aria-label={PREORDEN.volver}
          >
            <Icon name="chevron-left" size={22} />
          </Link>
        }
      />

      <div className="app-page">
        <div className="app-page__head">
          <h1 className="app-page__title">{PREORDEN.titulo}</h1>
          <p className="app-page__lead">
            {PREORDEN.bajada({
              mesaNumero: mesa ? mesa.numero : borrador.mesaId,
              personas: borrador.personas,
              hora: borrador.hora,
              fechaLarga: fechaLarga(borrador.fecha),
            })}
          </p>
        </div>
        {errorCarta ? <p className="field__error" role="alert">No pudimos cargar la carta: {errorCarta.message}</p> : null}

        <div className="booking-bar">
          <div className="field booking-bar__search">
            <label className="visually-hidden" htmlFor="buscar-plato">
              {PREORDEN.buscar}
            </label>
            <input
              id="buscar-plato"
              className="field__control"
              type="search"
              placeholder={PREORDEN.buscar}
              value={busqueda}
              onChange={(evento) => setBusqueda(evento.target.value)}
            />
          </div>

          <div className="chip-row">
            {[TODAS, ...categoriasActivas].map((opcion) => (
              <Chip
                key={opcion.id}
                activo={categoria === opcion.id}
                onClick={() => setCategoria(opcion.id)}
              >
                {opcion.nombre}
              </Chip>
            ))}
          </div>
        </div>

        <p className="dish-count" role="status">
          {platos.length === 1 ? "1 plato" : `${platos.length} platos`}
        </p>

        <div className="booking-layout">
          <div className="booking-layout__main">
            {platos.length === 0 ? (
              <EmptyState
                icono="search"
                titulo={PREORDEN.vacioTitulo}
                mensaje={PREORDEN.vacioMensaje}
                accion={
                  <Button variante="secondary" onClick={limpiarFiltros}>
                    {PREORDEN.limpiar}
                  </Button>
                }
              />
            ) : (
              <div className="dish-grid">
                {platos.map((plato) => {
                  const cantidad = cantidadDe(plato.id);
                  return (
                    <article className="dish-card" key={plato.id}>
                      <Photo
                        src={plato.foto}
                        alt={plato.nombre}
                        label={plato.nombre}
                        ratio="card"
                      />
                      <div className="dish-card__body">
                        <h2 className="dish-card__name">{plato.nombre}</h2>
                        <p className="dish-card__desc">{plato.descripcion}</p>
                      </div>
                      <div className="dish-card__footer">
                        <span className="price">{soles(plato.precio)}</span>
                        {cantidad === 0 ? (
                          <Button
                            tamano="sm"
                            onClick={() =>
                              agregarPlato({
                                id: plato.id,
                                nombre: plato.nombre,
                                precio: plato.precio,
                              })
                            }
                          >
                            {PREORDEN.agregar}
                          </Button>
                        ) : (
                          <span className="qty-control">
                            <button
                              type="button"
                              aria-label={`${PREORDEN.quitar}: ${plato.nombre}`}
                              onClick={() => quitarPlato(plato.id)}
                            >
                              <Icon name="minus" size={16} />
                            </button>
                            <span>{cantidad}</span>
                            <button
                              type="button"
                              aria-label={`${PREORDEN.agregar}: ${plato.nombre}`}
                              onClick={() =>
                                agregarPlato({
                                  id: plato.id,
                                  nombre: plato.nombre,
                                  precio: plato.precio,
                                })
                              }
                            >
                              <Icon name="plus" size={16} />
                            </button>
                          </span>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>

          <aside className="cart-card" aria-label={PREORDEN.carritoTitulo}>
            <p className="cart-card__title">{PREORDEN.carritoTitulo}</p>
            <p className="cart-card__meta">
              {preorden.length === 0
                ? PREORDEN.carritoVacio
                : PREORDEN.resumenPlatos(preorden.length, porciones)}
            </p>

            {preorden.length > 0 ? (
              <div className="cart-list">
                {preorden.map((plato) => (
                  <div className="cart-row" key={plato.id}>
                    <span className="cart-row__name">
                      {plato.cantidad} × {plato.nombre}
                    </span>
                    <span className="qty-control">
                      <button
                        type="button"
                        aria-label={`${PREORDEN.quitar}: ${plato.nombre}`}
                        onClick={() => quitarPlato(plato.id)}
                      >
                        <Icon name="minus" size={14} />
                      </button>
                      <button
                        type="button"
                        aria-label={`${PREORDEN.agregar}: ${plato.nombre}`}
                        onClick={() =>
                          agregarPlato({
                            id: plato.id,
                            nombre: plato.nombre,
                            precio: plato.precio,
                          })
                        }
                      >
                        <Icon name="plus" size={14} />
                      </button>
                    </span>
                    <span className="cart-row__price">
                      {soles(plato.precio * plato.cantidad)}
                    </span>
                  </div>
                ))}
              </div>
            ) : null}

            <div className="cart-total">
              <span>{PREORDEN.subtotal}</span>
              <span className="cart-total__value">{soles(subtotal)}</span>
            </div>

            <p className="summary-card__note">{PREORDEN.nota}</p>

            <div className="summary-card__actions">
              <Button onClick={() => seguir(false)}>{PREORDEN.continuar}</Button>
              <Button variante="secondary" onClick={() => seguir(true)}>
                {PREORDEN.sinPreorden}
              </Button>
              <Link className="auth__link mx-auto" to="/reservar">
                {PREORDEN.volver}
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
};
