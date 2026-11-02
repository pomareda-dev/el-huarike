import { useMemo, useRef, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";

import { AppHeader } from "@/components/cliente/Cabeceras";
import { Button, Campo, Icon } from "@/components/ui";
import { DATOS_RESERVA } from "@/content/cliente";
import { CONTACTO } from "@/content/sitio";
import {
  MESAS,
  construirReserva,
  fechaLarga,
  horaConTurno,
  soles,
  totalPreorden,
} from "@/lib/reservas";
import {
  normalizarCorreo,
  validarCorreo,
  validarNombre,
  validarTelefono,
} from "@/lib/cuenta";
import { useCuenta } from "@/store/cuentaContexto";
import { useMesas } from "@/store/mesasContexto";
import { useReservas } from "@/store/reservasContexto";

const ERROR_TERMINOS = "Acepta la política de reservas para confirmar";

/**
 * Datos del cliente y confirmación de la reserva.
 *
 * El formulario valida en vivo (al salir del campo) y al enviar; con errores no
 * se crea nada y el foco va al primer control inválido. La reserva se arma con
 * `construirReserva` y se guarda en el store, nunca a mano en `localStorage`.
 */
export const ReservaDatos = () => {
  const { sesion } = useCuenta();
  const { mesas } = useMesas();
  const { reservas, borrador, preorden, crearReserva, limpiarPreorden } =
    useReservas();
  const navegar = useNavigate();

  const [datos, setDatos] = useState({
    nombre: sesion?.nombre ?? "",
    telefono: "",
    correo: sesion?.correo ?? "",
    notas: "",
    terminos: false,
  });
  const [errores, setErrores] = useState({});
  const [tocados, setTocados] = useState({});

  const nombreRef = useRef(null);
  const telefonoRef = useRef(null);
  const correoRef = useRef(null);
  const terminosRef = useRef(null);

  const { porciones, subtotal } = totalPreorden(preorden);
  const mesa = useMemo(
    () =>
      mesas.find((candidata) => candidata.id === borrador.mesaId) ??
      MESAS.find((candidata) => candidata.id === borrador.mesaId) ??
      null,
    [borrador.mesaId, mesas],
  );

  const valido = Boolean(borrador.fecha && borrador.hora && borrador.mesaId);
  if (!valido) return <Navigate to="/reservar" replace />;

  const validar = (valores) => ({
    nombre: validarNombre(valores.nombre),
    telefono: validarTelefono(valores.telefono),
    correo: validarCorreo(valores.correo),
    terminos: valores.terminos ? null : ERROR_TERMINOS,
  });

  const cambiar = (campo) => (evento) => {
    const valor =
      campo === "terminos" ? evento.target.checked : evento.target.value;
    const valores = { ...datos, [campo]: valor };
    setDatos(valores);
    if (tocados[campo]) setErrores(validar(valores));
  };

  const salirDelCampo = (campo) => () => {
    setTocados((previos) => ({ ...previos, [campo]: true }));
    setErrores(validar(datos));
  };

  const enviar = (evento) => {
    evento.preventDefault();

    const nuevos = validar(datos);
    if (nuevos.nombre || nuevos.telefono || nuevos.correo || nuevos.terminos) {
      setTocados({ nombre: true, telefono: true, correo: true, terminos: true });
      setErrores(nuevos);
      if (nuevos.nombre) nombreRef.current?.focus();
      else if (nuevos.telefono) telefonoRef.current?.focus();
      else if (nuevos.correo) correoRef.current?.focus();
      else terminosRef.current?.focus();
      return;
    }

    const reserva = construirReserva({
      correo: normalizarCorreo(datos.correo),
      nombre: datos.nombre.trim(),
      telefono: datos.telefono.trim(),
      notas: datos.notas.trim(),
      platos: preorden,
      borrador,
      reservas,
      mesas,
    });

    crearReserva(reserva);
    limpiarPreorden();
    navegar(`/reservar/confirmacion/${reserva.folio}`, { replace: true });
  };

  return (
    <>
      <AppHeader titulo={DATOS_RESERVA.titulo} />

      <div className="app-page">
        <div className="app-page__head">
          <nav className="breadcrumb-brand" aria-label="Ruta de navegación">
            <span>{DATOS_RESERVA.migaja}</span>
          </nav>
          <h1 className="app-page__title">{DATOS_RESERVA.titulo}</h1>
          <p className="app-page__lead">{DATOS_RESERVA.bajada}</p>
        </div>

        <div className="booking-layout">
          <form
            className="form-card-brand"
            id="form-datos"
            onSubmit={enviar}
            noValidate
          >
            <p className="form-card-brand__eyebrow">
              {DATOS_RESERVA.seccionDatos}
            </p>

            <Campo
              id="datos-nombre"
              label={DATOS_RESERVA.campos.nombre.label}
              ayuda={DATOS_RESERVA.campos.nombre.ayuda}
              error={errores.nombre}
              inputRef={nombreRef}
              type="text"
              name="nombre"
              autoComplete="name"
              value={datos.nombre}
              onChange={cambiar("nombre")}
              onBlur={salirDelCampo("nombre")}
              requerido
            />

            <Campo
              id="datos-telefono"
              label={DATOS_RESERVA.campos.telefono.label}
              ayuda={DATOS_RESERVA.campos.telefono.ayuda}
              error={errores.telefono}
              inputRef={telefonoRef}
              type="tel"
              inputMode="tel"
              name="telefono"
              autoComplete="tel"
              placeholder={DATOS_RESERVA.campos.telefono.placeholder}
              value={datos.telefono}
              onChange={cambiar("telefono")}
              onBlur={salirDelCampo("telefono")}
              requerido
            />

            <Campo
              id="datos-correo"
              label={DATOS_RESERVA.campos.correo.label}
              ayuda={DATOS_RESERVA.campos.correo.ayuda}
              error={errores.correo}
              inputRef={correoRef}
              type="email"
              name="correo"
              autoComplete="email"
              value={datos.correo}
              onChange={cambiar("correo")}
              onBlur={salirDelCampo("correo")}
              requerido
            />

            <p className="form-card-brand__eyebrow">
              {DATOS_RESERVA.seccionExtra}
            </p>

            <Campo
              id="datos-notas"
              label={DATOS_RESERVA.campos.notas.label}
              ayuda={DATOS_RESERVA.campos.notas.ayuda}
              multilinea
              name="notas"
              placeholder={DATOS_RESERVA.campos.notas.placeholder}
              value={datos.notas}
              onChange={cambiar("notas")}
            />

            <div className="field">
              <label className="check-brand" htmlFor="datos-terminos">
                <input
                  className={`form-check-input ${errores.terminos ? "is-invalid" : ""}`.trim()}
                  id="datos-terminos"
                  type="checkbox"
                  name="terminos"
                  checked={datos.terminos}
                  aria-invalid={errores.terminos ? true : undefined}
                  aria-describedby={
                    errores.terminos ? "datos-terminos-error" : undefined
                  }
                  ref={terminosRef}
                  onChange={cambiar("terminos")}
                  onBlur={salirDelCampo("terminos")}
                />
                <span>{DATOS_RESERVA.terminos}</span>
              </label>
              {errores.terminos ? (
                <p className="field__error" id="datos-terminos-error" role="alert">
                  <Icon name="alert" size={14} />
                  {errores.terminos}
                </p>
              ) : null}
            </div>

            <p className="form-card-brand__nota">{DATOS_RESERVA.notaCampos}</p>
          </form>

          <aside className="summary-card" aria-label={DATOS_RESERVA.resumenTitulo}>
            <p className="summary-card__title">{DATOS_RESERVA.resumenTitulo}</p>

            <div className="summary-card__rows">
              <div className="summary-row">
                <span className="summary-row__label">Fecha</span>
                <span className="summary-row__value">{fechaLarga(borrador.fecha)}</span>
              </div>
              <div className="summary-row">
                <span className="summary-row__label">Hora</span>
                <span className="summary-row__value">
                  {horaConTurno(borrador.hora)}
                </span>
              </div>
              <div className="summary-row">
                <span className="summary-row__label">Personas</span>
                <span className="summary-row__value">{borrador.personas}</span>
              </div>
              <div className="summary-row">
                <span className="summary-row__label">Mesa</span>
                <span className="summary-row__value">
                  {`Mesa ${mesa.numero} · ${mesa.zona}`}
                </span>
              </div>
              <div className="summary-row">
                <span className="summary-row__label">{DATOS_RESERVA.duracion}</span>
                <span className="summary-row__value">
                  {DATOS_RESERVA.duracionTexto}
                </span>
              </div>
              {preorden.length > 0 ? (
                <div className="summary-row">
                  <span className="summary-row__label">Preorden</span>
                  <span className="summary-row__value">
                    {porciones} porciones · {soles(subtotal)}
                  </span>
                </div>
              ) : null}
            </div>

            <p className="summary-card__ok">
              <Icon name="check" size={16} />
              Sin conflictos
            </p>

            <div className="summary-card__actions">
              <Button type="submit" form="form-datos">
                {DATOS_RESERVA.confirmar}
              </Button>
              <Button variante="secondary" type="button" onClick={() => navegar("/reservar")}>
                {DATOS_RESERVA.volver}
              </Button>
              {preorden.length > 0 ? (
                <button
                  type="button"
                  className="auth__link"
                  onClick={() => navegar("/reservar/platos")}
                >
                  {DATOS_RESERVA.modificar}
                </button>
              ) : null}
            </div>

            <p className="summary-card__note">
              {DATOS_RESERVA.pieWhatsapp(CONTACTO.celular)}
            </p>
          </aside>
        </div>
      </div>

      <div className="action-bar">
        <Button type="submit" form="form-datos">
          {DATOS_RESERVA.confirmar}
        </Button>
        <p className="action-bar__note">
          {DATOS_RESERVA.pieWhatsapp(CONTACTO.celular)}
        </p>
      </div>
    </>
  );
};
