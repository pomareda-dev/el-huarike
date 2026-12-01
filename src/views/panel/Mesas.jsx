import { useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { ModalPanel, PanelEncabezado, Switch } from "@/components/panel";
import { Badge, Button, Campo, Chip, EmptyState, ToastBrand } from "@/components/ui";
import { COPY_MESAS, COPY_NUEVA_RESERVA } from "@/content/panel";
import { CAPACIDAD_MAXIMA, CAPACIDAD_MINIMA, ZONAS } from "@/lib/mesas";

import {
  activarMesaPanel,
  borrarMesaPanel,
  crearMesaPanel,
  desactivarMesaPanel,
  editarMesaPanel,
  tokenPanel,
} from "./api";
import { useRecursoPanel } from "./useRecursoPanel";

const ZONAS_FILTRO = ["Todas", ...ZONAS];

/**
 * Gestión de mesas del salón, contra `/panel/mesas`.
 *
 * El servidor es dueño de las reglas: asigna el número de la mesa nueva,
 * valida zona/capacidad (422) y rechaza borrar una mesa con reservas
 * activas (409 con su motivo). La vista pinta `mesas` y `asientos_activos`
 * y ofrece reintentar si la carga falla; el resumen no se calcula acá.
 * El indicador de ocupación es render puro del campo `ocupacion` que el
 * servidor envía por mesa: ninguna regla de ocupación vive en el cliente.
 */
export const Mesas = () => {
  const ubicacion = useLocation();
  const navegar = useNavigate();
  const [zona, setZona] = useState("Todas");
  const [modal, setModal] = useState(null);
  const [formulario, setFormulario] = useState({
    zona: ZONAS[0],
    capacidad: 2,
  });
  const [errores, setErrores] = useState({});
  const [aviso, setAviso] = useState(null);
  const [borrando, setBorrando] = useState(false);
  const [errorBorrado, setErrorBorrado] = useState(null);

  const { cargando, datos, error, recargar } = useRecursoPanel("panel/mesas", {
    alSinSesion: () =>
      navegar("/login", {
        state: { desde: `${ubicacion.pathname}${ubicacion.search}` },
      }),
  });

  const mesas = useMemo(() => datos?.mesas ?? [], [datos]);
  const asientos = datos?.asientos_activos ?? 0;
  const inactivas = mesas.filter((mesa) => mesa.activa === false).length;
  const visibles = useMemo(
    () => (zona === "Todas" ? mesas : mesas.filter((mesa) => mesa.zona === zona)),
    [mesas, zona],
  );

  const abrirCrear = () => {
    setFormulario({ zona: ZONAS[0], capacidad: 2 });
    setErrores({});
    setModal({ tipo: "crear" });
  };

  const abrirEditar = (mesa) => {
    setFormulario({ zona: mesa.zona, capacidad: mesa.capacidad });
    setErrores({});
    setModal({ tipo: "editar", mesa });
  };

  const abrirBorrar = (mesa) => {
    setErrorBorrado(null);
    setModal({ tipo: "borrar", mesa });
  };

  const cerrar = () => {
    setModal(null);
    setErrores({});
  };

  // El 422 llega con errors por campo; el resto se cuenta como aviso.
  const falloDe = (fallo) =>
    fallo instanceof Error && typeof fallo.errors === "object" && fallo.errors !== null
      ? Object.fromEntries(
          Object.entries(fallo.errors).map(([campo, mensajes]) => [
            campo,
            Array.isArray(mensajes) ? mensajes[0] : mensajes,
          ]),
        )
      : null;

  const guardar = async (evento) => {
    evento.preventDefault();
    setErrores({});
    try {
      const cuerpo = {
        zona: formulario.zona,
        capacidad: Number(formulario.capacidad),
      };
      if (modal.tipo === "crear") {
        await crearMesaPanel(tokenPanel(), cuerpo);
        setAviso(COPY_MESAS.exitoCrear);
      } else {
        await editarMesaPanel(tokenPanel(), modal.mesa.id, cuerpo);
        setAviso(COPY_MESAS.exitoEditar);
      }
      cerrar();
      await recargar();
    } catch (fallo) {
      const porCampo = falloDe(fallo);
      if (porCampo) {
        setErrores(porCampo);
        return;
      }
      cerrar();
      setAviso({ titulo: fallo.message, tono: "danger" });
    }
  };

  const alternar = async (mesa, activa) => {
    try {
      await (activa ? activarMesaPanel : desactivarMesaPanel)(
        tokenPanel(),
        mesa.id,
      );
      setAviso(COPY_MESAS.exitoEstado);
      await recargar();
    } catch (fallo) {
      setAviso({ titulo: fallo.message, tono: "danger" });
    }
  };

  const borrar = async () => {
    setBorrando(true);
    setErrorBorrado(null);
    try {
      await borrarMesaPanel(tokenPanel(), modal.mesa.id);
      setAviso(COPY_MESAS.exitoBorrar);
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
      <PanelEncabezado
        titulo={COPY_MESAS.titulo}
        subtitulo={COPY_MESAS.resumen(mesas.length, asientos, inactivas)}
        acciones={
          <Button variante="primary" type="button" onClick={abrirCrear}>
            {COPY_MESAS.agregar}
          </Button>
        }
      />

      {cargando && !datos ? (
        <section className="panel-mesas-cargando" role="status">
          <span className="panel-sr-only">{COPY_MESAS.cargando}</span>
          {Array.from({ length: 8 }).map((_, indice) => (
            <span key={indice} className="panel-skeleton panel-mesa__skeleton" />
          ))}
        </section>
      ) : error ? (
        <div className="panel-vacio">
          <EmptyState
            icono="alert"
            titulo={COPY_MESAS.errorTitulo}
            mensaje={COPY_MESAS.errorTexto}
            accion={
              <Button variante="primary" type="button" onClick={() => recargar()}>
                {COPY_MESAS.reintentar}
              </Button>
            }
          />
        </div>
      ) : mesas.length === 0 ? (
        <div className="panel-vacio">
          <EmptyState
            icono="grid"
            titulo={COPY_MESAS.vacioTitulo}
            mensaje={COPY_MESAS.vacioTexto}
            accion={
              <Button variante="primary" type="button" onClick={abrirCrear}>
                {COPY_MESAS.agregar}
              </Button>
            }
          />
        </div>
      ) : (
        <>
          <section className="panel-card panel-filtros" aria-label="Filtros de mesas">
            <div className="panel-filtros__fila">
              <span className="panel-filtros__label">{COPY_MESAS.zona}</span>
              <div className="panel-chips">
                {ZONAS_FILTRO.map((opcion) => (
                  <Chip
                    key={opcion}
                    activo={zona === opcion}
                    onClick={() => setZona(opcion)}
                  >
                    {opcion}
                  </Chip>
                ))}
              </div>
            </div>
            <p className="panel-section-subtitle">
              {COPY_MESAS.contador(visibles.length, mesas.length)}
            </p>
          </section>

          <div className="panel-grid panel-grid--4 panel-mesas">
            {visibles.map((mesa) => (
              <article className="panel-card panel-mesa" key={mesa.id}>
                <div className="panel-mesa__head">
                  <h2 className="panel-section-title">Mesa {mesa.numero}</h2>
                  <Badge tono={mesa.activa === false ? "neutral" : "success"}>
                    {mesa.activa === false ? COPY_MESAS.inactiva : COPY_MESAS.activa}
                  </Badge>
                </div>
                <p className="panel-section-subtitle">
                  {mesa.zona} · {mesa.capacidad} asientos
                </p>
                {mesa.ocupacion?.ocupada ? (
                  <p className="panel-mesa__estado">
                    {COPY_MESAS.ocupada(mesa.ocupacion.libre_a)}
                  </p>
                ) : mesa.ocupacion?.proxima_reserva ? (
                  <p className="panel-mesa__estado">
                    {COPY_MESAS.proxima(mesa.ocupacion.proxima_reserva)}
                  </p>
                ) : null}
                <div className="panel-mesa__switch">
                  <Switch
                    id={`mesa-${mesa.id}`}
                    checked={mesa.activa !== false}
                    onChange={(valor) => alternar(mesa, valor)}
                    label={
                      mesa.activa === false
                        ? COPY_MESAS.noRecibe
                        : COPY_MESAS.recibe
                    }
                    ariaLabel={`Recibe reservas de la mesa ${mesa.numero}`}
                  />
                  <Button
                    variante="ghost"
                    tamano="sm"
                    type="button"
                    onClick={() => abrirEditar(mesa)}
                  >
                    {COPY_MESAS.editar}
                  </Button>
                  <Button
                    variante="ghost"
                    tamano="sm"
                    type="button"
                    onClick={() => abrirBorrar(mesa)}
                  >
                    {COPY_MESAS.borrar}
                  </Button>
                </div>
              </article>
            ))}
          </div>

          {visibles.length === 0 ? (
            <div className="panel-vacio">
              <EmptyState icono="grid" titulo={COPY_MESAS.vacioZona} />
            </div>
          ) : null}
        </>
      )}

      {modal?.tipo === "crear" || modal?.tipo === "editar" ? (
        <ModalPanel
          abierto
          titulo={
            modal.tipo === "crear"
              ? COPY_MESAS.agregar
              : `Editar mesa ${modal.mesa.numero}`
          }
          onClose={cerrar}
          acciones={
            <>
              <Button variante="secondary" type="button" onClick={cerrar}>
                {COPY_NUEVA_RESERVA.cancelar}
              </Button>
              <Button
                variante="primary"
                type="button"
                onClick={(evento) => guardar(evento)}
              >
                {modal.tipo === "crear" ? COPY_MESAS.crear : COPY_MESAS.guardar}
              </Button>
            </>
          }
        >
          <form id="form-mesa" className="panel-form" onSubmit={guardar} noValidate>
            <Campo
              id="mesa-zona"
              label={COPY_MESAS.zonaCampo}
              select
              value={formulario.zona}
              onChange={(evento) =>
                setFormulario({ ...formulario, zona: evento.target.value })
              }
            >
              {ZONAS.map((opcion) => (
                <option key={opcion} value={opcion}>
                  {opcion}
                </option>
              ))}
            </Campo>
            <Campo
              id="mesa-capacidad"
              label={COPY_MESAS.capacidad}
              ayuda={COPY_MESAS.capacidadAyuda}
              error={errores.capacidad}
              type="number"
              min={CAPACIDAD_MINIMA}
              max={CAPACIDAD_MAXIMA}
              value={formulario.capacidad}
              onChange={(evento) =>
                setFormulario({
                  ...formulario,
                  capacidad: evento.target.value,
                })
              }
            />
          </form>
        </ModalPanel>
      ) : null}

      {modal?.tipo === "borrar" ? (
        <ModalPanel
          abierto
          tono="peligro"
          titulo={COPY_MESAS.confirmarBorrar(modal.mesa.numero)}
          onClose={cerrar}
          acciones={
            <>
              <Button variante="secondary" type="button" onClick={cerrar}>
                {COPY_NUEVA_RESERVA.cancelar}
              </Button>
              <Button
                variante="primary"
                type="button"
                disabled={borrando}
                onClick={borrar}
              >
                {COPY_MESAS.borrarConfirmar}
              </Button>
            </>
          }
        >
          <p className="text-body">{COPY_MESAS.borrarTexto}</p>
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
