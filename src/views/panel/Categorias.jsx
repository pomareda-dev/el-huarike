import { useState } from "react";

import { ModalPanel, PanelEncabezado, PanelMigas } from "@/components/panel";
import { Badge, Button, Campo, EmptyState, Icon, ToastBrand } from "@/components/ui";
import { COPY_CATEGORIAS } from "@/content/panel";
import { useCarta } from "@/store/cartaContexto";

const validarNombre = (nombre) => {
  const valor = String(nombre ?? "").trim();
  if (valor === "") return "Escribe el nombre de la categoría";
  if (valor.length < 3) return "El nombre debe tener al menos 3 letras";
  return null;
};

/**
 * Categorías de la carta: orden, renombre y activación.
 *
 * El orden del store es el orden que se ve en `/carta` y en la selección de
 * platos del cliente; las categorías inactivas no se muestran en el sitio.
 */
export const Categorias = () => {
  const {
    categorias,
    agregarCategoria,
    renombrarCategoria,
    moverCategoria,
    activarCategoria,
  } = useCarta();
  const [modal, setModal] = useState(null);
  const [nombre, setNombre] = useState("");
  const [error, setError] = useState(null);
  const [aviso, setAviso] = useState(null);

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

  const cerrar = () => {
    setModal(null);
    setError(null);
  };

  const guardar = () => {
    const mensaje = validarNombre(nombre);
    if (mensaje) {
      setError(mensaje);
      return;
    }
    if (modal.tipo === "crear") {
      agregarCategoria(nombre.trim());
      setAviso(COPY_CATEGORIAS.exitoCrear);
    } else {
      renombrarCategoria(modal.categoria.id, nombre.trim());
      setAviso(COPY_CATEGORIAS.exitoRenombrar);
    }
    cerrar();
  };

  const alternar = (categoria) => {
    activarCategoria(categoria.id, categoria.activa === false);
    setAviso(COPY_CATEGORIAS.exitoEstado);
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
        subtitulo={`${categorias.length} ${categorias.length === 1 ? "categoría" : "categorías"} · ${categorias.reduce((suma, categoria) => suma + categoria.platos.length, 0)} platos`}
        acciones={
          <Button variante="primary" type="button" onClick={abrirCrear}>
            {COPY_CATEGORIAS.nueva}
          </Button>
        }
      />

      {categorias.length === 0 ? (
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
        <section className="panel-card panel-categorias" aria-label="Categorías de la carta">
          {categorias.map((categoria, indice) => (
            <div className="panel-categorias__fila" key={categoria.id}>
              <div className="panel-categorias__orden">
                <Button
                  variante="ghost"
                  tamano="sm"
                  type="button"
                  aria-label={COPY_CATEGORIAS.subir}
                  disabled={indice === 0}
                  onClick={() => moverCategoria(categoria.id, -1)}
                >
                  <Icon name="chevron-left" size={16} />
                </Button>
                <Button
                  variante="ghost"
                  tamano="sm"
                  type="button"
                  aria-label={COPY_CATEGORIAS.bajar}
                  disabled={indice === categorias.length - 1}
                  onClick={() => moverCategoria(categoria.id, 1)}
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
              </div>
            </div>
          ))}
          <p className="panel-form__nota panel-categorias__nota">
            <Icon name="info" size={14} /> {COPY_CATEGORIAS.nota}
          </p>
        </section>
      )}

      {modal ? (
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

      <ToastBrand
        mostrar={Boolean(aviso)}
        titulo={aviso}
        autoCierre={3000}
        onClose={() => setAviso(null)}
      />
    </>
  );
};
