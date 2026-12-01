import { useRef, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";

import { PanelEncabezado, PanelMigas } from "@/components/panel";
import { Button, Campo, Chip, EmptyState, Icon, ToastBrand } from "@/components/ui";
import { COPY_NUEVA_RESERVA } from "@/content/panel";
import { esFechaValida, hoyISO } from "@/lib/horario";
import { mesasCompatiblesPanel, validarFormularioReservaPanel } from "@/lib/panel";
import {
  DURACION_MINUTOS,
  TURNOS_RESERVA,
  fechaLarga,
  horaConTurno,
  turnoDeHora,
} from "@/lib/reservas";

import { crearReservaPanel, editarReservaPanel, tokenPanel } from "./api";
import { useRecursoPanel } from "./useRecursoPanel";

const HORAS = TURNOS_RESERVA.flatMap((turno) => turno.slots);

const PERSONAS = [1, 2, 3, 4, 5, 6];

/** Mapea los errores 422 del servidor a los campos del formulario. */
const erroresDelServidor = (errors = {}) => {
  const propios = {};
  for (const [campo, mensajes] of Object.entries(errors)) {
    propios[campo === "mesa_id" ? "mesaId" : campo] = mensajes?.[0] ?? null;
  }
  return propios;
};

/**
 * Alta y edición de una reserva desde la recepción, contra el API.
 *
 * La UI valida el formato para enfocar el primer campo con error, pero las
 * reglas de negocio (conflictos de mesa, capacidad, historial) las responde
 * el servidor: un 422 pinta los errores por campo y un 409 ofrece las
 * `mesas[]` alternativas del propio cuerpo del error.
 */
export const ReservaNueva = () => {
  const { folio } = useParams();
  const navegar = useNavigate();
  const alSinSesion = () => navegar("/login", { state: { desde: "/panel/reservas" } });

  const mesas = useRecursoPanel("panel/mesas", { alSinSesion });
  const original = useRecursoPanel(
    folio ? `panel/reservas/${folio}` : null,
    { alSinSesion },
  );

  if (mesas.error) {
    return (
      <>
        <PanelMigas
          items={[
            { texto: "Reservas", ruta: "/panel/reservas" },
            { texto: folio ? "Editar reserva" : "Nueva reserva" },
          ]}
        />
        <EmptyState
          icono="alert"
          titulo={COPY_NUEVA_RESERVA.errorRedTitulo}
          mensaje={mesas.error.message}
          accion={
            <Button variante="primary" type="button" onClick={() => mesas.recargar()}>
              {COPY_NUEVA_RESERVA.reintentar}
            </Button>
          }
        />
      </>
    );
  }

  if (folio && original.error) {
    const es404 = original.error.status === 404;
    return (
      <>
        <PanelMigas
          items={[
            { texto: "Reservas", ruta: "/panel/reservas" },
            { texto: `Reserva ${folio}` },
          ]}
        />
        <EmptyState
          icono="alert"
          titulo={es404 ? "No encontramos esa reserva" : COPY_NUEVA_RESERVA.errorRedTitulo}
          mensaje={
            es404
              ? "Puede que se haya eliminado o que el folio no exista."
              : original.error.message
          }
          accion={
            <Button as={Link} to="/panel/reservas" variante="primary">
              Volver a las reservas
            </Button>
          }
        />
      </>
    );
  }

  if (mesas.cargando || (folio && original.cargando)) {
    return (
      <>
        <PanelMigas
          items={[
            { texto: "Reservas", ruta: "/panel/reservas" },
            { texto: folio ? "Editar reserva" : "Nueva reserva" },
          ]}
        />
        <div className="panel-reservas__cargando" role="status">
          <span className="panel-sr-only">{COPY_NUEVA_RESERVA.cargando}</span>
          <span className="panel-skeleton panel-reservas__skeleton" />
          <span className="panel-skeleton panel-reservas__skeleton" />
        </div>
      </>
    );
  }

  return (
    <FormularioReservaPanel
      original={folio ? original.datos?.data ?? null : null}
      mesas={mesas.datos?.mesas ?? []}
    />
  );
};

const FormularioReservaPanel = ({ original, mesas }) => {
  const editando = Boolean(original?.folio);
  const folio = original?.folio ?? null;
  const navegar = useNavigate();
  const ubicacion = useLocation();
  const hoy = hoyISO();

  const [datos, setDatos] = useState(() => ({
    nombre: original?.nombre ?? "",
    correo: original?.correo ?? "",
    telefono: original?.telefono ?? "",
    fecha: original?.fecha ?? ubicacion.state?.fecha ?? hoy,
    hora: original?.hora ?? ubicacion.state?.hora ?? "",
    personas: original?.personas ?? 2,
    mesaId: original?.mesa?.id ?? "",
    notas: original?.notas ?? "",
    estado: "confirmada",
  }));
  const [errores, setErrores] = useState({});
  const [intentado, setIntentado] = useState(false);
  const [conflicto, setConflicto] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const [avisoError, setAvisoError] = useState(null);

  const nombreRef = useRef(null);
  const telefonoRef = useRef(null);
  const correoRef = useRef(null);
  const fechaRef = useRef(null);
  const horaRef = useRef(null);
  const mesaRef = useRef(null);

  const disponibles = mesasCompatiblesPanel(mesas, datos.personas);

  const actual =
    editando &&
    datos.mesaId &&
    !disponibles.some((mesa) => mesa.id === datos.mesaId)
      ? mesas.find((mesa) => mesa.id === datos.mesaId) ?? null
      : null;

  const mesaElegida =
    disponibles.find((mesa) => mesa.id === datos.mesaId) ?? actual ?? null;

  const turno = turnoDeHora(datos.hora);

  const cambiar = (campo) => (evento) => {
    const valor =
      evento?.target?.type === "number"
        ? Number(evento.target.value)
        : evento?.target?.value ?? evento;
    const siguiente = { ...datos, [campo]: valor };
    if (campo === "personas") siguiente.mesaId = "";
    setDatos(siguiente);
    if (intentado) setErrores(validarFormularioReservaPanel(siguiente));
  };

  const enfocar = (lista) => {
    const primero = lista[0];
    const refs = {
      nombre: nombreRef,
      telefono: telefonoRef,
      correo: correoRef,
      fecha: fechaRef,
      hora: horaRef,
      mesaId: mesaRef,
    };
    refs[primero]?.current?.focus();
  };

  const elegirMesaAlternativa = (mesaId) => {
    const siguiente = { ...datos, mesaId };
    setDatos(siguiente);
    setConflicto(null);
    setErrores((previos) => ({ ...previos, mesaId: null }));
  };

  const enviar = async (evento) => {
    evento.preventDefault();
    setIntentado(true);
    setConflicto(null);
    const propios = validarFormularioReservaPanel(datos);
    if (Object.keys(propios).length > 0) {
      setErrores(propios);
      enfocar(Object.keys(propios));
      return;
    }

    setErrores({});
    setEnviando(true);
    try {
      if (editando) {
        await editarReservaPanel(tokenPanel(), folio, {
          nombre: datos.nombre.trim(),
          correo: datos.correo.trim(),
          telefono: datos.telefono.trim(),
          fecha: datos.fecha,
          hora: datos.hora,
          personas: datos.personas,
          mesa_id: Number(datos.mesaId),
          notas: datos.notas.trim() || null,
        });
        navegar(`/panel/reservas/${folio}`, {
          state: { aviso: COPY_NUEVA_RESERVA.exitoEditar },
        });
        return;
      }

      await crearReservaPanel(tokenPanel(), {
        nombre: datos.nombre.trim(),
        correo: datos.correo.trim(),
        telefono: datos.telefono.trim(),
        fecha: datos.fecha,
        hora: datos.hora,
        personas: datos.personas,
        mesa_id: Number(datos.mesaId),
        notas: datos.notas.trim() || null,
        estado: datos.estado,
      });
      navegar("/panel/reservas", {
        state: { fecha: datos.fecha, aviso: COPY_NUEVA_RESERVA.exitoCrear },
      });
    } catch (fallo) {
      if (fallo.status === 422) {
        const delServidor = erroresDelServidor(fallo.errors);
        setErrores(delServidor);
        enfocar(Object.keys(delServidor).filter((campo) => delServidor[campo]));
        return;
      }
      if (fallo.status === 409) {
        setConflicto(fallo);
        setErrores({ mesaId: fallo.message });
        return;
      }
      setAvisoError(fallo.message ?? COPY_NUEVA_RESERVA.errorEstado);
    } finally {
      setEnviando(false);
    }
  };

  const ayudaHora = datos.hora
    ? `Turno ${turno?.nombre ?? "—"} · el servidor valida la disponibilidad`
    : "Elige una franja del turno";

  return (
    <>
      <PanelMigas
        items={[
          { texto: "Reservas", ruta: "/panel/reservas" },
          { texto: editando ? "Editar reserva" : "Nueva reserva" },
        ]}
      />
      <PanelEncabezado
        titulo={
          editando
            ? COPY_NUEVA_RESERVA.tituloEdicion
            : COPY_NUEVA_RESERVA.titulo
        }
        subtitulo={COPY_NUEVA_RESERVA.bajada}
      />

      <div className="panel-split">
        <section
          className="panel-card panel-card__body"
          aria-label="Datos de la reserva"
        >
          <form className="panel-form" onSubmit={enviar} noValidate>
            <fieldset className="panel-form__campo-grupo">
              <legend className="panel-form__legend">
                {COPY_NUEVA_RESERVA.cliente}
              </legend>
              <div className="panel-form__grid">
                <Campo
                  id="reserva-nombre"
                  label={COPY_NUEVA_RESERVA.nombre}
                  ayuda={COPY_NUEVA_RESERVA.nombreAyuda}
                  error={errores.nombre}
                  inputRef={nombreRef}
                  value={datos.nombre}
                  onChange={cambiar("nombre")}
                  requerido
                />
                <Campo
                  id="reserva-telefono"
                  label={COPY_NUEVA_RESERVA.telefono}
                  ayuda={COPY_NUEVA_RESERVA.telefonoAyuda}
                  error={errores.telefono}
                  inputRef={telefonoRef}
                  type="tel"
                  value={datos.telefono}
                  onChange={cambiar("telefono")}
                  requerido
                />
                <Campo
                  id="reserva-correo"
                  label={COPY_NUEVA_RESERVA.correo}
                  ayuda={COPY_NUEVA_RESERVA.correoAyuda}
                  error={errores.correo}
                  inputRef={correoRef}
                  type="email"
                  value={datos.correo}
                  onChange={cambiar("correo")}
                  requerido
                />
              </div>
            </fieldset>

            <fieldset className="panel-form__campo-grupo">
              <legend className="panel-form__legend">
                {COPY_NUEVA_RESERVA.reserva}
              </legend>
              <div className="panel-form__grid">
                <Campo
                  id="reserva-fecha"
                  label={COPY_NUEVA_RESERVA.fecha}
                  ayuda={
                    esFechaValida(datos.fecha)
                      ? fechaLarga(datos.fecha)
                      : "Elige una fecha de hoy en adelante"
                  }
                  error={errores.fecha}
                  inputRef={fechaRef}
                  type="date"
                  min={hoy}
                  value={datos.fecha}
                  onChange={cambiar("fecha")}
                  requerido
                />
                <Campo
                  id="reserva-hora"
                  label={COPY_NUEVA_RESERVA.hora}
                  ayuda={ayudaHora}
                  error={errores.hora}
                  inputRef={horaRef}
                  select
                  value={datos.hora}
                  onChange={cambiar("hora")}
                  requerido
                >
                  <option value="">Elige una hora</option>
                  {HORAS.map((hora) => (
                    <option key={hora} value={hora}>
                      {horaConTurno(hora)}
                    </option>
                  ))}
                </Campo>
              </div>

              <div className="panel-form__grupo">
                <p className="field__label">{COPY_NUEVA_RESERVA.personas}</p>
                <div className="panel-chips">
                  {PERSONAS.map((cantidad) => (
                    <Chip
                      key={cantidad}
                      activo={datos.personas === cantidad}
                      onClick={() => cambiar("personas")(cantidad)}
                    >
                      {cantidad}
                    </Chip>
                  ))}
                </div>
                <p className="field__hint">{COPY_NUEVA_RESERVA.personasAyuda}</p>
                {errores.personas ? (
                  <p className="field__error" role="alert">
                    <Icon name="alert" size={14} />
                    {errores.personas}
                  </p>
                ) : null}
              </div>

              <div className="panel-form__grid">
                <Campo
                  id="reserva-mesa"
                  label={COPY_NUEVA_RESERVA.mesa}
                  ayuda={
                    mesaElegida
                      ? COPY_NUEVA_RESERVA.capacidadSuficiente(
                          mesaElegida.capacidad,
                        )
                      : "Elige una mesa compatible con el grupo"
                  }
                  error={errores.mesaId}
                  inputRef={mesaRef}
                  select
                  value={datos.mesaId}
                  onChange={(evento) => elegirMesaAlternativa(evento.target.value)}
                  requerido
                >
                  <option value="">Elige una mesa</option>
                  {actual ? (
                    <option value={actual.id}>
                      {`Mesa ${actual.numero} · ${actual.zona} (actual)`}
                    </option>
                  ) : null}
                  {disponibles.map((mesa) => (
                    <option key={mesa.id} value={mesa.id}>
                      {`Mesa ${mesa.numero} · ${mesa.zona} · ${mesa.capacidad} asientos`}
                    </option>
                  ))}
                </Campo>
                <Campo
                  id="reserva-notas"
                  label={COPY_NUEVA_RESERVA.notas}
                  ayuda={COPY_NUEVA_RESERVA.notasOpcional}
                  multilinea
                  value={datos.notas ?? ""}
                  onChange={cambiar("notas")}
                />
              </div>

              {conflicto?.mesas?.length ? (
                <div className="panel-form__grupo" role="alert">
                  <p className="field__label">
                    {COPY_NUEVA_RESERVA.conflictoTitulo}
                  </p>
                  <div className="panel-chips">
                    {conflicto.mesas.map((mesa) => (
                      <Chip
                        key={mesa.id}
                        activo={Number(datos.mesaId) === mesa.id}
                        onClick={() => elegirMesaAlternativa(mesa.id)}
                      >
                        {`Mesa ${mesa.numero} · ${mesa.zona} · ${mesa.capacidad} asientos`}
                      </Chip>
                    ))}
                  </div>
                </div>
              ) : null}

              {editando ? null : (
                <div className="panel-form__grid">
                  <Campo
                    id="reserva-estado"
                    label={COPY_NUEVA_RESERVA.estado}
                    ayuda={COPY_NUEVA_RESERVA.estadoAyuda}
                    select
                    value={datos.estado}
                    onChange={cambiar("estado")}
                  >
                    {COPY_NUEVA_RESERVA.estadoOpciones.map((opcion) => (
                      <option key={opcion.id} value={opcion.id}>
                        {opcion.etiqueta}
                      </option>
                    ))}
                  </Campo>
                </div>
              )}
            </fieldset>

            <p className="panel-form__nota">
              {COPY_NUEVA_RESERVA.obligatorios}
            </p>

            <div className="panel-form__actions">
              <Button as={Link} to="/panel/reservas" variante="ghost">
                {COPY_NUEVA_RESERVA.cancelar}
              </Button>
              <Button type="submit" variante="primary" disabled={enviando}>
                {editando
                  ? COPY_NUEVA_RESERVA.guardar
                  : COPY_NUEVA_RESERVA.confirmar}
              </Button>
            </div>
          </form>
        </section>

        <aside className="panel-card panel-resumen" aria-label="Resumen">
          <div className="panel-resumen__head">
            <p className="panel-resumen__titulo">{COPY_NUEVA_RESERVA.resumen}</p>
            <p className="panel-section-subtitle">
              {COPY_NUEVA_RESERVA.resumenAyuda}
            </p>
          </div>
          <dl className="panel-resumen__lista">
            <div>
              <dt>{COPY_NUEVA_RESERVA.clienteResumen}</dt>
              <dd>{datos.nombre || "—"}</dd>
            </div>
            <div>
              <dt>{COPY_NUEVA_RESERVA.correo}</dt>
              <dd>{datos.correo || "—"}</dd>
            </div>
            <div>
              <dt>{COPY_NUEVA_RESERVA.fechaResumen}</dt>
              <dd>{datos.fecha ? fechaLarga(datos.fecha) : "—"}</dd>
            </div>
            <div>
              <dt>{COPY_NUEVA_RESERVA.horaResumen}</dt>
              <dd>{datos.hora || "—"}</dd>
            </div>
            <div>
              <dt>{COPY_NUEVA_RESERVA.personasResumen}</dt>
              <dd>
                {datos.personas}{" "}
                {datos.personas === 1 ? "persona" : "personas"}
              </dd>
            </div>
            <div>
              <dt>{COPY_NUEVA_RESERVA.mesaResumen}</dt>
              <dd>
                {mesaElegida
                  ? `Mesa ${mesaElegida.numero} · ${mesaElegida.zona}`
                  : "—"}
              </dd>
            </div>
            <div>
              <dt>{COPY_NUEVA_RESERVA.turnoResumen}</dt>
              <dd>{turno?.nombre ?? "—"}</dd>
            </div>
          </dl>
          <hr className="panel-divider" />
          <p className="panel-section-subtitle">
            {COPY_NUEVA_RESERVA.duracion} ({DURACION_MINUTOS} min)
          </p>
          <p className="panel-resumen__estado" role="status">
            <Icon name="check" size={16} />
            {Object.keys(errores).length === 0
              ? COPY_NUEVA_RESERVA.sinConflictos
              : "Revisa los campos marcados"}
          </p>
          <p className="panel-note">
            <Icon name="info" size={18} />
            {COPY_NUEVA_RESERVA.nota}
          </p>
          <p className="panel-form__nota">{COPY_NUEVA_RESERVA.salirSinPerder}</p>
        </aside>
      </div>

      <ToastBrand
        mostrar={Boolean(avisoError)}
        titulo={avisoError}
        tono="danger"
        autoCierre={4000}
        onClose={() => setAvisoError(null)}
      />
    </>
  );
};
