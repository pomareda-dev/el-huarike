import { useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";

import { Badge, Button, Icon, Photo, ToastBrand } from "@/components/ui";
import {
  CONTACTO,
  HORARIOS_TEXTO,
  IMAGENES,
  MOTIVOS_CONTACTO,
  TERMINOS_TEXTO,
} from "@/content/sitio";
import { estadoLocal } from "@/lib/horario";
import { useSite } from "@/store/siteContexto";

const VALORES_INICIALES = {
  nombre: "",
  telefono: "",
  correo: "",
  motivo: "",
  mensaje: "",
  acepto: false,
};

const ORDEN_CAMPOS = [
  "nombre",
  "telefono",
  "correo",
  "motivo",
  "mensaje",
  "acepto",
];

/**
 * Reglas de validacion del formulario.
 *
 * Cada mensaje dice que hacer, no solo que algo esta mal, y se muestra junto al
 * campo correspondiente (`role="alert"`) ademas de anunciarse con el foco.
 */
const validar = (valores) => {
  const errores = {};

  if (valores.nombre.trim().length < 3) {
    errores.nombre = "Escribe tu nombre completo";
  }

  const digitos = valores.telefono.replace(/\D/g, "");
  if (digitos.length < 6 || digitos.length > 15) {
    errores.telefono = "Escribe un teléfono válido (6 a 15 dígitos)";
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(valores.correo.trim())) {
    errores.correo = "Escribe un correo válido, por ejemplo nombre@correo.com";
  }

  if (!valores.motivo) {
    errores.motivo = "Elige el motivo del mensaje";
  }

  if (valores.mensaje.trim().length < 10) {
    errores.mensaje = "Cuéntanos un poco más (mínimo 10 caracteres)";
  }

  if (!valores.acepto) {
    errores.acepto = "Necesitamos tu aceptación para tratar tus datos";
  }

  return errores;
};

const etiquetaMotivo = (valor) =>
  MOTIVOS_CONTACTO.find((motivo) => motivo.value === valor)?.label ?? valor;

const fechaLegible = (iso) => {
  const fecha = new Date(iso);
  if (Number.isNaN(fecha.getTime())) return "";
  return fecha.toLocaleDateString("es-PE", { day: "2-digit", month: "short" });
};

const Campo = ({ id, etiqueta, error, requerido = true, children, ayuda }) => (
  <div className="field">
    <label className="field__label" htmlFor={id}>
      {etiqueta}
      {requerido ? (
        <span className="field__required" aria-hidden="true">
          *
        </span>
      ) : null}
    </label>
    {children}
    {error ? (
      <span className="field__error" id={`${id}-error`} role="alert">
        <Icon name="alert" size={14} />
        {error}
      </span>
    ) : null}
    {!error && ayuda ? (
      <span className="field__hint" id={`${id}-ayuda`}>
        {ayuda}
      </span>
    ) : null}
  </div>
);

export const Contacto = () => {
  const { agregarMensaje, mensajes, limpiarMensajes } = useSite();
  const [searchParams] = useSearchParams();
  const formularioRef = useRef(null);
  const secuenciaRef = useRef(0);

  const motivoDeLaUrl = searchParams.get("motivo");

  const [valores, setValores] = useState(() => ({
    ...VALORES_INICIALES,
    motivo: MOTIVOS_CONTACTO.some((motivo) => motivo.value === motivoDeLaUrl)
      ? motivoDeLaUrl
      : "",
  }));
  const [tocados, setTocados] = useState({});
  const [intentoEnvio, setIntentoEnvio] = useState(false);
  const [enviado, setEnviado] = useState(false);
  const [aviso, setAviso] = useState(null);

  const errores = validar(valores);
  const errorVisible = (campo) =>
    tocados[campo] || intentoEnvio ? errores[campo] : undefined;

  const estado = estadoLocal();

  const cambiar = (campo) => (evento) => {
    const valor =
      evento.target.type === "checkbox"
        ? evento.target.checked
        : evento.target.value;
    setValores((actual) => ({ ...actual, [campo]: valor }));
  };

  const marcarTocado = (campo) => () =>
    setTocados((actual) => ({ ...actual, [campo]: true }));

  const enfocarPrimerInvalido = () => {
    const primero = ORDEN_CAMPOS.find((campo) => errores[campo]);
    if (primero) formularioRef.current?.elements?.namedItem(primero)?.focus();
  };

  const enviar = (evento) => {
    evento.preventDefault();
    setIntentoEnvio(true);

    if (Object.keys(errores).length > 0) {
      enfocarPrimerInvalido();
      return;
    }

    if (
      typeof crypto !== "undefined" &&
      typeof crypto.randomUUID === "function"
    ) {
      secuenciaRef.current = 0;
    }
    const id =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID()
        : `m-${(secuenciaRef.current += 1)}`;

    agregarMensaje({
      id,
      nombre: valores.nombre.trim(),
      motivo: valores.motivo,
      creadoEn: new Date().toISOString(),
      resumen: valores.mensaje.trim().slice(0, 120),
    });

    setEnviado(true);
    setAviso({
      titulo: "Mensaje enviado",
      mensaje: "Te respondemos en menos de 24 horas hábiles.",
      tono: "success",
    });
    setValores(VALORES_INICIALES);
    setTocados({});
    setIntentoEnvio(false);
  };

  const enviarOtro = () => {
    setEnviado(false);
    setValores(VALORES_INICIALES);
    setTocados({});
    setIntentoEnvio(false);
  };

  return (
    <>
      <div className="shell page-head">
        <nav className="breadcrumb-brand" aria-label="Ruta de navegación">
          <Link to="/">Inicio</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Contacto</span>
        </nav>
        <h1 className="text-page-title">Contacto</h1>
        <p className="text-body text-muted-ink">
          Escríbenos, llámanos o pasa por San Borja.
        </p>
      </div>

      <section
        className="band band--surface band--tight"
        aria-label="Formulario y datos de contacto"
      >
        <div className="shell contact-grid">
          <div className="stack">
            {enviado ? (
              <div className="success-panel">
                <span className="info-row__icon" aria-hidden="true">
                  <Icon name="check" size={20} />
                </span>
                <h2 className="text-section">Mensaje enviado</h2>
                <p className="text-body">
                  Gracias por escribirnos. Te respondemos en menos de 24 horas
                  hábiles al correo o al teléfono que nos dejaste.
                </p>
                <div className="d-flex flex-wrap gap-2">
                  <Button onClick={enviarOtro}>Enviar otro mensaje</Button>
                  <Button as={Link} to="/carta" variante="secondary">
                    Ver la carta
                  </Button>
                </div>
              </div>
            ) : (
              <form
                className="form-card"
                ref={formularioRef}
                noValidate
                onSubmit={enviar}
                aria-describedby="contacto-ayuda"
              >
                <div>
                  <h2 className="text-section">Escríbenos</h2>
                  <p
                    className="text-caption text-muted-ink"
                    id="contacto-ayuda"
                  >
                    Los campos con <span aria-hidden="true">*</span> son
                    obligatorios. Respondemos en menos de 24 horas hábiles.
                  </p>
                </div>

                <div className="form-grid">
                  <Campo
                    id="nombre"
                    etiqueta="Nombre completo"
                    error={errorVisible("nombre")}
                  >
                    <input
                      className={`field__control${errorVisible("nombre") ? " is-invalid" : ""}`}
                      id="nombre"
                      name="nombre"
                      type="text"
                      autoComplete="name"
                      value={valores.nombre}
                      onChange={cambiar("nombre")}
                      onBlur={marcarTocado("nombre")}
                      aria-invalid={Boolean(errorVisible("nombre"))}
                      aria-describedby={
                        errorVisible("nombre") ? "nombre-error" : undefined
                      }
                    />
                  </Campo>

                  <Campo
                    id="telefono"
                    etiqueta="Teléfono"
                    error={errorVisible("telefono")}
                  >
                    <input
                      className={`field__control${errorVisible("telefono") ? " is-invalid" : ""}`}
                      id="telefono"
                      name="telefono"
                      type="tel"
                      autoComplete="tel"
                      placeholder="+51 985 117 488"
                      value={valores.telefono}
                      onChange={cambiar("telefono")}
                      onBlur={marcarTocado("telefono")}
                      aria-invalid={Boolean(errorVisible("telefono"))}
                      aria-describedby={
                        errorVisible("telefono") ? "telefono-error" : undefined
                      }
                    />
                  </Campo>

                  <Campo
                    id="correo"
                    etiqueta="Correo"
                    error={errorVisible("correo")}
                  >
                    <input
                      className={`field__control${errorVisible("correo") ? " is-invalid" : ""}`}
                      id="correo"
                      name="correo"
                      type="email"
                      autoComplete="email"
                      placeholder="nombre@correo.com"
                      value={valores.correo}
                      onChange={cambiar("correo")}
                      onBlur={marcarTocado("correo")}
                      aria-invalid={Boolean(errorVisible("correo"))}
                      aria-describedby={
                        errorVisible("correo") ? "correo-error" : undefined
                      }
                    />
                  </Campo>

                  <Campo
                    id="motivo"
                    etiqueta="Motivo"
                    error={errorVisible("motivo")}
                  >
                    <select
                      className={`field__control${errorVisible("motivo") ? " is-invalid" : ""}`}
                      id="motivo"
                      name="motivo"
                      value={valores.motivo}
                      onChange={cambiar("motivo")}
                      onBlur={marcarTocado("motivo")}
                      aria-invalid={Boolean(errorVisible("motivo"))}
                      aria-describedby={
                        errorVisible("motivo") ? "motivo-error" : "motivo-ayuda"
                      }
                    >
                      <option value="">Elige una opción</option>
                      {MOTIVOS_CONTACTO.map((motivo) => (
                        <option key={motivo.value} value={motivo.value}>
                          {motivo.label}
                        </option>
                      ))}
                    </select>
                    {!errorVisible("motivo") ? (
                      <span className="field__hint" id="motivo-ayuda">
                        Si buscas reservar, también puedes hacerlo desde el
                        botón Reservar.
                      </span>
                    ) : null}
                  </Campo>

                  <div className="form-grid__full">
                    <Campo
                      id="mensaje"
                      etiqueta="Mensaje"
                      error={errorVisible("mensaje")}
                    >
                      <textarea
                        className={`field__control${errorVisible("mensaje") ? " is-invalid" : ""}`}
                        id="mensaje"
                        name="mensaje"
                        rows={5}
                        placeholder="Cuéntanos qué necesitas: fecha, personas, ocasión…"
                        value={valores.mensaje}
                        onChange={cambiar("mensaje")}
                        onBlur={marcarTocado("mensaje")}
                        aria-invalid={Boolean(errorVisible("mensaje"))}
                        aria-describedby={
                          errorVisible("mensaje") ? "mensaje-error" : undefined
                        }
                      />
                    </Campo>
                  </div>

                  <div className="form-grid__full">
                    <div
                      className={`check-brand${errorVisible("acepto") ? " is-invalid" : ""}`}
                    >
                      <input
                        className={`form-check-input${errorVisible("acepto") ? " is-invalid" : ""}`}
                        id="acepto"
                        name="acepto"
                        type="checkbox"
                        checked={valores.acepto}
                        onChange={cambiar("acepto")}
                        onBlur={marcarTocado("acepto")}
                        aria-invalid={Boolean(errorVisible("acepto"))}
                        aria-describedby={
                          errorVisible("acepto") ? "acepto-error" : undefined
                        }
                      />
                      <label className="form-check-label" htmlFor="acepto">
                        {TERMINOS_TEXTO}
                      </label>
                    </div>
                    {errorVisible("acepto") ? (
                      <span
                        className="field__error"
                        id="acepto-error"
                        role="alert"
                      >
                        <Icon name="alert" size={14} />
                        {errorVisible("acepto")}
                      </span>
                    ) : null}
                  </div>
                </div>

                <div className="d-flex flex-wrap align-items-center gap-2">
                  <Button type="submit" iconoDerecha="arrow-right">
                    Enviar mensaje
                  </Button>
                  <span className="text-caption text-muted-ink">
                    Respondemos en menos de 24 horas hábiles.
                  </span>
                </div>
              </form>
            )}

            {/* El historial vive fuera del formulario: al enviar se
              reemplaza el formulario, no la lista de mensajes. */}
            {mensajes.length > 0 ? (
              <div className="rail-card">
                <div className="d-flex align-items-center justify-content-between gap-2">
                  <h3 className="text-card-title">
                    Tus mensajes en este navegador
                  </h3>
                  <Button
                    variante="ghost"
                    tamano="sm"
                    onClick={limpiarMensajes}
                  >
                    Borrar historial
                  </Button>
                </div>
                <ul className="history-list">
                  {mensajes.slice(0, 3).map((mensaje) => (
                    <li key={mensaje.id}>
                      <span className="text-body-strong">
                        {mensaje.nombre} · {etiquetaMotivo(mensaje.motivo)}
                      </span>
                      <span className="text-caption text-muted-ink">
                        {fechaLegible(mensaje.creadoEn)}
                        {mensaje.resumen ? ` · ${mensaje.resumen}` : ""}
                      </span>
                    </li>
                  ))}
                </ul>
                <p className="text-caption text-muted-ink">
                  Se guardan solo en este navegador, como demostración de
                  persistencia sin backend.
                </p>
              </div>
            ) : null}
          </div>

          <div className="stack">
            <div className="info-card">
              <h2 className="text-card-title">Datos de contacto</h2>

              <div className="info-row">
                <span className="info-row__icon" aria-hidden="true">
                  <Icon name="map-pin" size={18} />
                </span>
                <span className="info-row__text">
                  <span className="info-row__label">Dirección</span>
                  <span className="text-body">{CONTACTO.direccion}</span>
                  <a
                    className="text-caption"
                    href="https://maps.google.com/?q=Av.+San+Borja+Norte+401,+Lima"
                    target="_blank"
                    rel="noreferrer"
                  >
                    Cómo llegar
                  </a>
                </span>
              </div>

              <div className="info-row">
                <span className="info-row__icon" aria-hidden="true">
                  <Icon name="phone" size={18} />
                </span>
                <span className="info-row__text">
                  <span className="info-row__label">Teléfonos</span>
                  <a className="text-body" href={CONTACTO.telefonoFijoEnlace}>
                    {CONTACTO.telefonoFijo}
                  </a>
                  <a className="text-body" href={CONTACTO.celularEnlace}>
                    {CONTACTO.celular}
                  </a>
                </span>
              </div>

              <div className="info-row">
                <span className="info-row__icon" aria-hidden="true">
                  <Icon name="mail" size={18} />
                </span>
                <span className="info-row__text">
                  <span className="info-row__label">Correo</span>
                  <a className="text-body" href={`mailto:${CONTACTO.correo}`}>
                    {CONTACTO.correo}
                  </a>
                </span>
              </div>

              <Button
                as="a"
                href={CONTACTO.whatsappUrl}
                target="_blank"
                rel="noreferrer"
                variante="whatsapp"
                icono="whatsapp"
              >
                WhatsApp
              </Button>
            </div>

            <div className="info-card">
              <div className="d-flex align-items-center justify-content-between gap-2">
                <h2 className="text-card-title">Horarios</h2>
                <Badge tono={estado.abierto ? "success" : "danger"}>
                  {estado.abierto ? "Abierto ahora" : "Cerrado ahora"}
                </Badge>
              </div>
              {HORARIOS_TEXTO.map((horario) => (
                <span key={horario.nombre} className="d-flex flex-column">
                  <span className="text-body-strong">{horario.nombre}</span>
                  <span className="text-body text-muted-ink">
                    {horario.detalle}
                  </span>
                </span>
              ))}
              <p className="text-caption text-muted-ink">{estado.mensaje}</p>
            </div>

            <div className="info-card">
              <h2 className="text-card-title">Reservas para grupos</h2>
              <p className="text-body text-muted-ink">
                De 6 a 20 personas. Para grupos más grandes coordinamos un menú
                cerrado.
              </p>
              <Button
                as="a"
                href={CONTACTO.whatsappUrl}
                target="_blank"
                rel="noreferrer"
                variante="secondary"
                icono="whatsapp"
              >
                Consultar por WhatsApp
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section
        className="band band--alt band--tight"
        aria-labelledby="contacto-mapa"
      >
        <div className="shell">
          <h2 className="text-section mb-3" id="contacto-mapa">
            Cómo llegar
          </h2>
          <div className="map-frame">
            <Photo
              src={IMAGENES.mapa}
              alt="Mapa de ubicación en San Borja"
              label="Mapa · Av. San Borja Norte 401"
              ratio="wide"
            />
          </div>
          <p className="text-caption text-muted-ink mt-2">
            {CONTACTO.direccion}
          </p>
        </div>
      </section>

      <section
        className="band band--surface band--tight"
        aria-labelledby="libro-reclamaciones"
      >
        <div className="shell d-flex flex-wrap align-items-center gap-3">
          <span className="value-card__icon" aria-hidden="true">
            <Icon name="book" size={24} />
          </span>
          <div className="d-flex flex-column gap-1 flex-grow-1">
            <h2 className="text-card-title" id="libro-reclamaciones">
              Libro de reclamaciones
            </h2>
            <p className="text-caption text-muted-ink">
              Conforme al Código de Protección y Defensa del Consumidor (Ley
              29571).
            </p>
          </div>
          <Button
            as="a"
            href={CONTACTO.libroReclamaciones}
            target="_blank"
            rel="noreferrer"
            variante="secondary"
          >
            Abrir libro de reclamaciones
          </Button>
        </div>
      </section>

      <ToastBrand
        mostrar={Boolean(aviso)}
        titulo={aviso?.titulo}
        mensaje={aviso?.mensaje}
        tono={aviso?.tono}
        onClose={() => setAviso(null)}
      />
    </>
  );
};
