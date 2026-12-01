import { useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";

import {
  ModalPanel,
  PanelEncabezado,
  PanelMigas,
  Switch,
} from "@/components/panel";
import {
  Badge,
  Button,
  Campo,
  EmptyState,
  Icon,
  Photo,
  ToastBrand,
} from "@/components/ui";
import { COPY_PLATO } from "@/content/panel";
import { precioCarta } from "@/lib/carta";
import { fotoUrl } from "@/services/foto";

import {
  borrarPlatoPanel,
  crearPlatoPanel,
  editarPlatoPanel,
  subirFotoPlatoPanel,
  tokenPanel,
} from "./api";
import { useRecursoPanel } from "./useRecursoPanel";

// Deuda de copy: `COPY_PLATO` no trae los textos del flag `destacado` todavía
// (`src/content/panel.js` está fuera de la superficie de este cambio).
const COPY_DESTACADO = {
  etiqueta: "Destacado",
  ayuda: "Aparece en la sección Especialidades del inicio",
};

/** Un 422 del servidor traducido a `{ campo: mensaje }` (o null si no lo es). */
const erroresPorCampo = (fallo) => {
  if (
    !(fallo instanceof Error) ||
    typeof fallo.errors !== "object" ||
    fallo.errors === null
  ) {
    return null;
  }
  // El formulario llama `categoriaId` a la columna `categoria_id` del API.
  return Object.fromEntries(
    Object.entries(fallo.errors).map(([campo, mensajes]) => [
      campo === "categoria_id" ? "categoriaId" : campo,
      Array.isArray(mensajes) ? mensajes[0] : mensajes,
    ]),
  );
};

const Migas = ({ nuevo }) => (
  <PanelMigas
    items={[
      { texto: "Carta", ruta: "/panel/carta" },
      { texto: nuevo ? "Nuevo plato" : "Editar plato" },
    ]}
  />
);

const Cargando = ({ nuevo }) => (
  <>
    <Migas nuevo={nuevo} />
    <section className="panel-plato-cargando" role="status">
      <span className="panel-sr-only">{COPY_PLATO.cargando}</span>
      {Array.from({ length: 4 }).map((_, indice) => (
        <span key={indice} className="panel-skeleton panel-plato__skeleton" />
      ))}
    </section>
  </>
);

/**
 * Alta, edición y borrado de un plato contra `/panel/platos`.
 *
 * La carta del servidor (`GET /panel/carta`) es la única fuente: el plato se
 * busca por su id numérico y el formulario manda `categoria_id` en el POST/PUT
 * (mover de categoría es un PUT más, no hay endpoint aparte). Las reglas
 * (`precio > 0`, nombre mínimo, etiquetas) las valida el servidor y el 422 se
 * pinta por campo; el resto de fallos se avisa con un toast.
 */
export const PlatoEditar = () => {
  const { platoId } = useParams();
  const nuevo = !platoId;
  const ubicacion = useLocation();
  const navegar = useNavigate();

  const {
    cargando,
    datos,
    error: errorCarga,
    recargar,
  } = useRecursoPanel("panel/carta", {
    alSinSesion: () =>
      navegar("/login", {
        state: { desde: `${ubicacion.pathname}${ubicacion.search}` },
      }),
  });

  const categorias = useMemo(() => datos?.categorias ?? [], [datos]);
  const original = useMemo(() => {
    if (nuevo) return null;
    return (
      categorias
        .flatMap((categoria) => categoria.platos)
        .find((plato) => plato.id === Number(platoId)) ?? null
    );
  }, [categorias, nuevo, platoId]);

  if (cargando && !datos) return <Cargando nuevo={nuevo} />;

  if (errorCarga) {
    return (
      <>
        <Migas nuevo={nuevo} />
        <div className="panel-vacio">
          <EmptyState
            icono="alert"
            titulo={COPY_PLATO.errorTitulo}
            mensaje={COPY_PLATO.errorTexto}
            accion={
              <Button variante="primary" type="button" onClick={() => recargar()}>
                {COPY_PLATO.reintentar}
              </Button>
            }
          />
        </div>
      </>
    );
  }

  // El plato se busca recién cuando la carta llegó: antes no se puede afirmar
  // que no exista.
  if (!nuevo && !original) {
    return (
      <>
        <Migas nuevo={nuevo} />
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

  return (
    <FormularioPlato
      key={nuevo ? "nuevo" : original.id}
      nuevo={nuevo}
      original={original}
      categorias={categorias}
    />
  );
};

/** Formulario ya precargado con la carta del servidor (o vacío si es alta). */
const FormularioPlato = ({ nuevo, original, categorias }) => {
  const navegar = useNavigate();
  const [datos, setDatos] = useState(() => ({
    nombre: original?.nombre ?? "",
    categoriaId: original?.categoria_id ?? categorias[0]?.id ?? "",
    precio: original ? String(original.precio) : "",
    descripcion: original?.descripcion ?? "",
    disponible: original?.disponible !== false,
    destacado: original?.destacado === true,
  }));
  const [errores, setErrores] = useState({});
  const [aviso, setAviso] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const [confirmarBorrado, setConfirmarBorrado] = useState(false);
  const [borrando, setBorrando] = useState(false);
  const [errorBorrado, setErrorBorrado] = useState(null);
  const [foto, setFoto] = useState(original?.foto ?? "");
  const [subiendoFoto, setSubiendoFoto] = useState(false);
  const [errorFoto, setErrorFoto] = useState(null);

  const nombreRef = useRef(null);
  const precioRef = useRef(null);
  const categoriaRef = useRef(null);
  const archivoRef = useRef(null);

  const cambiar = (campo) => (evento) =>
    setDatos({ ...datos, [campo]: evento.target.value });

  // La foto se sube apenas se elige el archivo: el servidor es el único que
  // valida tipo y tamaño (422), y su mensaje se pinta tal cual bajo el botón.
  const subirFoto = async (archivo) => {
    setSubiendoFoto(true);
    setErrorFoto(null);
    try {
      const respuesta = await subirFotoPlatoPanel(
        tokenPanel(),
        original.id,
        archivo,
      );
      setFoto(respuesta.foto ?? "");
      setAviso(COPY_PLATO.exitoFoto);
    } catch (fallo) {
      setErrorFoto(fallo.message);
    } finally {
      setSubiendoFoto(false);
      // Permite volver a elegir el mismo archivo después de un error.
      if (archivoRef.current) archivoRef.current.value = "";
    }
  };

  const elegirFoto = (evento) => {
    const archivo = evento.target.files?.[0];
    if (archivo) void subirFoto(archivo);
  };

  const enviar = async (evento) => {
    evento.preventDefault();
    setErrores({});
    setGuardando(true);
    try {
      const cuerpo = {
        categoria_id: Number(datos.categoriaId),
        nombre: datos.nombre.trim(),
        precio: Number(datos.precio),
        descripcion: datos.descripcion.trim(),
        disponible: datos.disponible,
        destacado: datos.destacado,
      };
      if (nuevo) {
        await crearPlatoPanel(tokenPanel(), cuerpo);
      } else {
        // El PUT exige las etiquetas vigentes: se conservan las del servidor.
        // La posición del destacado también se reenvía: el checkbox solo
        // prende/apaga el flag, no reordena las Especialidades del inicio.
        await editarPlatoPanel(tokenPanel(), original.id, {
          ...cuerpo,
          etiquetas: original.etiquetas ?? [],
          destacado_posicion: original.destacado_posicion ?? null,
        });
      }
      navegar("/panel/carta");
    } catch (fallo) {
      const porCampo = erroresPorCampo(fallo);
      if (porCampo) {
        setErrores(porCampo);
        const refs = {
          nombre: nombreRef,
          precio: precioRef,
          categoriaId: categoriaRef,
        };
        refs[Object.keys(porCampo)[0]]?.current?.focus();
        return;
      }
      setAviso({ titulo: fallo.message, tono: "danger" });
    } finally {
      setGuardando(false);
    }
  };

  const borrar = async () => {
    setBorrando(true);
    setErrorBorrado(null);
    try {
      await borrarPlatoPanel(tokenPanel(), original.id);
      setAviso(COPY_PLATO.exitoBorrar);
      setConfirmarBorrado(false);
      navegar("/panel/carta");
    } catch (fallo) {
      // El error del servidor se muestra tal cual dentro del diálogo.
      setErrorBorrado(fallo.message);
    } finally {
      setBorrando(false);
    }
  };

  return (
    <>
      <Migas nuevo={nuevo} />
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
                onChange={(valor) => setDatos({ ...datos, disponible: valor })}
                label={COPY_PLATO.disponible}
                ariaLabel={COPY_PLATO.disponible}
              />
              <p className="field__hint">{COPY_PLATO.disponibleAyuda}</p>
            </div>

            <div className="panel-plato__disponible">
              <Switch
                id="plato-destacado"
                checked={datos.destacado}
                onChange={(valor) => setDatos({ ...datos, destacado: valor })}
                label={COPY_DESTACADO.etiqueta}
                ariaLabel={COPY_DESTACADO.etiqueta}
              />
              <p className="field__hint">{COPY_DESTACADO.ayuda}</p>
            </div>

            <div className="panel-form__actions">
              {nuevo ? null : (
                <Button
                  variante="ghost"
                  type="button"
                  onClick={() => {
                    setErrorBorrado(null);
                    setConfirmarBorrado(true);
                  }}
                >
                  {COPY_PLATO.borrar}
                </Button>
              )}
              <Button as={Link} to="/panel/carta" variante="ghost">
                {COPY_PLATO.cancelar}
              </Button>
              <Button variante="primary" type="submit" disabled={guardando}>
                {nuevo ? COPY_PLATO.crear : COPY_PLATO.guardar}
              </Button>
            </div>
          </form>
        </section>

        <aside className="panel-plato__lateral">
          <section className="panel-card panel-card__body">
            <Photo
              src={fotoUrl(foto)}
              alt={datos.nombre || "Plato"}
              label={datos.nombre || COPY_PLATO.foto}
              className="panel-plato__foto"
            />
            {nuevo ? null : (
              <>
                <input
                  ref={archivoRef}
                  id="plato-foto"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="panel-sr-only"
                  aria-label={COPY_PLATO.cambiarFoto}
                  onChange={elegirFoto}
                />
                <Button
                  variante="secondary"
                  type="button"
                  className="btn-block-brand"
                  disabled={subiendoFoto}
                  onClick={() => archivoRef.current?.click()}
                >
                  {subiendoFoto
                    ? COPY_PLATO.subiendoFoto
                    : COPY_PLATO.cambiarFoto}
                </Button>
                {errorFoto ? (
                  <p className="text-body-strong panel-foto-error" role="alert">
                    {errorFoto}
                  </p>
                ) : null}
              </>
            )}
          </section>

          <section className="panel-card panel-card__body">
            <p className="panel-resumen__titulo">{COPY_PLATO.vistaPrevia}</p>
            <article className="panel-plato__previa">
              <Photo
                src={fotoUrl(foto)}
                alt={datos.nombre || "Plato"}
                label={datos.nombre || "Plato"}
                className="panel-plato__previa-foto"
              />
              <div>
                <p className="panel-carta__nombre">
                  {datos.nombre || "Nombre del plato"}
                </p>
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

      {confirmarBorrado ? (
        <ModalPanel
          abierto
          tono="peligro"
          titulo={COPY_PLATO.confirmarBorrar(original.nombre)}
          onClose={() => setConfirmarBorrado(false)}
          acciones={
            <>
              <Button
                variante="secondary"
                type="button"
                onClick={() => setConfirmarBorrado(false)}
              >
                {COPY_PLATO.cancelar}
              </Button>
              <Button
                variante="primary"
                type="button"
                disabled={borrando}
                onClick={borrar}
              >
                {COPY_PLATO.borrarConfirmar}
              </Button>
            </>
          }
        >
          <p className="text-body">{COPY_PLATO.borrarTexto}</p>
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
