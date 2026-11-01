import { useState } from "react";

import { Icon } from "./Icon";

/**
 * Imagen del sitio con reemplazo honesto cuando el archivo no existe todavia.
 *
 * El usuario agrega las fotos despues: mientras falten, el bloque muestra el
 * nombre del plato y la ruta exacta del archivo que se espera, con la misma
 * estetica del placeholder del prototipo (relleno `superficie-alterna` y borde
 * punteado). Cuando el archivo exista, solo hay que dejarlo en `public/img/`.
 */
export const Photo = ({
  src,
  alt,
  label,
  ratio = "card",
  redonda = false,
  flush = false,
  className = "",
  cargarDiferido = true,
}) => {
  // Se guarda que `src` fallo, no un booleano: asi el estado se reinicia solo
  // cuando el componente recibe otra imagen, sin un efecto que sincronice.
  const [srcFallido, setSrcFallido] = useState(null);
  const fallo = !src || srcFallido === src;

  const clases = [
    "photo",
    `photo--ratio-${ratio}`,
    redonda ? "photo--round" : "",
    flush ? "photo--flush" : "",
    fallo ? "photo--placeholder" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  if (!fallo && src) {
    return (
      <div className={clases}>
        <img
          className="photo__img"
          src={src}
          alt={alt || label || ""}
          loading={cargarDiferido ? "lazy" : "eager"}
          decoding="async"
          onError={() => setSrcFallido(src)}
        />
      </div>
    );
  }

  return (
    <div
      className={clases}
      role="img"
      aria-label={
        label ? `${label} (imagen pendiente de agregar)` : "Imagen pendiente"
      }
    >
      <div className="photo__fallback">
        <Icon name="grid" size={24} />
        {label ? <span className="photo__fallback-label">{label}</span> : null}
        <span className="photo__fallback-file">{src || "sin imagen"}</span>
      </div>
    </div>
  );
};
