import { useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import { Paginacion, PanelEncabezado, Switch } from "@/components/panel";
import {
  Badge,
  Button,
  Campo,
  Chip,
  EmptyState,
  Photo,
  ToastBrand,
} from "@/components/ui";
import { COPY_CARTA } from "@/content/panel";
import { precioCarta } from "@/lib/carta";
import { normalizarTexto, paginar } from "@/lib/panel";
import { fotoUrl } from "@/services/foto";

import { crearPlatoPanel, editarPlatoPanel, tokenPanel } from "./api";
import { useRecursoPanel } from "./useRecursoPanel";

const POR_PAGINA = 10;

// Deuda de copy: `COPY_CARTA` no trae los textos del flag `destacado` todavía
// (`src/content/panel.js` está fuera de la superficie de este cambio).
const COPY_DESTACADO = {
  etiqueta: "Destacado",
  sinDestacar: "No destacado",
  exito: "Destacado del plato actualizado",
};

/**
 * Carta editable del panel, contra `GET /panel/carta`.
 *
 * El servidor manda el resumen (`resumen`) y el orden de las categorías, el
 * mismo que ven el sitio público y la preorden: una sola carta en el server.
 * Filtrar, buscar y paginar son solo presentación (el endpoint no pagina);
 * agotar o duplicar un plato son mutaciones que se reflejan tras refrescar.
 */
export const Carta = () => {
  const ubicacion = useLocation();
  const navegar = useNavigate();
  const [texto, setTexto] = useState("");
  const [filtro, setFiltro] = useState("todos");
  const [aviso, setAviso] = useState(null);

  const claveFiltros = `${texto}|${filtro}`;
  const [paginacion, setPaginacion] = useState({
    clave: claveFiltros,
    pagina: 1,
  });
  const pagina = paginacion.clave === claveFiltros ? paginacion.pagina : 1;

  const { cargando, datos, error, recargar } = useRecursoPanel("panel/carta", {
    alSinSesion: () =>
      navegar("/login", {
        state: { desde: `${ubicacion.pathname}${ubicacion.search}` },
      }),
  });

  const categorias = useMemo(() => datos?.categorias ?? [], [datos]);
  const resumen = datos?.resumen ?? {
    categorias: 0,
    platos: 0,
    disponibles: 0,
    agotados: 0,
  };

  const buscado = normalizarTexto(texto).trim();

  const filas = useMemo(
    () =>
      categorias.flatMap((categoria) =>
        categoria.platos
          .filter((plato) => {
            const textoOk =
              buscado === "" ||
              normalizarTexto(plato.nombre).includes(buscado) ||
              normalizarTexto(categoria.nombre).includes(buscado);
            const filtroOk =
              filtro === "todos" ||
              (filtro === "disponibles"
                ? plato.disponible !== false
                : plato.disponible === false);
            return textoOk && filtroOk;
          })
          .map((plato) => ({ ...plato, categoriaNombre: categoria.nombre })),
      ),
    [categorias, buscado, filtro],
  );

  const paginado = paginar(filas, { pagina, porPagina: POR_PAGINA });

  const grupos = paginado.items.reduce((acumulado, plato) => {
    const ultimo = acumulado.at(-1);
    if (ultimo && ultimo.id === plato.categoria_id) {
      ultimo.platos.push(plato);
    } else {
      acumulado.push({
        id: plato.categoria_id,
        nombre: plato.categoriaNombre,
        platos: [plato],
      });
    }
    return acumulado;
  }, []);

  const limpiar = () => {
    setTexto("");
    setFiltro("todos");
  };

  const alternar = async (plato) => {
    try {
      await editarPlatoPanel(tokenPanel(), plato.id, {
        categoria_id: plato.categoria_id,
        nombre: plato.nombre,
        precio: plato.precio,
        disponible: plato.disponible === false,
        // El PUT manda el plato completo: el flag y su posición viajan tal
        // como los devolvió el servidor para no borrarlos al agotar.
        destacado: Boolean(plato.destacado),
        destacado_posicion: plato.destacado_posicion ?? null,
      });
      setAviso(COPY_CARTA.exitoEstado);
      await recargar();
    } catch (fallo) {
      setAviso({ titulo: fallo.message, tono: "danger" });
    }
  };

  const alternarDestacado = async (plato) => {
    try {
      await editarPlatoPanel(tokenPanel(), plato.id, {
        categoria_id: plato.categoria_id,
        nombre: plato.nombre,
        precio: plato.precio,
        disponible: plato.disponible !== false,
        destacado: !plato.destacado,
        destacado_posicion: plato.destacado_posicion ?? null,
      });
      setAviso(COPY_DESTACADO.exito);
      await recargar();
    } catch (fallo) {
      setAviso({ titulo: fallo.message, tono: "danger" });
    }
  };

  const duplicar = async (plato) => {
    try {
      await crearPlatoPanel(tokenPanel(), {
        categoria_id: plato.categoria_id,
        nombre: `${plato.nombre} (copia)`,
        ...(plato.descripcion !== undefined ? { descripcion: plato.descripcion } : {}),
        precio: plato.precio,
        ...(plato.etiquetas ? { etiquetas: plato.etiquetas } : {}),
        disponible: plato.disponible !== false,
      });
      setAviso(COPY_CARTA.exitoDuplicar);
      await recargar();
    } catch (fallo) {
      setAviso({ titulo: fallo.message, tono: "danger" });
    }
  };

  return (
    <>
      <PanelEncabezado
        titulo={COPY_CARTA.titulo}
        subtitulo={COPY_CARTA.resumen(
          resumen.platos,
          resumen.categorias,
          resumen.disponibles,
          resumen.agotados,
        )}
        acciones={
          <>
            <Button
              as={Link}
              to="/panel/carta/categorias"
              variante="secondary"
            >
              {COPY_CARTA.categorias}
            </Button>
            <Button as={Link} to="/panel/carta/nueva" variante="primary">
              {COPY_CARTA.nuevo}
            </Button>
          </>
        }
      />

      {cargando && !datos ? (
        <section className="panel-carta-cargando" role="status">
          <span className="panel-sr-only">{COPY_CARTA.cargando}</span>
          {Array.from({ length: 6 }).map((_, indice) => (
            <span key={indice} className="panel-skeleton panel-carta__skeleton" />
          ))}
        </section>
      ) : error ? (
        <div className="panel-vacio">
          <EmptyState
            icono="alert"
            titulo={COPY_CARTA.errorTitulo}
            mensaje={COPY_CARTA.errorTexto}
            accion={
              <Button variante="primary" type="button" onClick={() => recargar()}>
                {COPY_CARTA.reintentar}
              </Button>
            }
          />
        </div>
      ) : (
        <>
          {resumen.platos > 0 ? (
            <section
              className="panel-card panel-carta__filtros"
              aria-label="Filtros de la carta"
            >
              <div className="panel-filtros">
                <div className="panel-filtros__campo">
                  <Campo
                    id="carta-buscar"
                    label={COPY_CARTA.buscar}
                    type="search"
                    value={texto}
                    onChange={(evento) => setTexto(evento.target.value)}
                    placeholder="Ceviche, causa, entradas…"
                  />
                </div>
                <div className="panel-chips">
                  {COPY_CARTA.filtros.map((opcion) => (
                    <Chip
                      key={opcion.id}
                      activo={filtro === opcion.id}
                      onClick={() => setFiltro(opcion.id)}
                    >
                      {opcion.nombre}
                    </Chip>
                  ))}
                </div>
              </div>
            </section>
          ) : null}

          <section className="panel-card panel-carta" aria-label="Platos de la carta">
            {paginado.total === 0 ? (
              <div className="panel-vacio">
                {resumen.platos === 0 ? (
                  <EmptyState
                    icono="book"
                    titulo={COPY_CARTA.vacioTitulo}
                    mensaje={COPY_CARTA.vacioRealTexto}
                    accion={
                      <div className="panel-vacio__acciones">
                        <Button
                          as={Link}
                          to="/panel/carta/categorias"
                          variante="secondary"
                        >
                          {COPY_CARTA.categorias}
                        </Button>
                        <Button as={Link} to="/panel/carta/nueva" variante="primary">
                          {COPY_CARTA.nuevo}
                        </Button>
                      </div>
                    }
                  />
                ) : (
                  <EmptyState
                    icono="book"
                    titulo={COPY_CARTA.vacio}
                    mensaje={COPY_CARTA.vacioTexto}
                    accion={
                      <Button variante="secondary" type="button" onClick={limpiar}>
                        {COPY_CARTA.limpiar}
                      </Button>
                    }
                  />
                )}
              </div>
            ) : (
              <>
                {grupos.map((grupo) => (
                  <div className="panel-carta__grupo" key={grupo.id}>
                    <div className="panel-carta__grupo-head">
                      <h2 className="panel-section-title">{grupo.nombre}</h2>
                      <span className="panel-section-subtitle">
                        {COPY_CARTA.platos(grupo.platos.length)}
                      </span>
                    </div>
                    {grupo.platos.map((plato) => (
                      <div className="panel-carta__fila" key={plato.id}>
                        <Photo
                          src={fotoUrl(plato.foto)}
                          alt={plato.nombre}
                          label={plato.nombre}
                          className="panel-carta__foto"
                        />
                        <div className="panel-carta__info">
                          <p className="panel-carta__nombre">{plato.nombre}</p>
                          <p className="panel-carta__descripcion">
                            {plato.descripcion}
                          </p>
                          {/* Destacado: el plato alimenta la sección
                              Especialidades del inicio. Va dentro de `info`
                              para no sumar otra columna a la grilla de la
                              fila (el CSS está fuera de este cambio). */}
                          <div className="panel-chips">
                            {plato.destacado ? (
                              <Badge tono="warning" icono="star">
                                {COPY_DESTACADO.etiqueta}
                              </Badge>
                            ) : null}
                            <Switch
                              id={`destacado-${plato.categoria_id}-${plato.id}`}
                              checked={Boolean(plato.destacado)}
                              onChange={() => alternarDestacado(plato)}
                              label={
                                plato.destacado
                                  ? COPY_DESTACADO.etiqueta
                                  : COPY_DESTACADO.sinDestacar
                              }
                              ariaLabel={`Destacado de ${plato.nombre}`}
                            />
                          </div>
                        </div>
                        <p className="panel-carta__precio">
                          {precioCarta(plato.precio)}
                        </p>
                        <Badge
                          tono={plato.disponible === false ? "danger" : "success"}
                        >
                          {plato.disponible === false
                            ? COPY_CARTA.agotado
                            : COPY_CARTA.disponible}
                        </Badge>
                        <Switch
                          id={`plato-${plato.categoria_id}-${plato.id}`}
                          checked={plato.disponible !== false}
                          onChange={() => alternar(plato)}
                          label={
                            plato.disponible === false
                              ? COPY_CARTA.agotado
                              : COPY_CARTA.disponible
                          }
                          ariaLabel={`Disponibilidad de ${plato.nombre}`}
                        />
                        <Button
                          as={Link}
                          to={`/panel/carta/${plato.id}`}
                          variante="secondary"
                          tamano="sm"
                        >
                          {COPY_CARTA.editar}
                        </Button>
                        <details className="panel-carta__menu">
                          <summary
                            className="panel-carta__menu-boton"
                            aria-label={`Más acciones de ${plato.nombre}`}
                          >
                            <span aria-hidden="true">···</span>
                          </summary>
                          <div className="panel-carta__menu-lista" role="group">
                            <Button
                              variante="ghost"
                              type="button"
                              onClick={() => duplicar(plato)}
                            >
                              {COPY_CARTA.duplicar}
                            </Button>
                            <Button
                              variante="ghost"
                              type="button"
                              onClick={() => alternar(plato)}
                            >
                              {plato.disponible === false
                                ? COPY_CARTA.activar
                                : COPY_CARTA.desactivar}
                            </Button>
                          </div>
                        </details>
                      </div>
                    ))}
                  </div>
                ))}
                <Paginacion
                  resumen={`${paginado.desde}–${paginado.hasta} de ${paginado.total}`}
                  pagina={paginado.pagina}
                  totalPaginas={paginado.totalPaginas}
                  onCambio={(nueva) =>
                    setPaginacion({ clave: claveFiltros, pagina: nueva })
                  }
                />
              </>
            )}
          </section>
        </>
      )}

      <ToastBrand
        mostrar={Boolean(aviso)}
        titulo={typeof aviso === "string" ? aviso : aviso?.titulo}
        tono={typeof aviso === "string" ? "success" : (aviso?.tono ?? "success")}
        autoCierre={3000}
        onClose={() => setAviso(null)}
      />
    </>
  );
};
