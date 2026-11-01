import { Icon } from "./Icon";

/**
 * Calificacion en estrellas. El valor se anuncia como texto para que la
 * informacion no dependa solo de la forma (regla del prototipo).
 */
export const Rating = ({ valor = 5, total = 5, etiqueta = "Calificación" }) => (
  <span className="rating" role="img" aria-label={`${etiqueta}: ${valor} de ${total}`}>
    {Array.from({ length: total }, (_, indice) => (
      <Icon
        key={indice}
        name="star"
        size={16}
        className={indice < valor ? "rating__star rating__star--on" : "rating__star"}
      />
    ))}
    <span className="rating__value">{valor.toFixed(1)}</span>
  </span>
);
