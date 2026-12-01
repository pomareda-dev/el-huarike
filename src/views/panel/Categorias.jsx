import { useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { ModalPanel, PanelEncabezado, PanelMigas } from "@/components/panel";
import { Badge, Button, Campo, EmptyState, Icon, ToastBrand } from "@/components/ui";
import { COPY_CATEGORIAS } from "@/content/panel";

import {
  borrarCategoriaPanel,
  crearCategoriaPanel,
  editarCategoriaPanel,
  renombrarCategoriaPanel,
  tokenPanel,
} from "./api";
import { useRecursoPanel } from "./useRecursoPanel";

/**
 * Categorías de la carta, derivadas de `GET /panel/carta`.
 *
 * No hay listado propio: cada mutación (crear, renombrar, ordenar por
 * `posicion`, activar, borrar) viaja a `/panel/categorias*` y la lista se
 * refresca desde la carta del servidor. El 409 `categoria-con-platos` se
 * muestra tal cual en el diálogo de borrado.
 */
export const Categorias = () => {
  const ubicacion = useLocation();
  const navegar = useNavigate();
  const [modal, setModal] = useState(null);
  const [nombre, setNombre] = useState("");
  const [error, setError] = useState(null);
  const [aviso, setAviso] = useState(null);
  const [borrando, setBorrando] = useState(false);
  const [errorBorrado, setErrorBorrado] = useState(null);

  const { cargando, datos, error: errorCarga, recargar } = useRecursoPanel(
    "panel/carta",
    {
      alSinSesion: () =>
        navegar("/login", {
          state: { desde: `${ubicacion.pathname}${ubicacion.search}` },
        }),
    },
  );

  const categorias = useMemo(
    () =>
      [...(datos?.categorias ?? [])].sort(
        (una, otra) => (una.posicion ?? 0) - (otra.posicion ?? 0),
      ),
    [datos],
  );
  const totalPlatos = categorias.reduce(
    (suma, categoria) => suma + categoria.platos.length,
    0,
  );

  const abrirCrear = () => {
    setNombre("");
    setError(null);
    setModal({ tipo: "crear" });
  };

  const abrirRenombrar = (categoria) => {
    setNombre(categoria.nombre);
    setError(null);
    setModal({ tipo: "renombrar", categoria });
  };

  const abrirBorrar = (categoria) => {
    setErrorBorrado(null);
    setModal({ tipo: "borrar", categoria });
  };

  const cerrar = () => {
    setModal(null);
    setError(null);
  };

  const guardar = async () => {
    setError(null);
    try {
      if (modal.tipo === "crear") {
        await crearCategoriaPanel(tokenPanel(), { nombre: nombre.trim() });
        setAviso(COPY_CATEGORIAS.exitoCrear);
      } else {
        await renombrarCategoriaPanel(tokenPanel(), modal.categoria.id, {
          nombre: nombre.trim(),
        });
        setAviso(COPY_CATEGORIAS.exitoRenombrar);
      }
      cerrar();
      await recargar();
    } catch (fallo) {
      if (fallo instanceof Error && fallo.errors?.nombre) {
        setError(fallo.errors.nombre[0]);
        return;
      }
      cerrar();
      setAviso({ titulo: fallo.message, tono: "danger" });
    }
  };

  const mover = async (categoria, direccion) => {
    const indice = categorias.indexOf(categoria);
    const vecina = categorias[indice + direccion];
    if (!vecina) return;
    try {
      await editarCategoriaPanel(tokenPanel(), categoria.id, {
        nombre: categoria.nombre,
        posicion: vecina.posicion,
      });
      await recargar();
    } catch (fallo) {
      setAviso({ titulo: fallo.message, tono: "danger" });
    }
  };

  const alternar = async (categoria) => {
    try {
      await editarCategoriaPanel(tokenPanel(), categoria.id, {
        nombre: categoria.nombre,
        activa: categoria.activa === false,
      });
      setAviso(COPY_CATEGORIAS.exitoEstado);
      await recargar();
    } catch (fallo) {
      setAviso({ titulo: fallo.message, tono: "danger" });
    }
  };

  const borrar = async () => {
    setBorrando(true);
    setErrorBorrado(null);
    try {
      await borrarCategoriaPanel(tokenPanel(), modal.categoria.id);
      setAviso(COPY_CATEGORIAS.exitoBorrar);
      cerrar();
      await recargar();
    } catch (fallo) {
      // El 409 del servidor se muestra tal cual dentro del diálogo.
      setErrorBorrado(fallo.message);
    } finally {
      setBorrando(false);
    }
  };

  return (
    <>
      <PanelMigas
        items={[
          { texto: "Carta", ruta: "/panel/carta" },
          { texto: "Categorías" },
        ]}
      />
      <PanelEncabezado
        titulo={COPY_CATEGORIAS.titulo}
        subtitulo={`${categorias.length} ${categorias.length === 1 ? "categoría" : "categorías"} · ${totalPlatos} ${totalPlatos === 1 ? "plato" : "platos"}`}
        acciones={
          <Button variante="primary" type="button" onClick={abrirCrear}>
            {COPY_CATEGORIAS.nueva}
          </Button>
        }
      />

      {cargando && !datos ? (
        <section className="panel-categorias-cargando" role="status">
          <span className="panel-sr-only">{COPY_CATEGORIAS.cargando}</span>
          {Array.from({ length: 4 }).map((_, indice) => (
            <span key={indice} className="panel-skeleton panel-categorias__skeleton" />
          ))}
        </section>
      ) : errorCarga ? (
        <div className="panel-vacio">
          <EmptyState
            icono="alert"
            titulo={COPY_CATEGORIAS.errorTitulo}
            mensaje={COPY_CATEGORIAS.errorTexto}
            accion={
              <Button variante="primary" type="button" onClick={() => recargar()}>
                {COPY_CATEGORIAS.reintentar}
              </Button>
            }
          />
        </div>
      ) : categorias.length === 0 ? (
        <div className="panel-card panel-vacio">
          <EmptyState
            icono="grid"
            titulo={COPY_CATEGORIAS.vacio}
            mensaje="Crea la primera categoría para ordenar la carta."
            accion={
              <Button variante="primary" type="button" onClick={abrirCrear}>
                {COPY_CATEGORIAS.nueva}
              </Button>
            }
          />
        </div>
      ) : (
        <section
          className="panel-card panel-categorias"
          aria-label="Categorías de la carta"
        >
          {categorias.map((categoria, indice) => (
            <div className="panel-categorias__fila" key={categoria.id}>
              <div className="panel-categorias__orden">
                <Button
                  variante="ghost"
                  tamano="sm"
                  type="button"
                  aria-label={COPY_CATEGORIAS.subir}
                  disabled={indice === 0}
                  onClick={() => mover(categoria, -1)}
                >
                  <Icon name="chevron-left" size={16} />
                </Button>
                <Button
                  variante="ghost"
                  tamano="sm"
                  type="button"
                  aria-label={COPY_CATEGORIAS.bajar}
                  disabled={indice === categorias.length - 1}
                  onClick={() => mover(categoria, 1)}
                >
                  <Icon name="chevron-right" size={16} />
                </Button>
              </div>
              <div className="panel-categorias__info">
                <p className="panel-carta__nombre">{categoria.nombre}</p>
                <p className="panel-section-subtitle">
                  {categoria.platos.length}{" "}
                  {categoria.platos.length === 1 ? "plato" : "platos"}
                </p>
              </div>
              <Badge tono={categoria.activa === false ? "neutral" : "success"}>
                {categoria.activa === false
                  ? COPY_CATEGORIAS.inactiva
                  : COPY_CATEGORIAS.activa}
              </Badge>
              <div className="panel-tabla__acciones">
                <Button
                  variante="ghost"
                  tamano="sm"
                  type="button"
                  onClick={() => abrirRenombrar(categoria)}
                >
                  {COPY_CATEGORIAS.renombrar}
                </Button>
                <Button
                  variante="ghost"
                  tamano="sm"
                  type="button"
                  onClick={() => alternar(categoria)}
                >
                  {categoria.activa === false
                    ? COPY_CATEGORIAS.activar
                    : COPY_CATEGORIAS.desactivar}
                </Button>
                <Button
                  variante="ghost"
                  tamano="sm"
                  type="button"
                  onClick={() => abrirBorrar(categoria)}
                >
                  {COPY_CATEGORIAS.borrar}
                </Button>
              </div>
            </div>
          ))}
          <p className="panel-form__nota panel-categorias__nota">
            <Icon name="info" size={14} /> {COPY_CATEGORIAS.nota}
          </p>
        </section>
      )}

      {modal?.tipo === "crear" || modal?.tipo === "renombrar" ? (
        <ModalPanel
          abierto
          titulo={
            modal.tipo === "crear"
              ? COPY_CATEGORIAS.nueva
              : `Renombrar ${modal.categoria.nombre}`
          }
          onClose={cerrar}
          acciones={
            <>
              <Button variante="secondary" type="button" onClick={cerrar}>
                {COPY_CATEGORIAS.volver}
              </Button>
              <Button variante="primary" type="button" onClick={guardar}>
                {modal.tipo === "crear"
                  ? COPY_CATEGORIAS.crear
                  : COPY_CATEGORIAS.guardar}
              </Button>
            </>
          }
        >
          <Campo
            id="categoria-nombre"
            label={COPY_CATEGORIAS.nombre}
            error={error}
            value={nombre}
            onChange={(evento) => setNombre(evento.target.value)}
          />
        </ModalPanel>
      ) : null}

      {modal?.tipo === "borrar" ? (
        <ModalPanel
          abierto
          tono="peligro"
          titulo={COPY_CATEGORIAS.confirmarBorrar(modal.categoria.nombre)}
          onClose={cerrar}
          acciones={
            <>
              <Button variante="secondary" type="button" onClick={cerrar}>
                {COPY_CATEGORIAS.volver}
              </Button>
              <Button
                variante="primary"
                type="button"
                disabled={borrando}
                onClick={borrar}
              >
                {COPY_CATEGORIAS.borrarConfirmar}
              </Button>
            </>
          }
        >
          <p className="text-body">{COPY_CATEGORIAS.borrarTexto}</p>
          {errorBorrado ? (
            <p className="text-body-strong panel-borrado-error">{errorBorrado}</p>
          ) : null}
        </ModalPanel>
      ) : null}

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
