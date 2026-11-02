/**
 * Carta editable del restaurant.
 *
 * Sin backend, la carta vive en `localStorage` (clave `elhuarike.carta.v1`) y
 * se siembra desde `CATEGORIAS_CARTA`. El panel la edita; `/carta` y la
 * preorden del cliente leen exactamente este mismo store.
 */

import { CATEGORIAS_CARTA } from "@/content/sitio";
import { generarId, idsDePlatos, normalizarId } from "@/lib/carta";

export const ESTADO_CARTA_INICIAL = Object.freeze({
  version: 1,
  categorias: Object.freeze([]),
});

const esObjeto = (valor) =>
  Boolean(valor) && typeof valor === "object" && !Array.isArray(valor);

const texto = (valor, respaldo = "") =>
  typeof valor === "string" && valor.trim() !== "" ? valor : respaldo;

const precioValido = (valor) => {
  const numero = Number(valor);
  return Number.isFinite(numero) && numero > 0 ? numero : null;
};

const platoValido = (valor) => {
  if (!esObjeto(valor)) return null;
  const nombre = texto(valor.nombre);
  const precio = precioValido(valor.precio);
  if (!nombre || !precio) return null;
  return {
    id: texto(valor.id) || normalizarId(nombre),
    nombre,
    descripcion: texto(valor.descripcion),
    precio,
    etiquetas: Array.isArray(valor.etiquetas)
      ? valor.etiquetas.filter((etiqueta) => typeof etiqueta === "string")
      : [],
    foto: texto(valor.foto),
    disponible: valor.disponible !== false,
  };
};

const categoriaValida = (valor) => {
  if (!esObjeto(valor)) return null;
  const nombre = texto(valor.nombre);
  if (!nombre) return null;
  return {
    id: texto(valor.id) || normalizarId(nombre),
    nombre,
    activa: valor.activa !== false,
    platos: Array.isArray(valor.platos)
      ? valor.platos.map(platoValido).filter(Boolean)
      : [],
  };
};

/** Copia profunda de la carta del prototipo; nunca comparte objetos. */
export const catalogoInicial = () =>
  CATEGORIAS_CARTA.map((categoria) => ({
    id: categoria.id,
    nombre: categoria.nombre,
    activa: true,
    platos: categoria.platos.map((plato) => ({
      id: plato.id,
      nombre: plato.nombre,
      descripcion: plato.descripcion,
      precio: plato.precio,
      etiquetas: [...(plato.etiquetas ?? [])],
      foto: plato.foto,
      disponible: plato.disponible !== false,
    })),
  }));

/** `localStorage` es entrada no confiable: se descarta lo invalido. */
export const hidratarCarta = (guardado, { respaldo = true } = {}) => {
  if (!esObjeto(guardado) || !Array.isArray(guardado.categorias)) {
    return { version: 1, categorias: respaldo ? catalogoInicial() : [] };
  }
  const categorias = guardado.categorias.map(categoriaValida).filter(Boolean);
  if (categorias.length === 0 && respaldo) {
    return { version: 1, categorias: catalogoInicial() };
  }
  return { version: 1, categorias };
};

const actualizarCategoria = (categorias, id, cambios) =>
  categorias.map((categoria) =>
    categoria.id === id ? { ...categoria, ...cambios } : categoria,
  );

const actualizarPlato = (categorias, categoriaId, platoId, cambios) =>
  categorias.map((categoria) => {
    if (categoria.id !== categoriaId) return categoria;
    return {
      ...categoria,
      platos: categoria.platos.map((plato) =>
        plato.id === platoId
          ? platoValido({ ...plato, ...cambios }) ?? plato
          : plato,
      ),
    };
  });

const mover = (lista, desde, hacia) => {
  if (hacia < 0 || hacia >= lista.length) return lista;
  const copia = [...lista];
  const [movido] = copia.splice(desde, 1);
  copia.splice(hacia, 0, movido);
  return copia;
};

export const cartaReducer = (estado, accion) => {
  switch (accion?.type) {
    case "plato/actualizar": {
      const { categoriaId, platoId, cambios } = accion.payload ?? {};
      if (!categoriaId || !platoId || !esObjeto(cambios)) return estado;
      return {
        ...estado,
        categorias: actualizarPlato(estado.categorias, categoriaId, platoId, cambios),
      };
    }

    case "plato/agregar": {
      const { categoriaId, plato } = accion.payload ?? {};
      const categoria = estado.categorias.find(
        (candidata) => candidata.id === categoriaId,
      );
      const valido = platoValido(plato);
      if (!categoria || !valido) return estado;
      const id = generarId(valido.nombre, idsDePlatos(estado.categorias));
      return {
        ...estado,
        categorias: estado.categorias.map((candidata) =>
          candidata.id === categoriaId
            ? { ...candidata, platos: [...candidata.platos, { ...valido, id }] }
            : candidata,
        ),
      };
    }

    case "plato/duplicar": {
      const { categoriaId, platoId } = accion.payload ?? {};
      const categoria = estado.categorias.find(
        (candidata) => candidata.id === categoriaId,
      );
      const original = categoria?.platos.find((plato) => plato.id === platoId);
      if (!categoria || !original) return estado;
      const nombre = `${original.nombre} (copia)`;
      const id = generarId(nombre, idsDePlatos(estado.categorias));
      return {
        ...estado,
        categorias: estado.categorias.map((candidata) =>
          candidata.id === categoriaId
            ? {
                ...candidata,
                platos: [...candidata.platos, { ...original, id, nombre }],
              }
            : candidata,
        ),
      };
    }

    case "plato/mover": {
      const { origenId, destinoId, platoId, cambios } = accion.payload ?? {};
      if (!origenId || !destinoId || origenId === destinoId) return estado;
      const origen = estado.categorias.find((categoria) => categoria.id === origenId);
      const destino = estado.categorias.find((categoria) => categoria.id === destinoId);
      const original = origen?.platos.find((plato) => plato.id === platoId);
      if (!origen || !destino || !original) return estado;
      const movido = platoValido({ ...original, ...(cambios ?? {}) });
      if (!movido) return estado;
      return {
        ...estado,
        categorias: estado.categorias.map((categoria) => {
          if (categoria.id === origenId) {
            return {
              ...categoria,
              platos: categoria.platos.filter((plato) => plato.id !== platoId),
            };
          }
          if (categoria.id === destinoId) {
            return { ...categoria, platos: [...categoria.platos, movido] };
          }
          return categoria;
        }),
      };
    }

    case "categoria/agregar": {
      const nombre = texto(accion.payload?.nombre);
      if (!nombre) return estado;
      const id = generarId(
        nombre,
        estado.categorias.map((categoria) => categoria.id),
      );
      return {
        ...estado,
        categorias: [...estado.categorias, { id, nombre, activa: true, platos: [] }],
      };
    }

    case "categoria/renombrar": {
      const { id } = accion.payload ?? {};
      const nombre = texto(accion.payload?.nombre);
      if (!nombre) return estado;
      return {
        ...estado,
        categorias: actualizarCategoria(estado.categorias, id, { nombre }),
      };
    }

    case "categoria/mover": {
      const { id, direccion } = accion.payload ?? {};
      const desde = estado.categorias.findIndex((categoria) => categoria.id === id);
      if (desde < 0) return estado;
      const hacia = desde + (direccion === -1 ? -1 : 1);
      return {
        ...estado,
        categorias: mover(estado.categorias, desde, hacia),
      };
    }

    case "categoria/activa": {
      const { id, activa } = accion.payload ?? {};
      return {
        ...estado,
        categorias: actualizarCategoria(estado.categorias, id, {
          activa: Boolean(activa),
        }),
      };
    }

    default:
      return estado;
  }
};
