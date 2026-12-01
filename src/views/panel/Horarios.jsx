import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { ModalPanel, PanelEncabezado, Switch } from "@/components/panel";
import {
  Badge,
  Button,
  Campo,
  Chip,
  EmptyState,
  ToastBrand,
} from "@/components/ui";
import { COPY_HORARIOS } from "@/content/panel";

import {
  borrarHorarioPanel,
  borrarTurnoPanel,
  crearHorarioPanel,
  crearTurnoPanel,
  editarHorarioPanel,
  editarTurnoPanel,
  tokenPanel,
} from "./api";
import { useRecursoPanel } from "./useRecursoPanel";

// COPY_HORARIOS todavía no trae las etiquetas de acción ni los textos de
// borrado; se escriben acá y quedan como deuda de copy (src/content/panel.js
// no se toca en esta tarea).
const TEXTOS = {
  editar: "Editar",
  borrar: "Borrar",
  acciones: "Acciones",
  franja: "Franja",
  horario: "Horario",
  turno: "Turno",
  confirmarFranja: (nombre) => `¿Borrar la franja ${nombre}?`,
  confirmarTurno: (nombre) => `¿Borrar el turno ${nombre}?`,
  borrarFranja: "Borrar franja",
  borrarTurno: "Borrar turno",
  borrarFranjaTexto:
    "Solo se puede borrar una franja sin reservas futuras. Si tiene reservas, desactívala.",
  borrarTurnoTexto:
    "Solo se puede borrar un turno sin reservas futuras. Si tiene reservas, desactívalo.",
  exitoBorrarFranja: "Franja eliminada",
  exitoBorrarTurno: "Turno eliminado",
  exitoEstadoFranja: "Franja actualizada",
  exitoEstadoTurno: "Turno actualizado",
};

const DIAS = COPY_HORARIOS.dias.map((corto, indice) => ({
  id: indice,
  corto,
  largo: COPY_HORARIOS.diasLargo[indice],
}));

const FRANJA_NUEVA = { nombre: "", dias: [], abre: "12:00", cierra: "16:00" };
const TURNO_NUEVO = { id: "", nombre: "", slots: "" };

/** Días de la franja con las etiquetas cortas del copy (`0` = domingo). */
const textoDias = (franja) =>
  (franja.dias ?? []).map((dia) => COPY_HORARIOS.dias[dia] ?? dia).join(" ");

const textoSlots = (turno) => (turno.slots ?? []).join(", ");

/** "12:00, 12:30 13:00" → ["12:00", "12:30", "13:00"]. Sin reglas propias: el
 * servidor decide si están ordenados, repetidos o mal formados y responde 422. */
const aSlots = (texto) =>
  String(texto)
    .split(/[\s,]+/)
    .map((slot) => slot.trim())
    .filter(Boolean);

/** Esqueleto de la sección mientras llega la primera respuesta. */
const CargandoSeccion = ({ etiqueta }) => (
  <div className="panel-reservas__cargando" role="status">
    <span className="panel-sr-only">{etiqueta}</span>
    {Array.from({ length: 3 }).map((_, indice) => (
      <span key={indice} className="panel-skeleton panel-reservas__skeleton" />
    ))}
  </div>
);

/** Error de carga de una sección, con reintentar contra su propio recurso. */
const ErrorSeccion = ({ onReintentar }) => (
  <div className="panel-vacio">
    <EmptyState
      icono="alert"
      titulo={COPY_HORARIOS.errorTitulo}
      mensaje={COPY_HORARIOS.errorTexto}
      accion={
        <Button variante="primary" type="button" onClick={onReintentar}>
          {COPY_HORARIOS.reintentar}
        </Button>
      }
    />
  </div>
);

/** 422 del servidor → `{ campo: mensaje }`, igual que en Mesas. */
const erroresDeCampo = (fallo) =>
  fallo instanceof Error && typeof fallo.errors === "object" && fallo.errors !== null
    ? Object.fromEntries(
        Object.entries(fallo.errors).map(([campo, mensajes]) => [
          campo,
          Array.isArray(mensajes) ? mensajes[0] : mensajes,
        ]),
      )
    : null;

/**
 * Franjas de atención (`GET/POST/PUT/DELETE /panel/horarios**`) y turnos de
 * reserva (`GET/POST/PUT/DELETE /panel/turnos**`) en una sola pantalla.
 *
 * El servidor es el dueño de las reglas: valida días, horas y slots (422 por
 * campo) y rechaza borrar una franja o un turno con reservas futuras con un
 * 409 cuyo mensaje se muestra tal cual. La vista solo pinta lo que recibe y
 * refresca cada listado después de cada mutación.
 */
export const Horarios = () => {
  const ubicacion = useLocation();
  const navegar = useNavigate();
  const [modal, setModal] = useState(null);
  const [formFranja, setFormFranja] = useState(FRANJA_NUEVA);
  const [erroresFranja, setErroresFranja] = useState({});
  const [formTurno, setFormTurno] = useState(TURNO_NUEVO);
  const [erroresTurno, setErroresTurno] = useState({});
  const [borrando, setBorrando] = useState(false);
  const [errorBorrado, setErrorBorrado] = useState(null);
  const [aviso, setAviso] = useState(null);

  const alSinSesion = () =>
    navegar("/login", {
      state: { desde: `${ubicacion.pathname}${ubicacion.search}` },
    });

  const {
    cargando: cargandoFranjas,
    datos: datosFranjas,
    error: errorFranjas,
    recargar: recargarFranjas,
  } = useRecursoPanel("panel/horarios", { alSinSesion });

  const {
    cargando: cargandoTurnos,
    datos: datosTurnos,
    error: errorTurnos,
    recargar: recargarTurnos,
  } = useRecursoPanel("panel/turnos", { alSinSesion });

  const franjas = datosFranjas?.horarios ?? [];
  const turnos = datosTurnos?.turnos ?? [];

  const cerrar = () => {
    setModal(null);
    setErroresFranja({});
    setErroresTurno({});
  };

  const abrirCrearFranja = () => {
    setFormFranja({ ...FRANJA_NUEVA, dias: [] });
    setErroresFranja({});
    setModal({ recurso: "franja", tipo: "crear" });
  };

  const abrirEditarFranja = (franja) => {
    setFormFranja({
      nombre: franja.nombre,
      dias: [...(franja.dias ?? [])],
      abre: franja.abre,
      cierra: franja.cierra,
    });
    setErroresFranja({});
    setModal({ recurso: "franja", tipo: "editar", item: franja });
  };

  const abrirBorrarFranja = (franja) => {
    setErrorBorrado(null);
    setModal({ recurso: "franja", tipo: "borrar", item: franja });
  };

  const abrirCrearTurno = () => {
    setFormTurno(TURNO_NUEVO);
    setErroresTurno({});
    setModal({ recurso: "turno", tipo: "crear" });
  };

  const abrirEditarTurno = (turno) => {
    setFormTurno({
      id: turno.id,
      nombre: turno.nombre,
      slots: textoSlots(turno),
    });
    setErroresTurno({});
    setModal({ recurso: "turno", tipo: "editar", item: turno });
  };

  const abrirBorrarTurno = (turno) => {
    setErrorBorrado(null);
    setModal({ recurso: "turno", tipo: "borrar", item: turno });
  };

  const alternarDia = (dia) =>
    setFormFranja((anterior) => ({
      ...anterior,
      dias: anterior.dias.includes(dia)
        ? anterior.dias.filter((candidato) => candidato !== dia)
        : [...anterior.dias, dia].sort((uno, otro) => uno - otro),
    }));

  const guardarFranja = async (evento) => {
    evento.preventDefault();
    setErroresFranja({});
    const cuerpo = {
      nombre: formFranja.nombre.trim(),
      dias: formFranja.dias,
      abre: formFranja.abre,
      cierra: formFranja.cierra,
    };
    try {
      if (modal.tipo === "crear") {
        await crearHorarioPanel(tokenPanel(), cuerpo);
      } else {
        await editarHorarioPanel(tokenPanel(), modal.item.id, {
          ...cuerpo,
          activa: modal.item.activa !== false,
        });
      }
      setAviso(COPY_HORARIOS.formFranja.exito);
      cerrar();
      await recargarFranjas();
    } catch (fallo) {
      const porCampo = erroresDeCampo(fallo);
      if (porCampo) {
        setErroresFranja(porCampo);
        return;
      }
      cerrar();
      setAviso({ titulo: fallo.message, tono: "danger" });
    }
  };

  const guardarTurno = async (evento) => {
    evento.preventDefault();
    setErroresTurno({});
    const cuerpo = {
      nombre: formTurno.nombre.trim(),
      slots: aSlots(formTurno.slots),
    };
    try {
      if (modal.tipo === "crear") {
        await crearTurnoPanel(tokenPanel(), { ...cuerpo, id: formTurno.id.trim() });
      } else {
        await editarTurnoPanel(tokenPanel(), modal.item.id, {
          ...cuerpo,
          activa: modal.item.activa !== false,
        });
      }
      setAviso(COPY_HORARIOS.formTurno.exito);
      cerrar();
      await recargarTurnos();
    } catch (fallo) {
      const porCampo = erroresDeCampo(fallo);
      if (porCampo) {
        setErroresTurno(porCampo);
        return;
      }
      cerrar();
      setAviso({ titulo: fallo.message, tono: "danger" });
    }
  };

  const alternarFranja = async (franja, activa) => {
    try {
      await editarHorarioPanel(tokenPanel(), franja.id, {
        nombre: franja.nombre,
        dias: franja.dias ?? [],
        abre: franja.abre,
        cierra: franja.cierra,
        activa,
      });
      setAviso(TEXTOS.exitoEstadoFranja);
      await recargarFranjas();
    } catch (fallo) {
      setAviso({ titulo: fallo.message, tono: "danger" });
    }
  };

  const alternarTurno = async (turno, activa) => {
    try {
      await editarTurnoPanel(tokenPanel(), turno.id, {
        nombre: turno.nombre,
        slots: turno.slots ?? [],
        activa,
      });
      setAviso(TEXTOS.exitoEstadoTurno);
      await recargarTurnos();
    } catch (fallo) {
      setAviso({ titulo: fallo.message, tono: "danger" });
    }
  };

  const borrar = async () => {
    const { recurso, item } = modal;
    setBorrando(true);
    setErrorBorrado(null);
    try {
      if (recurso === "franja") {
        await borrarHorarioPanel(tokenPanel(), item.id);
        setAviso(TEXTOS.exitoBorrarFranja);
      } else {
        await borrarTurnoPanel(tokenPanel(), item.id);
        setAviso(TEXTOS.exitoBorrarTurno);
      }
      cerrar();
      await (recurso === "franja" ? recargarFranjas() : recargarTurnos());
    } catch (fallo) {
      // El 409 del servidor se muestra tal cual dentro del diálogo.
      setErrorBorrado(fallo.message);
    } finally {
      setBorrando(false);
    }
  };

  const esFranja = modal?.recurso === "franja";

  const seccionFranjas = () => {
    if (cargandoFranjas && !datosFranjas) {
      return <CargandoSeccion etiqueta="Cargando franjas de atención" />;
    }
    if (errorFranjas) {
      return <ErrorSeccion onReintentar={() => recargarFranjas()} />;
    }
    if (franjas.length === 0) {
      return (
        <div className="panel-vacio">
          <EmptyState
            icono="clock"
            titulo={COPY_HORARIOS.franjaVacio}
            mensaje={COPY_HORARIOS.vacioTexto}
            accion={
              <Button variante="primary" type="button" onClick={abrirCrearFranja}>
                {COPY_HORARIOS.franjaNueva}
              </Button>
            }
          />
        </div>
      );
    }
    return (
      <div className="panel-tabla-envoltura">
        <table className="panel-tabla">
          <caption className="panel-sr-only">{COPY_HORARIOS.franjasTitulo}</caption>
          <thead>
            <tr>
              <th scope="col">{TEXTOS.franja}</th>
              <th scope="col">{COPY_HORARIOS.formFranja.dias}</th>
              <th scope="col">{TEXTOS.horario}</th>
              <th scope="col">{COPY_HORARIOS.activa}</th>
              <th scope="col">{TEXTOS.acciones}</th>
            </tr>
          </thead>
          <tbody>
            {franjas.map((franja) => (
              <tr key={franja.id}>
                <td>{franja.nombre}</td>
                <td>{textoDias(franja)}</td>
                <td>
                  <span className="panel-tabla__hora">
                    {`${franja.abre}–${franja.cierra}`}
                  </span>
                </td>
                <td>
                  <div className="panel-mesa__switch">
                    <Switch
                      id={`franja-${franja.id}`}
                      checked={franja.activa !== false}
                      onChange={(valor) => alternarFranja(franja, valor)}
                      ariaLabel={`Franja ${franja.nombre} activa`}
                    />
                    <Badge tono={franja.activa === false ? "neutral" : "success"}>
                      {franja.activa === false
                        ? COPY_HORARIOS.inactiva
                        : COPY_HORARIOS.activa}
                    </Badge>
                  </div>
                </td>
                <td>
                  <div className="panel-tabla__acciones">
                    <Button
                      variante="ghost"
                      tamano="sm"
                      type="button"
                      onClick={() => abrirEditarFranja(franja)}
                    >
                      {TEXTOS.editar}
                    </Button>
                    <Button
                      variante="ghost"
                      tamano="sm"
                      type="button"
                      onClick={() => abrirBorrarFranja(franja)}
                    >
                      {TEXTOS.borrar}
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  const seccionTurnos = () => {
    if (cargandoTurnos && !datosTurnos) {
      return <CargandoSeccion etiqueta="Cargando turnos de reserva" />;
    }
    if (errorTurnos) {
      return <ErrorSeccion onReintentar={() => recargarTurnos()} />;
    }
    if (turnos.length === 0) {
      return (
        <div className="panel-vacio">
          <EmptyState
            icono="clock"
            titulo={COPY_HORARIOS.turnoVacio}
            mensaje={COPY_HORARIOS.vacioTexto}
            accion={
              <Button variante="primary" type="button" onClick={abrirCrearTurno}>
                {COPY_HORARIOS.turnoNuevo}
              </Button>
            }
          />
        </div>
      );
    }
    return (
      <div className="panel-tabla-envoltura">
        <table className="panel-tabla">
          <caption className="panel-sr-only">{COPY_HORARIOS.turnosTitulo}</caption>
          <thead>
            <tr>
              <th scope="col">{TEXTOS.turno}</th>
              <th scope="col">{COPY_HORARIOS.formTurno.id}</th>
              <th scope="col">{COPY_HORARIOS.slots}</th>
              <th scope="col">{COPY_HORARIOS.activa}</th>
              <th scope="col">{TEXTOS.acciones}</th>
            </tr>
          </thead>
          <tbody>
            {turnos.map((turno) => (
              <tr key={turno.id}>
                <td>{turno.nombre}</td>
                <td>
                  <span className="panel-tabla__muted">{turno.id}</span>
                </td>
                <td>{textoSlots(turno)}</td>
                <td>
                  <div className="panel-mesa__switch">
                    <Switch
                      id={`turno-${turno.id}`}
                      checked={turno.activa !== false}
                      onChange={(valor) => alternarTurno(turno, valor)}
                      ariaLabel={`Turno ${turno.nombre} activo`}
                    />
                    <Badge tono={turno.activa === false ? "neutral" : "success"}>
                      {turno.activa === false
                        ? COPY_HORARIOS.inactiva
                        : COPY_HORARIOS.activa}
                    </Badge>
                  </div>
                </td>
                <td>
                  <div className="panel-tabla__acciones">
                    <Button
                      variante="ghost"
                      tamano="sm"
                      type="button"
                      onClick={() => abrirEditarTurno(turno)}
                    >
                      {TEXTOS.editar}
                    </Button>
                    <Button
                      variante="ghost"
                      tamano="sm"
                      type="button"
                      onClick={() => abrirBorrarTurno(turno)}
                    >
                      {TEXTOS.borrar}
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <>
      <PanelEncabezado
        titulo={COPY_HORARIOS.titulo}
        subtitulo={COPY_HORARIOS.subtitulo}
        migas={null}
      />

      <section className="panel-card" aria-label={COPY_HORARIOS.franjasTitulo}>
        <div className="panel-card__head">
          <h2 className="panel-section-title">{COPY_HORARIOS.franjasTitulo}</h2>
          <Button variante="secondary" type="button" onClick={abrirCrearFranja}>
            {COPY_HORARIOS.franjaNueva}
          </Button>
        </div>
        {seccionFranjas()}
      </section>

      <section className="panel-card" aria-label={COPY_HORARIOS.turnosTitulo}>
        <div className="panel-card__head">
          <h2 className="panel-section-title">{COPY_HORARIOS.turnosTitulo}</h2>
          <Button variante="secondary" type="button" onClick={abrirCrearTurno}>
            {COPY_HORARIOS.turnoNuevo}
          </Button>
        </div>
        {seccionTurnos()}
      </section>

      {modal?.recurso === "franja" &&
      (modal.tipo === "crear" || modal.tipo === "editar") ? (
        <ModalPanel
          abierto
          titulo={
            modal.tipo === "crear"
              ? COPY_HORARIOS.franjaNueva
              : COPY_HORARIOS.franjaEditar
          }
          onClose={cerrar}
          acciones={
            <>
              <Button variante="secondary" type="button" onClick={cerrar}>
                {COPY_HORARIOS.formFranja.cancelar}
              </Button>
              <Button variante="primary" type="button" onClick={guardarFranja}>
                {COPY_HORARIOS.formFranja.guardar}
              </Button>
            </>
          }
        >
          <form id="form-franja" className="panel-form" onSubmit={guardarFranja} noValidate>
            <Campo
              id="franja-nombre"
              label={COPY_HORARIOS.formFranja.nombre}
              error={erroresFranja.nombre}
              value={formFranja.nombre}
              onChange={(evento) =>
                setFormFranja({ ...formFranja, nombre: evento.target.value })
              }
              requerido
            />
            <div className="panel-form__campo-grupo">
              <span className="panel-filtros__label" id="franja-dias-label">
                {COPY_HORARIOS.formFranja.dias}
              </span>
              <div
                className="panel-chips"
                role="group"
                aria-labelledby="franja-dias-label"
              >
                {DIAS.map((dia) => (
                  <Chip
                    key={dia.id}
                    activo={formFranja.dias.includes(dia.id)}
                    aria-label={dia.largo}
                    onClick={() => alternarDia(dia.id)}
                  >
                    {dia.corto}
                  </Chip>
                ))}
              </div>
              {erroresFranja.dias ? (
                <p className="field__error" role="alert">
                  {erroresFranja.dias}
                </p>
              ) : null}
            </div>
            <div className="panel-form__grid">
              <Campo
                id="franja-abre"
                label={COPY_HORARIOS.abre}
                error={erroresFranja.abre}
                type="time"
                value={formFranja.abre}
                onChange={(evento) =>
                  setFormFranja({ ...formFranja, abre: evento.target.value })
                }
                requerido
              />
              <Campo
                id="franja-cierra"
                label={COPY_HORARIOS.cierra}
                error={erroresFranja.cierra}
                type="time"
                value={formFranja.cierra}
                onChange={(evento) =>
                  setFormFranja({ ...formFranja, cierra: evento.target.value })
                }
                requerido
              />
            </div>
          </form>
        </ModalPanel>
      ) : null}

      {modal?.recurso === "turno" &&
      (modal.tipo === "crear" || modal.tipo === "editar") ? (
        <ModalPanel
          abierto
          titulo={
            modal.tipo === "crear"
              ? COPY_HORARIOS.turnoNuevo
              : COPY_HORARIOS.turnoEditar
          }
          onClose={cerrar}
          acciones={
            <>
              <Button variante="secondary" type="button" onClick={cerrar}>
                {COPY_HORARIOS.formTurno.cancelar}
              </Button>
              <Button variante="primary" type="button" onClick={guardarTurno}>
                {COPY_HORARIOS.formTurno.guardar}
              </Button>
            </>
          }
        >
          <form id="form-turno" className="panel-form" onSubmit={guardarTurno} noValidate>
            {modal.tipo === "crear" ? (
              <Campo
                id="turno-id"
                label={COPY_HORARIOS.formTurno.id}
                ayuda="Identificador estable que usan las reservas."
                error={erroresTurno.id}
                value={formTurno.id}
                onChange={(evento) =>
                  setFormTurno({ ...formTurno, id: evento.target.value })
                }
                requerido
              />
            ) : null}
            <Campo
              id="turno-nombre"
              label={COPY_HORARIOS.formTurno.nombre}
              error={erroresTurno.nombre}
              value={formTurno.nombre}
              onChange={(evento) =>
                setFormTurno({ ...formTurno, nombre: evento.target.value })
              }
              requerido
            />
            <Campo
              id="turno-slots"
              label={COPY_HORARIOS.slots}
              ayuda={COPY_HORARIOS.slotsAyuda}
              error={erroresTurno.slots}
              value={formTurno.slots}
              onChange={(evento) =>
                setFormTurno({ ...formTurno, slots: evento.target.value })
              }
              requerido
            />
          </form>
        </ModalPanel>
      ) : null}

      {modal?.tipo === "borrar" ? (
        <ModalPanel
          abierto
          tono="peligro"
          titulo={
            esFranja
              ? TEXTOS.confirmarFranja(modal.item.nombre)
              : TEXTOS.confirmarTurno(modal.item.nombre)
          }
          onClose={cerrar}
          acciones={
            <>
              <Button variante="secondary" type="button" onClick={cerrar}>
                {esFranja
                  ? COPY_HORARIOS.formFranja.cancelar
                  : COPY_HORARIOS.formTurno.cancelar}
              </Button>
              <Button
                variante="primary"
                type="button"
                disabled={borrando}
                onClick={borrar}
              >
                {esFranja ? TEXTOS.borrarFranja : TEXTOS.borrarTurno}
              </Button>
            </>
          }
        >
          <p className="text-body">
            {esFranja ? TEXTOS.borrarFranjaTexto : TEXTOS.borrarTurnoTexto}
          </p>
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
