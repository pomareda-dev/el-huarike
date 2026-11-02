import { describe, expect, it } from "vitest";

import { hidratarMesas, mesasReducer } from "./mesasReducer";
import { catalogoInicial, cartaReducer, hidratarCarta } from "./cartaReducer";
import { CATEGORIAS_CARTA } from "@/content/sitio";

const estado = () => hidratarMesas(null);

describe("mesasReducer", () => {
  it("siembra las 12 mesas activas y descarta datos con forma inválida", () => {
    const inicial = hidratarMesas({ mesas: [{ zona: "Salón" }, "texto", null] });
    expect(inicial.mesas).toHaveLength(12);
    expect(inicial.mesas.every((mesa) => mesa.activa)).toBe(true);
    expect(inicial.mesas[0]).toMatchObject({
      id: "mesa-1",
      numero: 1,
      zona: "Salón",
      capacidad: 2,
    });
  });

  it("conserva el estado activa/inactiva guardado", () => {
    const hidratado = hidratarMesas({
      mesas: [{ id: "mesa-1", numero: 1, zona: "Salón", capacidad: 2, activa: false }],
    });
    expect(hidratado.mesas[0].activa).toBe(false);
  });

  it("agrega una mesa con el siguiente número e ignora una capacidad inválida", () => {
    const conMesa = mesasReducer(estado(), {
      type: "mesa/agregar",
      payload: { zona: "Terraza", capacidad: 4 },
    });
    expect(conMesa.mesas).toHaveLength(13);
    expect(conMesa.mesas[12]).toMatchObject({
      id: "mesa-13",
      numero: 13,
      zona: "Terraza",
      capacidad: 4,
      activa: true,
    });

    expect(
      mesasReducer(estado(), {
        type: "mesa/agregar",
        payload: { zona: "Terraza", capacidad: 99 },
      }).mesas,
    ).toHaveLength(12);
  });

  it("actualiza zona y capacidad, y activa o desactiva la mesa", () => {
    const actualizada = mesasReducer(estado(), {
      type: "mesa/actualizar",
      payload: { id: "mesa-2", cambios: { zona: "Salón", capacidad: 6 } },
    });
    expect(actualizada.mesas[1]).toMatchObject({ zona: "Salón", capacidad: 6 });

    const inactiva = mesasReducer(actualizada, {
      type: "mesa/activa",
      payload: { id: "mesa-2", activa: false },
    });
    expect(inactiva.mesas[1].activa).toBe(false);
  });
});

describe("cartaReducer", () => {
  it("siembra la carta del prototipo sin compartir objetos", () => {
    const inicial = hidratarCarta(null);
    expect(inicial.categorias).toHaveLength(CATEGORIAS_CARTA.length);
    const copia = catalogoInicial();
    copia[0].platos[0].nombre = "Cambiado";
    expect(CATEGORIAS_CARTA[0].platos[0].nombre).not.toBe("Cambiado");
  });

  it("cambia la disponibilidad de un plato y la conserva al hidratar", () => {
    const inicial = hidratarCarta(null);
    const categoria = inicial.categorias[0];
    const estado2 = cartaReducer(inicial, {
      type: "plato/actualizar",
      payload: {
        categoriaId: categoria.id,
        platoId: categoria.platos[0].id,
        cambios: { disponible: false },
      },
    });
    expect(estado2.categorias[0].platos[0].disponible).toBe(false);
    expect(hidratarCarta(estado2).categorias[0].platos[0].disponible).toBe(false);
  });

  it("agrega y duplica platos con identificadores únicos", () => {
    const inicial = hidratarCarta(null);
    const categoria = inicial.categorias[0];
    const conPlato = cartaReducer(inicial, {
      type: "plato/agregar",
      payload: {
        categoriaId: categoria.id,
        plato: {
          nombre: "Causa limeña",
          descripcion: "Papa amarilla",
          precio: 28,
          disponible: true,
        },
      },
    });
    const nuevo = conPlato.categorias[0].platos.at(-1);
    expect(nuevo.id).toBe("causa-limena");

    const conDoble = cartaReducer(conPlato, {
      type: "plato/duplicar",
      payload: { categoriaId: categoria.id, platoId: nuevo.id },
    });
    const copia = conDoble.categorias[0].platos.at(-1);
    expect(copia.nombre).toBe("Causa limeña (copia)");
    expect(copia.id).not.toBe(nuevo.id);
  });

  it("crea, renombra, ordena y desactiva categorías", () => {
    const inicial = hidratarCarta(null);
    const conCategoria = cartaReducer(inicial, {
      type: "categoria/agregar",
      payload: { nombre: "Combos" },
    });
    const nueva = conCategoria.categorias.at(-1);
    expect(nueva).toMatchObject({ id: "combos", nombre: "Combos", activa: true });

    const renombrada = cartaReducer(conCategoria, {
      type: "categoria/renombrar",
      payload: { id: nueva.id, nombre: "Combos del día" },
    });
    expect(renombrada.categorias.at(-1).nombre).toBe("Combos del día");

    const movida = cartaReducer(renombrada, {
      type: "categoria/mover",
      payload: { id: nueva.id, direccion: -1 },
    });
    expect(movida.categorias.at(-1).id).not.toBe(nueva.id);
    expect(movida.categorias.at(-2).id).toBe(nueva.id);

    const inactiva = cartaReducer(movida, {
      type: "categoria/activa",
      payload: { id: nueva.id, activa: false },
    });
    expect(inactiva.categorias.find((categoria) => categoria.id === nueva.id).activa).toBe(
      false,
    );
  });
});
