import { useState } from "react";
import { Link } from "react-router-dom";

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
import { useCarta } from "@/store/cartaContexto";

const POR_PAGINA = 10;

/**
 * Carta editable del panel.
 *
 * Los platos agotados no desaparecen: siguen en la lista con su badge y el
 * switch apagado. El orden de las categorías es el del store, el mismo que ven
 * el sitio público y la preorden.
 */
export const Carta = () => {
  const { categorias, resumen, actualizarPlato, duplicarPlato } = useCarta();
  const [texto, setTexto] = useState("");
  const [filtro, setFiltro] = useState("todos");
  const [aviso, setAviso] = useState(null);

  const claveFiltros = `${texto}|${filtro}`;
  const [paginacion, setPaginacion] = useState({
    clave: claveFiltros,
    pagina: 1,
  });
  const pagina = paginacion.clave === claveFiltros ? paginacion.pagina : 1;

  const buscado = normalizarTexto(texto).trim();

  const filas = categorias.flatMap((categoria) =>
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
      .map((plato) => ({
        ...plato,
        categoriaId: categoria.id,
        categoriaNombre: categoria.nombre,
      })),
  );

  const paginado = paginar(filas, { pagina, porPagina: POR_PAGINA });

  const grupos = paginado.items.reduce((acumulado, plato) => {
    const ultimo = acumulado.at(-1);
    if (ultimo && ultimo.id === plato.categoriaId) {
      ultimo.platos.push(plato);
    } else {
      acumulado.push({
        id: plato.categoriaId,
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

  const alternar = (plato) => {
    actualizarPlato(plato.categoriaId, plato.id, {
      disponible: plato.disponible === false,
    });
    setAviso(COPY_CARTA.exitoEstado);
  };

  const duplicar = (plato) => {
    duplicarPlato(plato.categoriaId, plato.id);
    setAviso(COPY_CARTA.exitoDuplicar);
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

      <section className="panel-card panel-carta__filtros" aria-label="Filtros de la carta">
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

      <section className="panel-card panel-carta" aria-label="Platos de la carta">
        {paginado.total === 0 ? (
          <div className="panel-vacio">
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
                      src={plato.foto}
                      alt={plato.nombre}
                      label={plato.nombre}
                      className="panel-carta__foto"
                    />
                    <div className="panel-carta__info">
                      <p className="panel-carta__nombre">{plato.nombre}</p>
                      <p className="panel-carta__descripcion">
                        {plato.descripcion}
                      </p>
                    </div>
                    <p className="panel-carta__precio">{precioCarta(plato.precio)}</p>
                    <Badge tono={plato.disponible === false ? "danger" : "success"}>
                      {plato.disponible === false
                        ? COPY_CARTA.agotado
                        : COPY_CARTA.disponible}
                    </Badge>
                    <Switch
                      id={`plato-${plato.categoriaId}-${plato.id}`}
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

      <ToastBrand
        mostrar={Boolean(aviso)}
        titulo={aviso}
        autoCierre={3000}
        onClose={() => setAviso(null)}
      />
    </>
  );
};
