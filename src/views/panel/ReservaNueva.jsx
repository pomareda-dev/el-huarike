import { useRef, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";

import { PanelEncabezado, PanelMigas } from "@/components/panel";
import { Button, Campo, Chip, EmptyState, Icon } from "@/components/ui";
import { COPY_NUEVA_RESERVA } from "@/content/panel";
import { esFechaValida, hoyISO } from "@/lib/horario";
import {
  mesasParaReserva,
  validarReservaAdmin,
} from "@/lib/panel";
import {
  DURACION_MINUTOS,
  TURNOS_RESERVA,
  construirReserva,
  fechaLarga,
  horaConTurno,
  turnoDeHora,
} from "@/lib/reservas";
import { useCuenta } from "@/store/cuentaContexto";
import { useMesas } from "@/store/mesasContexto";
import { useReservas } from "@/store/reservasContexto";

const HORAS = TURNOS_RESERVA.flatMap((turno) => turno.slots);

const PERSONAS = [1, 2, 3, 4, 5, 6];

/**
 * Alta y edición de una reserva desde la recepción.
 *
 * El administrador ve el resumen en vivo y solo puede elegir mesas con
 * capacidad y sin choque real (la simulación de ocupación no bloquea una
 * reserva tomada por teléfono). La validación corre al enviar y, después del
 * primer intento, también al editar.
 */
export const ReservaNueva = () => {
  const { folio } = useParams();
  const editando = Boolean(folio);
  const { reservas, crearReserva, actualizarReserva } = useReservas();
  const { mesas } = useMesas();
  const { sesion } = useCuenta();
  const navegar = useNavigate();
  const ubicacion = useLocation();
  const hoy = hoyISO();

  const original = editando
    ? reservas.find((reserva) => reserva.folio === folio) ?? null
    : null;

  const [datos, setDatos] = useState(() => ({
    nombre: original?.nombre ?? "",
    telefono: original?.telefono ?? "",
    fecha: original?.fecha ?? ubicacion.state?.fecha ?? hoy,
    hora: original?.hora ?? ubicacion.state?.hora ?? "",
    personas: original?.personas ?? 2,
    mesaId: original?.mesaId ?? "",
    notas: original?.notas ?? "",
  }));
  const [errores, setErrores] = useState({});
  const [intentado, setIntentado] = useState(false);

  const nombreRef = useRef(null);
  const telefonoRef = useRef(null);
  const fechaRef = useRef(null);
  const horaRef = useRef(null);
  const mesaRef = useRef(null);

  if (editando && !original) {
    return (
      <>
        <PanelMigas
          items={[
            { texto: "Reservas", ruta: "/panel/reservas" },
            { texto: `Reserva ${folio}` },
          ]}
        />
        <EmptyState
          icono="calendar"
          titulo="No encontramos esa reserva"
          mensaje="Puede que se haya eliminado o que el folio no exista."
          accion={
            <Button as={Link} to="/panel/reservas" variante="primary">
              Volver a las reservas
            </Button>
          }
        />
      </>
    );
  }

  const disponibles = mesasParaReserva({
    fechaISO: datos.fecha,
    hora: datos.hora,
    personas: datos.personas,
    reservas,
    mesas,
    folio,
  });

  const actual =
    datos.mesaId && !disponibles.some((mesa) => mesa.id === datos.mesaId)
      ? mesas.find((mesa) => mesa.id === datos.mesaId) ?? null
      : null;

  const mesaElegida =
    disponibles.find((mesa) => mesa.id === datos.mesaId) ?? actual ?? null;

  const turno = turnoDeHora(datos.hora);

  const validar = (valores) =>
    validarReservaAdmin(valores, {
      reservas,
      mesas,
      ahora: new Date(),
      folio,
    });

  const cambiar = (campo) => (evento) => {
    const valor =
      evento?.target?.type === "number"
        ? Number(evento.target.value)
        : evento?.target?.value ?? evento;
    const siguiente = { ...datos, [campo]: valor };
    if (campo === "fecha" || campo === "hora") siguiente.mesaId = "";
    if (campo === "personas") siguiente.mesaId = "";
    setDatos(siguiente);
    if (intentado) setErrores(validar(siguiente));
  };

  const enfocar = (lista) => {
    const primero = lista[0];
    const refs = {
      nombre: nombreRef,
      telefono: telefonoRef,
      fecha: fechaRef,
      hora: horaRef,
      mesaId: mesaRef,
    };
    refs[primero]?.current?.focus();
  };

  const enviar = (evento) => {
    evento.preventDefault();
    setIntentado(true);
    const nuevos = validar(datos);
    if (Object.keys(nuevos).length > 0) {
      setErrores(nuevos);
      enfocar(Object.keys(nuevos));
      return;
    }

    setErrores({});
    if (editando) {
      actualizarReserva(
        folio,
        {
          nombre: datos.nombre.trim(),
          telefono: datos.telefono.trim(),
          fecha: datos.fecha,
          hora: datos.hora,
          personas: datos.personas,
          mesaId: mesaElegida.id,
          mesaNumero: mesaElegida.numero,
          zona: mesaElegida.zona,
          notas: datos.notas.trim(),
        },
        {
          autor: sesion?.nombre,
          tipo: "edicion",
          texto: "Reserva editada",
        },
      );
      navegar(`/panel/reservas/${folio}`, {
        state: { aviso: COPY_NUEVA_RESERVA.exitoEditar },
      });
      return;
    }

    const reserva = construirReserva({
      correo: "",
      nombre: datos.nombre.trim(),
      telefono: datos.telefono.trim(),
      notas: datos.notas.trim(),
      borrador: {
        fecha: datos.fecha,
        hora: datos.hora,
        personas: datos.personas,
        mesaId: mesaElegida.id,
      },
      reservas,
      mesas,
      estado: "confirmada",
      creadaPor: sesion?.nombre,
    });
    crearReserva(reserva);
    navegar("/panel/reservas", {
      state: { fecha: datos.fecha, aviso: COPY_NUEVA_RESERVA.exitoCrear },
    });
  };

  const ayudaHora = datos.hora
    ? COPY_NUEVA_RESERVA.mesasLibres(
        mesasParaReserva({
          fechaISO: datos.fecha,
          hora: datos.hora,
          personas: 1,
          reservas,
          mesas,
          folio,
        }).length,
      )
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
        <section className="panel-card panel-card__body" aria-label="Datos de la reserva">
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
                <p className="field__label">
                  {COPY_NUEVA_RESERVA.personas}
                </p>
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
                <p className="field__hint">
                  {COPY_NUEVA_RESERVA.personasAyuda}
                </p>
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
                  onChange={cambiar("mesaId")}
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
                  value={datos.notas}
                  onChange={cambiar("notas")}
                />
              </div>
            </fieldset>

            <p className="panel-form__nota">
              {COPY_NUEVA_RESERVA.obligatorios}
            </p>

            <div className="panel-form__actions">
              <Button as={Link} to="/panel/reservas" variante="ghost">
                {COPY_NUEVA_RESERVA.cancelar}
              </Button>
              <Button type="submit" variante="primary">
                {editando
                  ? COPY_NUEVA_RESERVA.guardar
                  : COPY_NUEVA_RESERVA.confirmar}
              </Button>
            </div>
          </form>
        </section>

        <aside className="panel-card panel-resumen" aria-label="Resumen">
          <div className="panel-resumen__head">
            <p className="panel-resumen__titulo">
              {COPY_NUEVA_RESERVA.resumen}
            </p>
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
          <p className="panel-form__nota">
            {COPY_NUEVA_RESERVA.salirSinPerder}
          </p>
        </aside>
      </div>
    </>
  );
};
