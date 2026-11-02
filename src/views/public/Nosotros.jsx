import { Link } from "react-router-dom";

import { Badge, Button, Icon, Photo, SectionHeading } from "@/components/ui";
import {
  CONTACTO,
  DIFERENCIALES,
  EQUIPO,
  HISTORIA,
  HITOS,
  IMAGENES,
  MARCA,
} from "@/content/sitio";

export const Nosotros = () => (
  <>
    <section className="page-hero" aria-labelledby="nosotros-titulo">
      <div className="page-hero__media">
        <Photo
          src={IMAGENES.nosotrosHero}
          alt="Fachada de El Huarike en San Borja"
          label="Fachada de El Huarike"
          ratio="hero"
          flush
          cargarDiferido={false}
        />
      </div>
      <div className="hero__scrim" aria-hidden="true" />
      <div className="shell">
        <div className="page-hero__inner">
          <nav className="breadcrumb-brand" aria-label="Ruta de navegación">
            <Link to="/" style={{ color: "rgba(255,255,255,0.8)" }}>
              Inicio
            </Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">Nosotros</span>
          </nav>
          <h1 className="text-hero hero__title" id="nosotros-titulo">
            Nosotros
          </h1>
          <p
            className="text-subtitle"
            style={{ color: "rgba(255,255,255,0.88)" }}
          >
            {MARCA.slogan}
          </p>
        </div>
      </div>
    </section>

    <section className="band band--surface" aria-labelledby="nosotros-historia">
      <div className="shell split">
        <div className="split__text">
          <Badge tono="accent">Desde 2006</Badge>
          <h2 className="text-section" id="nosotros-historia">
            Nuestra historia
          </h2>
          {HISTORIA.map((parrafo) => (
            <p className="text-body text-muted-ink" key={parrafo.slice(0, 24)}>
              {parrafo}
            </p>
          ))}
        </div>
        <Photo
          src={IMAGENES.historiaNosotros}
          alt="Equipo de cocina de El Huarike"
          label="Equipo de cocina"
          ratio="landscape"
        />
      </div>
    </section>

    <section className="band band--alt" aria-labelledby="nosotros-timeline">
      <div className="shell">
        <SectionHeading
          eyebrow="Línea de tiempo"
          titulo="Cómo crecimos"
          id="nosotros-timeline"
          descripcion="Cuatro hitos desde la apertura del local en San Borja."
        />
        <div className="timeline">
          {HITOS.map((hito) => (
            <article className="timeline__item" key={hito.anio}>
              <span className="timeline__year">{hito.anio}</span>
              <h3 className="text-card-title">{hito.titulo}</h3>
              <p className="text-body text-muted-ink">{hito.detalle}</p>
            </article>
          ))}
        </div>
      </div>
    </section>

    <section className="band band--surface" aria-labelledby="nosotros-valores">
      <div className="shell">
        <SectionHeading
          eyebrow="Lo que nos hace El Huarike"
          titulo="Tres cosas que no cambiamos"
          id="nosotros-valores"
        />
        <div className="row g-3">
          {DIFERENCIALES.map((valor) => (
            <div className="col-12 col-md-4" key={valor.id}>
              <article className="value-card">
                <span className="value-card__icon" aria-hidden="true">
                  <Icon name={valor.icono} size={24} />
                </span>
                <h3 className="text-card-title">{valor.titulo}</h3>
                <p className="text-body text-muted-ink">{valor.detalle}</p>
              </article>
            </div>
          ))}
        </div>
      </div>
    </section>

    <section className="band band--alt" aria-labelledby="nosotros-equipo">
      <div className="shell">
        <SectionHeading
          eyebrow="Equipo"
          titulo="Quiénes te atienden"
          id="nosotros-equipo"
          descripcion="Un equipo chico que se conoce de memoria."
        />
        <div className="row g-3">
          {EQUIPO.map((persona) => (
            <div className="col-12 col-md-4" key={persona.id}>
              <article className="team-card">
                <Photo
                  src={persona.foto}
                  alt={`${persona.nombre}, ${persona.rol}`}
                  label={persona.nombre}
                  ratio="square"
                  redonda
                />
                <h3 className="text-card-title">{persona.nombre}</h3>
                <span className="text-caption text-muted-ink">
                  {persona.rol}
                </span>
                <p className="text-body text-muted-ink">“{persona.frase}”</p>
              </article>
            </div>
          ))}
        </div>
      </div>
    </section>

    <section className="band band--ink" aria-labelledby="nosotros-cta">
      <div className="shell text-center d-flex flex-column align-items-center gap-3">
        <h2 className="text-section" id="nosotros-cta">
          Ven a probarlo
        </h2>
        <p className="text-white">
          La frescura de nuestro mar en un solo lugar, desde 2006.
        </p>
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
  </>
);
