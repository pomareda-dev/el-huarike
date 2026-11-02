/**
 * Reglas de la carta editable.
 *
 * La carta publica y la preorden del cliente leen el mismo store que el panel.
 * Estas funciones son puras: normalizan identificadores, validan el formulario
 * de plato y cuentan el resumen que muestra el encabezado.
 */

const DIACRITICOS = /[\u0300-\u036f]/g;

/** "Causa limeña" -> "causa-limenya". */
export const normalizarId = (texto) =>
  String(texto ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(DIACRITICOS, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

/** Identificador unico agregando -2, -3... cuando el nombre se repite. */
export const generarId = (texto, existentes = []) => {
  const base = normalizarId(texto) || "plato";
  const usados = new Set(existentes);
  if (!usados.has(base)) return base;
  let indice = 2;
  while (usados.has(`${base}-${indice}`)) indice += 1;
  return `${base}-${indice}`;
};

/** Nombres de plato existentes en todas las categorias. */
export const idsDePlatos = (categorias = []) =>
  (categorias ?? []).flatMap((categoria) =>
    (categoria.platos ?? []).map((plato) => plato.id),
  );

/** Valida el formulario de plato y devuelve un mensaje por campo. */
export const validarPlato = ({ nombre, precio, categoriaId }, categorias = []) => {
  const errores = {};
  const nombreLimpio = String(nombre ?? "").trim();

  if (nombreLimpio === "") {
    errores.nombre = "Escribe el nombre del plato";
  } else if (nombreLimpio.length < 3) {
    errores.nombre = "El nombre debe tener al menos 3 letras";
  }

  const valor = Number(String(precio ?? "").trim());
  if (String(precio ?? "").trim() === "") {
    errores.precio = "Escribe el precio del plato";
  } else if (!Number.isFinite(valor) || valor <= 0) {
    errores.precio = "El precio debe ser un número mayor que 0";
  }

  const categoriaExiste = (categorias ?? []).some(
    (categoria) => categoria.id === categoriaId,
  );
  if (!categoriaExiste) {
    errores.categoriaId = "Elige una categoría";
  }

  return errores;
};

/** Resumen del encabezado de la carta. */
export const contarCarta = (categorias = []) => {
  const activas = (categorias ?? []).filter(
    (categoria) => categoria.activa !== false,
  );
  const platos = (categorias ?? []).flatMap((categoria) => categoria.platos ?? []);
  const disponibles = platos.filter((plato) => plato.disponible !== false);
  return {
    categorias: activas.length,
    platos: platos.length,
    disponibles: disponibles.length,
    agotados: platos.length - disponibles.length,
  };
};

/** Precio escrito sin decimales innecesarios: "S/ 45" o "S/ 45.50". */
export const precioCarta = (precio) => {
  const valor = Number(precio) || 0;
  return Number.isInteger(valor) ? `S/ ${valor}` : `S/ ${valor.toFixed(2)}`;
};
