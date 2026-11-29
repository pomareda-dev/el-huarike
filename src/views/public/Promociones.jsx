import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  Badge,
  Button,
  Chip,
  EmptyState,
  Icon,
  Photo,
  SectionHeading,
  ToastBrand,
} from "@/components/ui";
import { CONTACTO, FILTROS_PROMOCIONES } from "@/content/sitio";
import { fotoUrl } from "@/services/foto";
import { useSite } from "@/store/siteContexto";
import { useRecursoPublico } from "./useRecursoPublico";

/** Copia al portapapeles con respaldo para navegadores sin `clipboard`. */
const copiarAlPortapapeles = async (texto) => {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(texto);
    return true;
  }

  const area = document.createElement("textarea");
  area.value = texto;
  area.setAttribute("readonly", "");
  area.style.position = "fixed";
  area.style.opacity = "0";
  document.body.appendChild(area);
  area.select();

  try {
    return document.execCommand("copy");
  } finally {
    document.body.removeChild(area);
  }
};

const PASOS_PROMO = [
  {
    numero: 1,
    titulo: "Elige la promo",
    detalle:
      "Revisa el horario y las condiciones de la promoción que te interesa.",
  },
  {
    numero: 2,
    titulo: "Reserva y menciona el código",
    detalle: "Guarda el código: se aplica al confirmar tu reserva.",
  },
  {
    numero: 3,
    titulo: "Presenta el código en el local",
    detalle: "Muéstralo en caja al momento de pedir.",
  },
];

export const Promociones = () => {
  const [filtro, setFiltro] = useState(FILTROS_PROMOCIONES[0].id);
  const [aviso, setAviso] = useState(null);
  const { seleccionarPromocion } = useSite();
  const navigate = useNavigate();
  const { datos, cargando, error, recargar } = useRecursoPublico("promociones", {
    query: filtro === "todas" ? undefined : { categoria: filtro },
  });
  const promociones = useMemo(
    () => (datos?.promociones ?? []).map((promo) => ({
      ...promo,
      precio: promo.precio_texto,
      foto: fotoUrl(promo.foto),
      label: promo.nombre,
    })),
    [datos],
  );

  const destacada = promociones.find((promo) => promo.destacada);
  const resto = useMemo(
    () =>
      promociones.filter((promo) => !promo.destacada).filter(
        (promo) => filtro === "todas" || promo.categoria === filtro,
      ),
    [filtro, promociones],
  );

  const reservarConPromo = (promo) => {
    seleccionarPromocion(promo.codigo, promo.nombre);
    navigate("/login");
  };

  const copiarCodigo = async (promo) => {
    try {
      const copiado = await copiarAlPortapapeles(promo.codigo);
      setAviso(
        copiado
          ? {
              tono: "success",
              titulo: "Código copiado",
              mensaje: `Pega ${promo.codigo} al reservar.`,
            }
          : {
              tono: "info",
              titulo: "Copia manual",
              mensaje: `Selecciona el código ${promo.codigo} y cópialo.`,
            },
      );
    } catch {
      setAviso({
        tono: "danger",
        titulo: "No pudimos copiar el código",
        mensaje: `Anótalo manualmente: ${promo.codigo}`,
      });
    }
  };

  return (
    <>
      <div className="shell page-head">
        <nav className="breadcrumb-brand" aria-label="Ruta de navegación">
          <Link to="/">Inicio</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Promociones</span>
        </nav>
        <h1 className="text-page-title">Promociones</h1>
        <p className="text-body text-muted-ink">
          Ofertas de temporada para compartir en mesa.
        </p>
        <div className="chip-row">
          {FILTROS_PROMOCIONES.map((opcion) => (
            <Chip
              key={opcion.id}
              activo={filtro === opcion.id}
              onClick={() => setFiltro(opcion.id)}
            >
              {opcion.label}
            </Chip>
          ))}
        </div>
      </div>

      {cargando ? <p className="shell text-body text-muted-ink" role="status">Cargando promociones…</p> : null}
      {error ? (
        <div className="shell"><EmptyState icono="alert" titulo="No pudimos cargar las promociones" mensaje="Inténtalo de nuevo en un momento." accion={<Button variante="secondary" onClick={recargar}>Reintentar</Button>} /></div>
      ) : null}
      {!cargando && !error && destacada ? (
        <section
          className="band band--alt band--tight"
          aria-labelledby="promo-destacada"
        >
          <div className="shell">
            <h2 className="visually-hidden" id="promo-destacada">
              Promoción destacada
            </h2>
            <article className="promo-featured">
              <Photo
                src={destacada.foto}
                alt={destacada.label}
                label={destacada.label}
                ratio="landscape"
              />

              <div className="promo-featured__body">
                <Badge tono="accent">{destacada.vigencia}</Badge>
                <h3 className="text-section">{destacada.nombre}</h3>
                <ul className="promo-conditions">
                  {destacada.condiciones.map((condicion) => (
                    <li key={condicion}>
                      <Icon name="check" size={14} />
                      {condicion}
                    </li>
                  ))}
                </ul>

                <div className="promo-code">
                  <Icon name="book" size={18} />
                  <span className="promo-code__value">{destacada.codigo}</span>
                  <Button
                    variante="ghost"
                    tamano="sm"
                    className="ms-auto"
                    onClick={() => copiarCodigo(destacada)}
                  >
                    Copiar código
                  </Button>
                </div>

                <div className="d-flex flex-wrap gap-2">
                  <Button onClick={() => reservarConPromo(destacada)}>
                    Reservar con esta promo
                  </Button>
                  <span className="price price--lg align-self-center">
                    {destacada.precio}
                  </span>
                </div>
              </div>
            </article>
          </div>
        </section>
      ) : null}

      <section className="band band--surface" aria-labelledby="promos-todas">
        <div className="shell">
          <SectionHeading
            eyebrow="Vigentes"
            titulo="Todas las promociones"
            id="promos-todas"
            descripcion="Cada promo tiene su horario y sus condiciones: están escritas para que no haya sorpresas al pagar."
          />

          {!cargando && !error && resto.length === 0 ? (
            <p className="text-body text-muted-ink" role="status">
              No hay promociones en este filtro. Prueba con “Todas”.
            </p>
          ) : !cargando && !error ? (
            <div className="row g-3">
              {resto.map((promo) => (
                <div className="col-12 col-md-6" key={promo.id}>
                  <article className="promo-card">
                    <Photo
                      src={promo.foto}
                      alt={promo.label}
                      label={promo.label}
                      ratio="wide"
                      className="promo-card__media"
                    />
                    <div className="promo-card__body">
                      <Badge tono="info">{promo.vigencia}</Badge>
                      <h3 className="text-card-title">{promo.nombre}</h3>
                      <ul className="promo-conditions">
                        {promo.condiciones.map((condicion) => (
                          <li key={condicion}>
                            <Icon name="check" size={14} />
                            {condicion}
                          </li>
                        ))}
                      </ul>
                      <div className="card-brand__footer">
                        <span className="price price--lg">{promo.precio}</span>
                        <Button
                          variante="secondary"
                          onClick={() => reservarConPromo(promo)}
                          aria-label={`Reservar con la promoción ${promo.nombre}`}
                        >
                          Reservar
                        </Button>
                      </div>
                    </div>
                  </article>
                </div>
              ))}
            </div>
          ) : null}
        </div>
      </section>

      <section className="band band--alt" aria-labelledby="promos-como-usar">
        <div className="shell">
          <SectionHeading
            titulo="Cómo usar una promo"
            eyebrow="Tres pasos"
            id="promos-como-usar"
            descripcion="No acumulable con otras promociones. Sujeto a disponibilidad y a la pesca del día."
          />
          <div className="step-list">
            {PASOS_PROMO.map((paso) => (
              <article className="step" key={paso.numero}>
                <span className="step__number" aria-hidden="true">
                  {paso.numero}
                </span>
                <h3 className="text-card-title">{paso.titulo}</h3>
                <p className="text-body text-muted-ink">{paso.detalle}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="band band--ink" aria-labelledby="promos-whatsapp">
        <div className="shell text-center d-flex flex-column align-items-center gap-3">
          <h2 className="text-section" id="promos-whatsapp">
            ¿Consultas por un grupo grande?
          </h2>
          <p className="text-white">
            Armamos un menú cerrado para eventos de 20 personas o más.
          </p>
          <div className="d-flex flex-wrap gap-2 justify-content-center">
            <Button
              as="a"
              href={CONTACTO.whatsappUrl}
              target="_blank"
              rel="noreferrer"
              variante="onDark"
              icono="whatsapp"
            >
              Escríbenos por WhatsApp
            </Button>
            <Button
              as={Link}
              to="/contacto?motivo=reserva-grupal"
              variante="primary"
            >
              Formulario de contacto
            </Button>
          </div>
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
