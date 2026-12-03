import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  Badge,
  Button,
  Chip,
  EmptyState,
  Icon,
  Photo,
  Rating,
  SectionHeading,
} from "@/components/ui";
import {
  CONTACTO,
  HERO_SLIDES,
  IMAGENES,
  PASOS_RESERVA,
  RESENAS,
} from "@/content/sitio";
import { esFechaValida, hoyISO } from "@/lib/horario";
import { guardar, CLAVE_SELECCION_RESERVA } from "@/services/storage";
import { useSite } from "@/store/siteContexto";
import { fotoUrl } from "@/services/foto";
import { useRecursoPublico } from "./useRecursoPublico";

const INTERVALO_HERO = 6000;

/** Devuelve true si el usuario pidio reducir el movimiento. */
const useMovimientoReducido = () => {
  const [reducido, setReducido] = useState(false);

  useEffect(() => {
    const consulta = window.matchMedia("(prefers-reduced-motion: reduce)");
    const actualizar = () => setReducido(consulta.matches);
    actualizar();
    consulta.addEventListener("change", actualizar);
    return () => consulta.removeEventListener("change", actualizar);
  }, []);

  return reducido;
};

const Hero = () => {
  const [slide, setSlide] = useState(0);
  const [pausado, setPausado] = useState(false);
  const movimientoReducido = useMovimientoReducido();
  const total = HERO_SLIDES.length;
  const actual = HERO_SLIDES[slide];

  useEffect(() => {
    if (pausado || movimientoReducido) return undefined;
    const temporizador = window.setInterval(
      () => setSlide((indice) => (indice + 1) % total),
      INTERVALO_HERO,
    );
    return () => window.clearInterval(temporizador);
  }, [pausado, movimientoReducido, total]);

  const mover = (paso) => setSlide((indice) => (indice + paso + total) % total);

  return (
    <section
      className="hero"
      aria-label="Portada"
      aria-roledescription="carrusel"
      onMouseEnter={() => setPausado(true)}
      onMouseLeave={() => setPausado(false)}
      onFocus={() => setPausado(true)}
      onBlur={() => setPausado(false)}
      onKeyDown={(evento) => {
        if (evento.key === "ArrowRight") mover(1);
        if (evento.key === "ArrowLeft") mover(-1);
      }}
    >
      <div className="hero__media">
        <Photo
          src={actual.src}
          alt={actual.label}
          label={actual.label}
          ratio="hero"
          flush
          cargarDiferido={false}
        />
      </div>
      <div className="hero__scrim" aria-hidden="true" />

      <div className="shell hero__inner">
        <div className="hero__content">
          <span className="hero__eyebrow">{actual.eyebrow}</span>
          <h1 className="text-hero hero__title">{actual.title}</h1>
          <p className="hero__lead">{actual.lead}</p>
          <div className="hero__actions">
            <Button as={Link} to="/login" tamano="lg">
              Reservar mesa
            </Button>
            <Button as={Link} to="/carta" variante="onDark" tamano="lg">
              Ver la carta
            </Button>
          </div>

          <div className="hero__controls" aria-live="polite">
            <button
              type="button"
              className="hero__arrow"
              onClick={() => mover(-1)}
              aria-label="Anterior"
            >
              <Icon name="chevron-left" size={18} />
            </button>
            <div className="hero__dots">
              {HERO_SLIDES.map((item, indice) => (
                <button
                  key={item.id}
                  type="button"
                  className="hero__dot"
                  aria-current={indice === slide ? "true" : "false"}
                  aria-label={`Ir a la imagen ${indice + 1} de ${total}`}
                  onClick={() => setSlide(indice)}
                />
              ))}
            </div>
            <button
              type="button"
              className="hero__arrow"
              onClick={() => mover(1)}
              aria-label="Siguiente"
            >
              <Icon name="chevron-right" size={18} />
            </button>
            <span className="hero__count">
              {slide + 1} / {total}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};

const TiraDeEstado = ({ estado, cargando, error, reintentar }) => {
  if (cargando) return <div className="status-strip" role="status"> <div className="shell status-strip__inner">Cargando estado del local…</div></div>;
  if (error) return <div className="status-strip"><div className="shell status-strip__inner" role="alert">No pudimos cargar el estado. <Button variante="ghost" tamano="sm" onClick={reintentar}>Reintentar</Button></div></div>;

  return (
    <div className="status-strip">
      <div className="shell status-strip__inner">
        <span className="status-strip__item">
          <span
            className={`status-strip__dot${estado.abierto ? "" : " status-strip__dot--closed"}`}
            aria-hidden="true"
          />
          <strong>{estado.mensaje}</strong>
        </span>
        <span className="status-strip__item status-strip__note">
          <Icon name="users" size={16} />
          Atención en salón y terraza, sin reserva para grupos grandes.
        </span>
        <a className="btn btn-brand btn-brand-ghost ms-auto" href="#horarios">
          Ver horarios
        </a>
      </div>
    </div>
  );
};

const Historia = () => (
  <section className="band band--alt" aria-labelledby="inicio-historia">
    <div className="shell split">
      <div className="split__text">
        <Badge tono="neutral">Desde 2006</Badge>
        <h2 className="text-section" id="inicio-historia">
          Tradición y peruanidad en cada receta
        </h2>
        <p className="text-body text-muted-ink">
          EL HUARIKE es un concepto gastronómico que exhibe lo más clásico de la
          comida marina peruana, con lo mejor en pescados y mariscos, un
          servicio de primera y un ambiente que transporta al consumidor a un
          lugar remoto, en donde el placer es el protagonista.
        </p>
        <p className="text-body text-muted-ink">
          El nombre EL HUARIKE hace referencia a los tradicionales “huarikes”
          limeños, lugares famosos aunque de perfil bajo, en donde uno podía
          comer muy sabroso.
        </p>
        <Button
          as={Link}
          to="/nosotros"
          variante="ghost"
          iconoDerecha="arrow-right"
        >
          Conoce nuestra historia
        </Button>
      </div>
      <Photo
        src={IMAGENES.historiaInicio}
        alt="Salón de El Huarike en servicio"
        label="Salón de El Huarike"
        ratio="landscape"
      />
    </div>
  </section>
);

const Especialidades = () => {
  const { datos, cargando, error, recargar } = useRecursoPublico("especialidades");
  const platos = datos?.especialidades ?? [];

  return (
    <section
      className="band band--surface"
      aria-labelledby="inicio-especialidades"
    >
      <div className="shell">
        <SectionHeading
          eyebrow="Nuestras especialidades"
          titulo="Lo que más se pide"
          descripcion="Ven y prueba los mejores platos marinos de nuestra carta con una sazón que sólo en El Huarike podrás encontrar."
          id="inicio-especialidades"
          accion={
            <Button as={Link} to="/carta" variante="secondary">
              Ver la carta completa
            </Button>
          }
        />

        {cargando ? <p className="text-body text-muted-ink" role="status">Cargando especialidades…</p> : null}
        {error ? <EmptyState icono="alert" titulo="No pudimos cargar las especialidades" mensaje="Inténtalo de nuevo en un momento." accion={<Button variante="secondary" onClick={recargar}>Reintentar</Button>} /> : null}
        {!cargando && !error && platos.length === 0 ? <EmptyState icono="book" titulo="No hay especialidades disponibles" mensaje="Vuelve pronto para conocer nuestros platos destacados." /> : null}
        {!cargando && !error ? <div className="row g-3">
          {platos.map((plato) => (
            <div className="col-12 col-md-6 col-xl-3" key={plato.id}>
              <article className="card-brand card-brand--hover">
                <Photo
                  src={fotoUrl(plato.foto)}
                  alt={plato.nombre}
                  label={plato.nombre}
                  ratio="card"
                  className="card-brand__media"
                />
                <div className="card-brand__body">
                  <div className="d-flex align-items-start justify-content-between gap-2">
                    <h3 className="text-card-title">{plato.nombre}</h3>
                    <span className="price">S/ {plato.precio}</span>
                  </div>
                  <p className="text-body text-muted-ink">{plato.descripcion}</p>
                  {plato.etiquetas?.[0] ? (
                    <div>
                      <Badge tono="accent">{plato.etiquetas[0]}</Badge>
                    </div>
                  ) : null}
                </div>
              </article>
            </div>
          ))}
        </div> : null}
      </div>
    </section>
  );
};

const WidgetReserva = () => {
  const { borrador, actualizarBorrador } = useSite();
  // Se captura una sola vez, al montar: describe lo que vino del almacenamiento.
  const [recuperado] = useState(() =>
    Boolean(borrador.fecha || borrador.turno),
  );
  const [tocado, setTocado] = useState(false);

  const fecha = borrador.fecha || hoyISO();
  const personas = Number(borrador.personas) || 1;
  const { datos: datosTurnos, cargando: cargandoTurnos, error: errorTurnos, recargar: recargarTurnos } = useRecursoPublico("turnos");
  const { datos: disponibilidad, cargando: cargandoDisponibilidad } = useRecursoPublico("disponibilidad", { query: { fecha, personas } });
  const turnos = datosTurnos?.turnos ?? [];
  const slotsPorTurno = (disponibilidad?.slots ?? []).reduce((resultado, slot) => {
    resultado[slot.turno] = [...(resultado[slot.turno] ?? []), slot];
    return resultado;
  }, {});
  const errores = {};

  if (!borrador.fecha) {
    errores.fecha = "Elige la fecha de tu reserva";
  } else if (!esFechaValida(borrador.fecha)) {
    errores.fecha = "No puedes reservar para una fecha que ya pasó";
  }

  if (!borrador.turno) {
    errores.turno = "Elige el turno";
  } else if (!turnos.some((turno) => turno.id === borrador.turno)) {
    errores.turno = "Ese turno no se sirve ese día";
  }

  const grupoGrande = borrador.personas > 12;
  const hayErrores = Object.keys(errores).length > 0;

  return (
    <div className="rail-card">
      <h3 className="text-card-title">Reserva en 3 pasos</h3>
      {recuperado ? (
        <p className="status-strip__note">
          Recuperamos tu última selección guardada en este navegador.
        </p>
      ) : null}

      <div className="field">
        <label className="field__label" htmlFor="reserva-fecha">
          Fecha
          <span className="field__required" aria-hidden="true">
            *
          </span>
        </label>
        <input
          className={`field__control${tocado && errores.fecha ? " is-invalid" : ""}`}
          id="reserva-fecha"
          type="date"
          min={hoyISO()}
          value={borrador.fecha ?? ""}
          onChange={(evento) =>
            actualizarBorrador({ fecha: evento.target.value || null })
          }
          onBlur={() => setTocado(true)}
          aria-invalid={Boolean(tocado && errores.fecha)}
          aria-describedby={
            tocado && errores.fecha ? "reserva-fecha-error" : undefined
          }
        />
        {tocado && errores.fecha ? (
          <span className="field__error" id="reserva-fecha-error" role="alert">
            <Icon name="alert" size={14} />
            {errores.fecha}
          </span>
        ) : null}
      </div>

      <div className="field">
        <label className="field__label" htmlFor="reserva-personas">
          Personas
          <span className="field__required" aria-hidden="true">
            *
          </span>
        </label>
        <input
          className="field__control"
          id="reserva-personas"
          type="number"
          min={1}
          max={6}
          value={borrador.personas}
          onChange={(evento) =>
            actualizarBorrador({ personas: evento.target.value })
          }
          aria-describedby={grupoGrande ? "reserva-grupo" : undefined}
        />
        {grupoGrande ? (
          <span className="field__hint" id="reserva-grupo">
            Para grupos de más de 12 personas{" "}
            <a href={CONTACTO.whatsappUrl} target="_blank" rel="noreferrer">
              escríbenos por WhatsApp
            </a>
            .
          </span>
        ) : null}
      </div>

      <div className="field">
        <span className="field__label" id="reserva-turno-label">
          Turno
          <span className="field__required" aria-hidden="true">
            *
          </span>
        </span>
        {cargandoTurnos ? <p className="field__hint" role="status">Cargando turnos…</p> : null}
        {errorTurnos ? <EmptyState icono="alert" titulo="No pudimos cargar los turnos" accion={<Button variante="secondary" onClick={recargarTurnos}>Reintentar</Button>} /> : null}
        <div
          className="chip-row"
          role="group"
          aria-labelledby="reserva-turno-label"
          aria-describedby={
            tocado && errores.turno ? "reserva-turno-error" : undefined
          }
        >
          {turnos.map((turno) => (
            <Chip
              key={turno.id}
              activo={borrador.turno === turno.id}
              onClick={() => actualizarBorrador({ turno: turno.id })}
            >
              {turno.nombre} · {turno.slots?.join(" · ")}
            </Chip>
          ))}
        </div>
        {!cargandoDisponibilidad && borrador.turno && slotsPorTurno[borrador.turno] ? <p className="field__hint" role="status">{slotsPorTurno[borrador.turno].map((slot) => `${slot.hora}: ${slot.resumen}`).join(" · ")}</p> : null}
        {tocado && errores.turno ? (
          <span className="field__error" id="reserva-turno-error" role="alert">
            <Icon name="alert" size={14} />
            {errores.turno}
          </span>
        ) : null}
      </div>

      <Button
        as={Link}
        to="/login"
        disabled={hayErrores}
        aria-describedby={hayErrores ? "reserva-fecha-error" : undefined}
        onClick={() =>
          // Fecha y personas viajan con el click; el turno y la hora se
          // eligen de nuevo en /reservar.
          guardar(CLAVE_SELECCION_RESERVA, {
            fecha: borrador.fecha,
            personas: Number(borrador.personas) || 1,
          })
        }
      >
        Reservar mesa
      </Button>
      <p className="field__hint">
        Guardamos tu selección en este navegador para el siguiente paso.
      </p>
    </div>
  );
};

const ReservaEnPasos = () => (
  <section
    className="band band--alt"
    id="horarios"
    aria-labelledby="inicio-reserva"
  >
    <div className="shell">
      <SectionHeading
        eyebrow="Reserva fácil"
        titulo="Reserva en 3 pasos"
        descripcion="Sin llamadas ni esperas. Elige la fecha, el turno y confirma en el siguiente paso."
        id="inicio-reserva"
      />

      <div className="split">
        <div className="step-list">
          {PASOS_RESERVA.map((paso) => (
            <article className="step" key={paso.numero}>
              <span className="step__number" aria-hidden="true">
                {paso.numero}
              </span>
              <h3 className="text-card-title">{paso.titulo}</h3>
              <p className="text-body text-muted-ink">{paso.detalle}</p>
            </article>
          ))}
        </div>
        <WidgetReserva />
      </div>
    </div>
  </section>
);

const PromocionesVigentes = () => {
  const { datos, cargando, error, recargar } = useRecursoPublico("promociones");
  const destacadas = (datos?.promociones ?? []).slice(0, 2);

  return (
    <section className="band band--surface" aria-labelledby="inicio-promos">
      <div className="shell">
        <SectionHeading
          eyebrow="Solo por temporada"
          titulo="Promociones vigentes"
          id="inicio-promos"
          accion={
            <Button as={Link} to="/promociones" variante="ghost">
              Ver todas las promociones
            </Button>
          }
        />

        {cargando ? <p className="text-body text-muted-ink" role="status">Cargando promociones…</p> : null}
        {error ? <EmptyState icono="alert" titulo="No pudimos cargar las promociones" mensaje="Inténtalo de nuevo en un momento." accion={<Button variante="secondary" onClick={recargar}>Reintentar</Button>} /> : null}
        {!cargando && !error && destacadas.length === 0 ? <EmptyState icono="book" titulo="No hay promociones vigentes" mensaje="Vuelve pronto para conocer nuevas ofertas." /> : null}
        {!cargando && !error ? <div className="row g-3">
          {destacadas.map((promo) => (
            <div className="col-12 col-lg-6" key={promo.id}>
              <article className="promo-card">
                <Photo
                  src={fotoUrl(promo.foto)}
                  alt={promo.nombre}
                  label={promo.nombre}
                  ratio="landscape"
                  className="promo-card__media"
                />
                <div className="promo-card__body">
                  <Badge tono="info">{promo.vigencia}</Badge>
                  <h3 className="text-card-title">{promo.nombre}</h3>
                  <div className="card-brand__footer">
                    <span className="price price--lg">{promo.precio_texto}</span>
                    <Button as={Link} to="/promociones" variante="secondary">
                      Ver la promo
                    </Button>
                  </div>
                </div>
              </article>
            </div>
          ))}
        </div> : null}
      </div>
    </section>
  );
};

const Resenas = () => (
  <section className="band band--alt" aria-labelledby="inicio-resenas">
    <div className="shell">
      <SectionHeading
        titulo="Lo que dicen nuestros clientes"
        eyebrow="Reseñas"
        id="inicio-resenas"
        descripcion="Reseñas reales de Google, sin editar."
      />
      <div className="row g-3">
        {RESENAS.map((resena) => (
          <div className="col-12 col-lg-4" key={resena.id}>
            <article className="quote-card">
              <Rating
                valor={resena.valor}
                etiqueta={`Calificación de ${resena.autor}`}
              />
              <blockquote className="text-body m-0">“{resena.cita}”</blockquote>
              <span className="text-body-strong mt-auto">{resena.autor}</span>
              <span className="text-caption text-muted-ink">
                {resena.origen}
              </span>
            </article>
          </div>
        ))}
      </div>
    </div>
  </section>
);

const Ubicacion = ({ estado, horarios = [] }) => {

  return (
    <section
      className="band band--surface"
      id="ubicacion"
      aria-labelledby="inicio-ubicacion"
    >
      <div className="shell split">
        <div className="map-frame">
          <Photo
            src={IMAGENES.mapa}
            alt="Mapa de ubicación en San Borja"
            label="Mapa · Av. San Borja Norte 401"
            ratio="wide"
          />
        </div>

        <div className="info-card">
          <div className="d-flex align-items-center justify-content-between gap-2">
            <h2 className="text-section" id="inicio-ubicacion">
              Dónde estamos
            </h2>
            <Badge tono={estado.abierto ? "success" : "danger"}>
              {estado.abierto ? "Abierto ahora" : "Cerrado ahora"}
            </Badge>
          </div>

          <div className="info-row">
            <span className="info-row__icon" aria-hidden="true">
              <Icon name="map-pin" size={18} />
            </span>
            <span className="info-row__text">
              <span className="info-row__label">Dirección</span>
              <span className="text-body">{CONTACTO.direccion}</span>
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

          <hr className="divider" />

          {horarios.map((horario) => (
            <span key={horario.nombre} className="d-flex flex-column">
              <span className="text-body-strong">{horario.nombre}</span>
              <span className="text-body text-muted-ink">
              {horario.dias?.map((dia) => ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"][dia]).join(", ")} · {horario.abre} a {horario.cierra}
              </span>
            </span>
          ))}

          <Button
            as="a"
            href="https://maps.google.com/?q=Av.+San+Borja+Norte+401,+Lima"
            target="_blank"
            rel="noreferrer"
            variante="secondary"
            icono="map-pin"
          >
            Cómo llegar
          </Button>
        </div>
      </div>
    </section>
  );
};

export const Inicio = () => {
  const { datos, cargando, error, recargar } = useRecursoPublico("horarios");
  const estado = datos?.estado;
  return <>
    <Hero />
    <TiraDeEstado estado={estado} cargando={cargando} error={error} reintentar={recargar} />
    <Historia />
    <Especialidades />
    <ReservaEnPasos />
    <PromocionesVigentes />
    <Resenas />
    <Ubicacion estado={estado ?? { abierto: false }} horarios={datos?.horarios} />

    <section className="band band--ink" aria-labelledby="inicio-cta">
      <div className="shell text-center d-flex flex-column align-items-center gap-3">
        <h2 className="text-section" id="inicio-cta">
          ¿Te esperamos hoy?
        </h2>
        <p className="text-white">Reserva en menos de un minuto.</p>
        <div className="d-flex flex-wrap gap-2 justify-content-center">
          <Button as={Link} to="/login" tamano="lg">
            Reservar mesa
          </Button>
          <Button
            as="a"
            href={CONTACTO.whatsappUrl}
            target="_blank"
            rel="noreferrer"
            variante="onDark"
            tamano="lg"
            icono="whatsapp"
          >
            Escríbenos por WhatsApp
          </Button>
        </div>
      </div>
    </section>
  </>;
};
