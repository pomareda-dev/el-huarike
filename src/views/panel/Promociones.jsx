import { useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { ModalPanel, PanelEncabezado, Switch } from "@/components/panel";
import {
  Badge,
  Button,
  Campo,
  EmptyState,
  Photo,
  ToastBrand,
} from "@/components/ui";
import { COPY_PROMOCIONES } from "@/content/panel";
import { fotoUrl } from "@/services/foto";

import {
  borrarPromocionPanel,
  crearPromocionPanel,
  editarPromocionPanel,
  subirFotoPromocionPanel,
  tokenPanel,
} from "./api";
import { useRecursoPanel } from "./useRecursoPanel";

const CATEGORIAS = Object.keys(COPY_PROMOCIONES.categorias);
const SIN_CONDICIONES = "";

// Deuda de copy: `COPY_PROMOCIONES` no trae estos dos textos todavía
// (`src/content/panel.js` está fuera de la superficie de este cambio).
const COPY_FOTO = {
  subiendo: "Subiendo…",
  actualizada: "Foto actualizada",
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
  return Object.fromEntries(
    Object.entries(fallo.errors).map(([campo, mensajes]) => [
      campo,
      Array.isArray(mensajes) ? mensajes[0] : mensajes,
    ]),
  );
};

/**
 * Cuerpo del PUT con todos los campos que exige el contrato.
 *
 * El contrato marca `nombre`, `vigencia`, `categoria`, `codigo` y
 * `precio_texto` como obligatorios también al editar, así que destacar o
 * activar/desactivar reenvía la promoción tal como la devolvió el servidor y
 * solo cambia la bandera elegida.
 */
const cuerpoPromocion = (promocion, cambios = {}) => ({
  nombre: promocion.nombre,
  vigencia: promocion.vigencia,
  categoria: promocion.categoria,
  condiciones: promocion.condiciones ?? [],
  codigo: promocion.codigo,
  precio_texto: promocion.precio_texto,
  destacada: Boolean(promocion.destacada),
  activa: promocion.activa !== false,
  ...cambios,
});

/** Textarea de condiciones: una condición por línea, sin líneas vacías. */
const condicionesEnLineas = (texto) =>
  String(texto ?? "")
    .split("\n")
    .map((linea) => linea.trim())
    .filter(Boolean);

const formularioVacio = () => ({
  nombre: "",
  vigencia: "",
  categoria: CATEGORIAS[0],
  codigo: "",
  precio_texto: "",
  condiciones: SIN_CONDICIONES,
  destacada: false,
});

/**
 * Promociones del sitio público contra `/panel/promociones`.
 *
 * El listado (`{ promociones }`) lo devuelve el servidor, incluidas las
 * inactivas, y el slug lo deriva él del nombre. Las reglas (campos
 * obligatorios, categoría válida, tipo y tamaño de la foto) son del servidor:
 * el 422 se pinta por campo y el resto se avisa con un toast. La foto se sube
 * en multipart con el campo `foto`, así que solo está disponible cuando la
 * promoción ya existe.
 */
export const Promociones = () => {
  const ubicacion = useLocation();
  const navegar = useNavigate();
  const [modal, setModal] = useState(null);
  const [formulario, setFormulario] = useState(formularioVacio);
  const [errores, setErrores] = useState({});
  const [guardando, setGuardando] = useState(false);
  const [aviso, setAviso] = useState(null);
  const [borrando, setBorrando] = useState(false);
  const [errorBorrado, setErrorBorrado] = useState(null);
  const [foto, setFoto] = useState("");
  const [subiendoFoto, setSubiendoFoto] = useState(false);
  const [errorFoto, setErrorFoto] = useState(null);
  const archivoRef = useRef(null);

  const {
    cargando,
    datos,
    error: errorCarga,
    recargar,
  } = useRecursoPanel("panel/promociones", {
    alSinSesion: () =>
      navegar("/login", {
        state: { desde: `${ubicacion.pathname}${ubicacion.search}` },
      }),
  });

  const promociones = useMemo(() => datos?.promociones ?? [], [datos]);

  const abrirCrear = () => {
    setFormulario(formularioVacio());
    setErrores({});
    setFoto("");
    setErrorFoto(null);
    setModal({ tipo: "crear" });
  };

  const abrirEditar = (promocion) => {
    setFormulario({
      nombre: promocion.nombre ?? "",
      vigencia: promocion.vigencia ?? "",
      categoria: promocion.categoria ?? CATEGORIAS[0],
      codigo: promocion.codigo ?? "",
      precio_texto: promocion.precio_texto ?? "",
      condiciones: (promocion.condiciones ?? []).join("\n"),
      destacada: Boolean(promocion.destacada),
    });
    setErrores({});
    setFoto(promocion.foto ?? "");
    setErrorFoto(null);
    setModal({ tipo: "editar", promocion });
  };

  const abrirBorrar = (promocion) => {
    setErrorBorrado(null);
    setModal({ tipo: "borrar", promocion });
  };

  const cerrar = () => {
    setModal(null);
    setErrores({});
    setErrorFoto(null);
  };

  const guardar = async (evento) => {
    evento?.preventDefault?.();
    setErrores({});
    setGuardando(true);
    try {
      const cuerpo = {
        nombre: formulario.nombre.trim(),
        vigencia: formulario.vigencia.trim(),
        categoria: formulario.categoria,
        condiciones: condicionesEnLineas(formulario.condiciones),
        codigo: formulario.codigo.trim(),
        precio_texto: formulario.precio_texto.trim(),
        destacada: formulario.destacada,
      };
      if (modal.tipo === "crear") {
        await crearPromocionPanel(tokenPanel(), cuerpo);
      } else {
        await editarPromocionPanel(tokenPanel(), modal.promocion.id, cuerpo);
      }
      setAviso(COPY_PROMOCIONES.form.exito);
      cerrar();
      await recargar();
    } catch (fallo) {
      const porCampo = erroresPorCampo(fallo);
      if (porCampo) {
        setErrores(porCampo);
        return;
      }
      cerrar();
      setAviso({ titulo: fallo.message, tono: "danger" });
    } finally {
      setGuardando(false);
    }
  };

  // Activar/desactivar es un PUT más: el contrato pide el cuerpo completo.
  const alternar = async (promocion, activa) => {
    try {
      await editarPromocionPanel(
        tokenPanel(),
        promocion.id,
        cuerpoPromocion(promocion, { activa }),
      );
      await recargar();
    } catch (fallo) {
      setAviso({ titulo: fallo.message, tono: "danger" });
    }
  };

  const borrar = async () => {
    setBorrando(true);
    setErrorBorrado(null);
    try {
      await borrarPromocionPanel(tokenPanel(), modal.promocion.id);
      setAviso(COPY_PROMOCIONES.exitoBorrar);
      cerrar();
      await recargar();
    } catch (fallo) {
      // El error del servidor se muestra tal cual dentro del diálogo.
      setErrorBorrado(fallo.message);
    } finally {
      setBorrando(false);
    }
  };

  // La foto se sube apenas se elige el archivo: el servidor es el único que
  // valida tipo y tamaño (422), y su mensaje se pinta tal cual.
  const subirFoto = async (archivo) => {
    setSubiendoFoto(true);
    setErrorFoto(null);
    try {
      const respuesta = await subirFotoPromocionPanel(
        tokenPanel(),
        modal.promocion.id,
        archivo,
      );
      setFoto(respuesta.foto ?? "");
      setAviso(COPY_FOTO.actualizada);
      await recargar();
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

  const cambiar = (campo) => (evento) =>
    setFormulario({ ...formulario, [campo]: evento.target.value });

  return (
    <>
      <PanelEncabezado
        titulo={COPY_PROMOCIONES.titulo}
        subtitulo={COPY_PROMOCIONES.subtitulo}
        migas={null}
        acciones={
          <Button variante="primary" type="button" onClick={abrirCrear}>
            {COPY_PROMOCIONES.nueva}
          </Button>
        }
      />

      {cargando && !datos ? (
        <section className="panel-grid panel-grid--3" role="status">
          <span className="panel-sr-only">Cargando promociones…</span>
          {Array.from({ length: 6 }).map((_, indice) => (
            <span key={indice} className="panel-skeleton" />
          ))}
        </section>
      ) : errorCarga ? (
        <div className="panel-vacio">
          <EmptyState
            icono="alert"
            titulo={COPY_PROMOCIONES.errorTitulo}
            mensaje={COPY_PROMOCIONES.errorTexto}
            accion={
              <Button variante="primary" type="button" onClick={() => recargar()}>
                {COPY_PROMOCIONES.reintentar}
              </Button>
            }
          />
        </div>
      ) : promociones.length === 0 ? (
        <div className="panel-vacio">
          <EmptyState
            icono="star"
            titulo={COPY_PROMOCIONES.vacioTitulo}
            mensaje={COPY_PROMOCIONES.vacioTexto}
            accion={
              <Button variante="primary" type="button" onClick={abrirCrear}>
                {COPY_PROMOCIONES.nueva}
              </Button>
            }
          />
        </div>
      ) : (
        <div className="panel-grid panel-grid--3">
          {promociones.map((promocion) => (
            <article className="panel-card" key={promocion.id}>
              <div className="panel-card__body">
                <Photo
                  src={fotoUrl(promocion.foto)}
                  alt={promocion.nombre}
                  label={promocion.nombre}
                />
                <div className="panel-carta__grupo-head">
                  <h2 className="panel-section-title">{promocion.nombre}</h2>
                  {promocion.destacada ? (
                    <Badge tono="warning" icono="star">
                      {COPY_PROMOCIONES.destacada}
                    </Badge>
                  ) : null}
                </div>
                <p className="panel-section-subtitle">{promocion.vigencia}</p>
                <div className="panel-chips">
                  <Badge tono="info">
                    {COPY_PROMOCIONES.categorias[promocion.categoria] ??
                      promocion.categoria}
                  </Badge>
                  <span className="panel-carta__precio">
                    {promocion.precio_texto}
                  </span>
                </div>
                <p className="panel-section-subtitle">
                  {COPY_PROMOCIONES.codigo}: <strong>{promocion.codigo}</strong>
                </p>
                {promocion.condiciones?.length ? (
                  <div>
                    <p className="panel-section-subtitle">
                      {COPY_PROMOCIONES.condiciones}
                    </p>
                    <ul className="panel-nota-lista">
                      {promocion.condiciones.map((condicion) => (
                        <li key={condicion}>{condicion}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}
                <div className="panel-mesa__switch">
                  <Switch
                    id={`promocion-${promocion.id}`}
                    checked={promocion.activa !== false}
                    onChange={(valor) => alternar(promocion, valor)}
                    label={
                      promocion.activa === false
                        ? COPY_PROMOCIONES.inactiva
                        : COPY_PROMOCIONES.activa
                    }
                    ariaLabel={`Promoción ${promocion.nombre}`}
                  />
                  <Button
                    variante="ghost"
                    tamano="sm"
                    type="button"
                    onClick={() => abrirEditar(promocion)}
                  >
                    {COPY_PROMOCIONES.editar}
                  </Button>
                  <Button
                    variante="ghost"
                    tamano="sm"
                    type="button"
                    onClick={() => abrirBorrar(promocion)}
                  >
                    {COPY_PROMOCIONES.borrar}
                  </Button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {modal?.tipo === "crear" || modal?.tipo === "editar" ? (
        <ModalPanel
          abierto
          titulo={
            modal.tipo === "crear"
              ? COPY_PROMOCIONES.form.titulo
              : COPY_PROMOCIONES.form.tituloEditar
          }
          onClose={cerrar}
          acciones={
            <>
              <Button variante="secondary" type="button" onClick={cerrar}>
                {COPY_PROMOCIONES.form.cancelar}
              </Button>
              <Button
                variante="primary"
                type="button"
                disabled={guardando}
                onClick={guardar}
              >
                {COPY_PROMOCIONES.form.guardar}
              </Button>
            </>
          }
        >
          <form
            id="form-promocion"
            className="panel-form"
            onSubmit={guardar}
            noValidate
          >
            <div className="panel-form__grid">
              <Campo
                id="promocion-nombre"
                label={COPY_PROMOCIONES.form.nombre}
                error={errores.nombre}
                value={formulario.nombre}
                onChange={cambiar("nombre")}
                requerido
              />
              <Campo
                id="promocion-vigencia"
                label={COPY_PROMOCIONES.form.vigencia}
                error={errores.vigencia}
                value={formulario.vigencia}
                onChange={cambiar("vigencia")}
                requerido
              />
              <Campo
                id="promocion-categoria"
                label={COPY_PROMOCIONES.form.categoria}
                error={errores.categoria}
                select
                value={formulario.categoria}
                onChange={cambiar("categoria")}
                requerido
              >
                {CATEGORIAS.map((categoria) => (
                  <option key={categoria} value={categoria}>
                    {COPY_PROMOCIONES.categorias[categoria]}
                  </option>
                ))}
              </Campo>
              <Campo
                id="promocion-codigo"
                label={COPY_PROMOCIONES.form.codigo}
                error={errores.codigo}
                value={formulario.codigo}
                onChange={cambiar("codigo")}
                requerido
              />
              <Campo
                id="promocion-precio"
                label={COPY_PROMOCIONES.form.precio}
                error={errores.precio_texto}
                value={formulario.precio_texto}
                onChange={cambiar("precio_texto")}
                requerido
              />
              <div className="panel-form__full">
                <Campo
                  id="promocion-condiciones"
                  label={COPY_PROMOCIONES.form.condiciones}
                  multilinea
                  value={formulario.condiciones}
                  onChange={cambiar("condiciones")}
                />
              </div>
            </div>

            <div className="panel-plato__disponible">
              <Switch
                id="promocion-destacada"
                checked={formulario.destacada}
                onChange={(valor) =>
                  setFormulario({ ...formulario, destacada: valor })
                }
                label={COPY_PROMOCIONES.destacada}
                ariaLabel={COPY_PROMOCIONES.destacada}
              />
            </div>

            {modal.tipo === "editar" ? (
              <section>
                <p className="panel-form__legend">
                  {COPY_PROMOCIONES.cambiarFoto}
                </p>
                <Photo
                  src={fotoUrl(foto)}
                  alt={formulario.nombre || COPY_PROMOCIONES.titulo}
                  label={formulario.nombre || COPY_PROMOCIONES.titulo}
                  className="panel-plato__foto"
                />
                <input
                  ref={archivoRef}
                  id="promocion-foto"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="panel-sr-only"
                  aria-label={COPY_PROMOCIONES.cambiarFoto}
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
                    ? COPY_FOTO.subiendo
                    : COPY_PROMOCIONES.cambiarFoto}
                </Button>
                <p className="field__hint">{COPY_PROMOCIONES.fotoAyuda}</p>
                {errorFoto ? (
                  <p className="text-body-strong panel-foto-error" role="alert">
                    {errorFoto}
                  </p>
                ) : null}
              </section>
            ) : null}
          </form>
        </ModalPanel>
      ) : null}

      {modal?.tipo === "borrar" ? (
        <ModalPanel
          abierto
          tono="peligro"
          titulo={`¿Borrar «${modal.promocion.nombre}»?`}
          onClose={cerrar}
          acciones={
            <>
              <Button variante="secondary" type="button" onClick={cerrar}>
                {COPY_PROMOCIONES.form.cancelar}
              </Button>
              <Button
                variante="primary"
                type="button"
                disabled={borrando}
                onClick={borrar}
              >
                {COPY_PROMOCIONES.borrarConfirmar}
              </Button>
            </>
          }
        >
          <p className="text-body">{COPY_PROMOCIONES.borrarTexto}</p>
          {errorBorrado ? (
            <p className="text-body-strong panel-borrado-error">
              {errorBorrado}
            </p>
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
