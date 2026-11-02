import { useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import { PanelEncabezado, PanelMigas, Switch } from "@/components/panel";
import {
  Badge,
  Button,
  Campo,
  EmptyState,
  Icon,
  Photo,
} from "@/components/ui";
import { COPY_PLATO } from "@/content/panel";
import { precioCarta, validarPlato } from "@/lib/carta";
import { useCarta } from "@/store/cartaContexto";

/**
 * Alta y edición de un plato.
 *
 * El formulario valida al enviar y no guarda nada inválido. Un plato agotado
 * sigue visible en la carta: solo cambia `disponible`, nunca se borra.
 */
export const PlatoEditar = () => {
  const { platoId } = useParams();
  const nuevo = !platoId;
  const navigate = useNavigate();
  const {
    categorias,
    platos,
    agregarPlato,
    actualizarPlato,
    moverPlato,
  } = useCarta();

  const original = nuevo
    ? null
    : platos.find((plato) => plato.id === platoId) ?? null;

  const [datos, setDatos] = useState(() => ({
    nombre: original?.nombre ?? "",
    categoriaId: original?.categoriaId ?? categorias[0]?.id ?? "",
    precio: original?.precio ?? "",
    descripcion: original?.descripcion ?? "",
    disponible: original?.disponible !== false,
  }));
  const [errores, setErrores] = useState({});

  const nombreRef = useRef(null);
  const precioRef = useRef(null);
  const categoriaRef = useRef(null);

  if (!nuevo && !original) {
    return (
      <>
        <PanelMigas
          items={[
            { texto: "Carta", ruta: "/panel/carta" },
            { texto: "Plato" },
          ]}
        />
        <EmptyState
          icono="book"
          titulo="No encontramos ese plato"
          mensaje="Puede que se haya eliminado o que el identificador no exista."
          accion={
            <Button as={Link} to="/panel/carta" variante="primary">
              Volver a la carta
            </Button>
          }
        />
      </>
    );
  }

  const cambiar = (campo) => (evento) =>
    setDatos({ ...datos, [campo]: evento.target.value });

  const enviar = (evento) => {
    evento.preventDefault();
    const nuevos = validarPlato(datos, categorias);
    if (Object.keys(nuevos).length > 0) {
      setErrores(nuevos);
      const refs = {
        nombre: nombreRef,
        precio: precioRef,
        categoriaId: categoriaRef,
      };
      refs[Object.keys(nuevos)[0]]?.current?.focus();
      return;
    }

    const cambios = {
      nombre: datos.nombre.trim(),
      precio: Number(datos.precio),
      descripcion: datos.descripcion.trim(),
      disponible: datos.disponible,
      etiquetas: original?.etiquetas ?? [],
      foto: original?.foto ?? "",
    };

    if (nuevo) {
      agregarPlato(datos.categoriaId, cambios);
    } else if (datos.categoriaId !== original.categoriaId) {
      moverPlato(
        original.categoriaId,
        datos.categoriaId,
        original.id,
        cambios,
      );
    } else {
      actualizarPlato(original.categoriaId, original.id, cambios);
    }
    navigate("/panel/carta");
  };

  return (
    <>
      <PanelMigas
        items={[
          { texto: "Carta", ruta: "/panel/carta" },
          { texto: nuevo ? "Nuevo plato" : "Editar plato" },
        ]}
      />
      <PanelEncabezado
        titulo={nuevo ? COPY_PLATO.tituloNuevo : COPY_PLATO.titulo}
        subtitulo="Revisa el nombre, el precio y la disponibilidad antes de guardar."
        acciones={
          <Button as={Link} to="/panel/carta" variante="ghost">
            {COPY_PLATO.volver}
          </Button>
        }
      />

      <div className="panel-split">
        <section className="panel-card panel-card__body" aria-label="Datos del plato">
          <form className="panel-form" onSubmit={enviar} noValidate>
            <div className="panel-form__grid">
              <Campo
                id="plato-nombre"
                label={COPY_PLATO.nombre}
                error={errores.nombre}
                inputRef={nombreRef}
                value={datos.nombre}
                onChange={cambiar("nombre")}
                requerido
              />
              <Campo
                id="plato-categoria"
                label={COPY_PLATO.categoria}
                error={errores.categoriaId}
                inputRef={categoriaRef}
                select
                value={datos.categoriaId}
                onChange={cambiar("categoriaId")}
                requerido
              >
                {categorias.map((categoria) => (
                  <option key={categoria.id} value={categoria.id}>
                    {categoria.nombre}
                  </option>
                ))}
              </Campo>
              <Campo
                id="plato-precio"
                label={COPY_PLATO.precio}
                ayuda={COPY_PLATO.precioAyuda}
                error={errores.precio}
                inputRef={precioRef}
                type="number"
                min="0"
                step="0.5"
                inputMode="decimal"
                value={datos.precio}
                onChange={cambiar("precio")}
                requerido
              />
              <div className="panel-form__full">
                <Campo
                  id="plato-descripcion"
                  label={COPY_PLATO.descripcion}
                  multilinea
                  value={datos.descripcion}
                  onChange={cambiar("descripcion")}
                />
              </div>
            </div>

            <div className="panel-plato__disponible">
              <Switch
                id="plato-disponible"
                checked={datos.disponible}
                onChange={(valor) =>
                  setDatos({ ...datos, disponible: valor })
                }
                label={COPY_PLATO.disponible}
                ariaLabel={COPY_PLATO.disponible}
              />
              <p className="field__hint">{COPY_PLATO.disponibleAyuda}</p>
            </div>

            <div className="panel-form__actions">
              <Button as={Link} to="/panel/carta" variante="ghost">
                {COPY_PLATO.cancelar}
              </Button>
              <Button variante="primary" type="submit">
                {nuevo ? COPY_PLATO.crear : COPY_PLATO.guardar}
              </Button>
            </div>
          </form>
        </section>

        <aside className="panel-plato__lateral">
          <section className="panel-card panel-card__body">
            <Photo
              src={original?.foto ?? ""}
              alt={datos.nombre || "Plato"}
              label={datos.nombre || COPY_PLATO.foto}
              className="panel-plato__foto"
            />
            <Button
              variante="secondary"
              type="button"
              className="btn-block-brand"
              disabled
              title="La carga de fotos llega con el backend"
            >
              {COPY_PLATO.cambiarFoto}
            </Button>
          </section>

          <section className="panel-card panel-card__body">
            <p className="panel-resumen__titulo">{COPY_PLATO.vistaPrevia}</p>
            <article className="panel-plato__previa">
              <Photo
                src={original?.foto ?? ""}
                alt={datos.nombre || "Plato"}
                label={datos.nombre || "Plato"}
                className="panel-plato__previa-foto"
              />
              <div>
                <p className="panel-carta__nombre">{datos.nombre || "Nombre del plato"}</p>
                <p className="panel-carta__descripcion">
                  {datos.descripcion || "Descripción del plato"}
                </p>
              </div>
              <div className="panel-plato__previa-precio">
                <span className="panel-carta__precio">
                  {precioCarta(datos.precio || 0)}
                </span>
                <Badge tono={datos.disponible ? "success" : "danger"}>
                  {datos.disponible ? "Disponible" : "Agotado"}
                </Badge>
              </div>
            </article>
          </section>

          <section className="panel-card panel-card__body">
            <p className="panel-resumen__titulo">{COPY_PLATO.reglas}</p>
            <ul className="panel-nota-lista">
              {COPY_PLATO.reglasLista.map((regla) => (
                <li key={regla}>{regla}</li>
              ))}
            </ul>
          </section>

          <p className="panel-form__nota">
            <Icon name="info" size={14} /> Los cambios se ven en la carta pública
            y en la preorden del cliente.
          </p>
        </aside>
      </div>
    </>
  );
};
