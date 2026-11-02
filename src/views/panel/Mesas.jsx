import { useMemo, useState } from "react";

import { ModalPanel, PanelEncabezado, Switch } from "@/components/panel";
import { Badge, Button, Campo, Chip, Icon, ToastBrand } from "@/components/ui";
import { COPY_MESAS, COPY_NUEVA_RESERVA } from "@/content/panel";
import { hoyISO } from "@/lib/horario";
import {
  CAPACIDAD_MAXIMA,
  CAPACIDAD_MINIMA,
  ZONAS,
  asientosActivos,
  validarMesa,
} from "@/lib/mesas";
import { reservasDelDia } from "@/lib/panel";
import { DURACION_MINUTOS } from "@/lib/reservas";
import { useMesas } from "@/store/mesasContexto";
import { useReservas } from "@/store/reservasContexto";

const ZONAS_FILTRO = ["Todas", ...ZONAS];

const minutosDe = (hora) => {
  const [horas, minutos] = String(hora).split(":").map(Number);
  return horas * 60 + minutos;
};

/** Estado de la mesa para hoy: ocupada, próxima o libre. */
const estadoDeMesa = (mesa, reservas, ahora) => {
  if (mesa.activa === false) {
    return { texto: "Fuera de servicio", icono: "minus" };
  }
  const delDia = reservasDelDia(reservas, hoyISO(ahora)).filter(
    (reserva) =>
      reserva.mesaId === mesa.id &&
      ["confirmada", "por-confirmar"].includes(reserva.estado),
  );
  const ahoraMinutos = ahora.getHours() * 60 + ahora.getMinutes();

  const enCurso = delDia.find((reserva) => {
    const comienzo = minutosDe(reserva.hora);
    return (
      comienzo <= ahoraMinutos && ahoraMinutos < comienzo + DURACION_MINUTOS
    );
  });
  if (enCurso) {
    const libre = minutosDe(enCurso.hora) + DURACION_MINUTOS;
    const texto = `${String(Math.floor(libre / 60)).padStart(2, "0")}:${String(libre % 60).padStart(2, "0")}`;
    return { texto: COPY_MESAS.ocupada(texto), icono: "clock" };
  }

  const proxima = delDia
    .filter((reserva) => minutosDe(reserva.hora) > ahoraMinutos)
    .sort((uno, otro) => minutosDe(uno.hora) - minutosDe(otro.hora))[0];
  if (proxima) {
    return { texto: COPY_MESAS.proxima(proxima.hora), icono: "clock" };
  }
  return { texto: COPY_MESAS.libre, icono: "check" };
};

/**
 * Gestión de mesas del salón.
 *
 * Las 12 mesas de la app se administran acá: zona, capacidad y si recibe
 * reservas. Desactivar una mesa la saca del flujo del cliente sin borrar sus
 * reservas existentes.
 */
export const Mesas = () => {
  const {
    mesas,
    agregarMesa,
    actualizarMesa,
    cambiarActiva,
  } = useMesas();
  const { reservas } = useReservas();
  const [zona, setZona] = useState("Todas");
  const [modal, setModal] = useState(null);
  const [formulario, setFormulario] = useState({
    zona: ZONAS[0],
    capacidad: 2,
    activa: true,
  });
  const [errores, setErrores] = useState({});
  const [aviso, setAviso] = useState(null);

  const ahora = new Date();
  const visibles = useMemo(
    () =>
      zona === "Todas"
        ? mesas
        : mesas.filter((mesa) => mesa.zona === zona),
    [mesas, zona],
  );
  const inactivas = mesas.filter((mesa) => mesa.activa === false).length;

  const abrirCrear = () => {
    setFormulario({ zona: ZONAS[0], capacidad: 2, activa: true });
    setErrores({});
    setModal({ tipo: "crear" });
  };

  const abrirEditar = (mesa) => {
    setFormulario({
      zona: mesa.zona,
      capacidad: mesa.capacidad,
      activa: mesa.activa !== false,
    });
    setErrores({});
    setModal({ tipo: "editar", mesa });
  };

  const cerrar = () => {
    setModal(null);
    setErrores({});
  };

  const guardar = (evento) => {
    evento.preventDefault();
    const nuevos = validarMesa(formulario);
    if (Object.keys(nuevos).length > 0) {
      setErrores(nuevos);
      return;
    }

    if (modal.tipo === "crear") {
      agregarMesa({
        zona: formulario.zona,
        capacidad: Number(formulario.capacidad),
        activa: formulario.activa,
      });
      setAviso(COPY_MESAS.exitoCrear);
    } else {
      actualizarMesa(modal.mesa.id, {
        zona: formulario.zona,
        capacidad: Number(formulario.capacidad),
        activa: formulario.activa,
      });
      setAviso(COPY_MESAS.exitoEditar);
    }
    cerrar();
  };

  const alternar = (mesa, activa) => {
    cambiarActiva(mesa.id, activa);
    setAviso(COPY_MESAS.exitoEstado);
  };

  return (
    <>
      <PanelEncabezado
        titulo={COPY_MESAS.titulo}
        subtitulo={COPY_MESAS.resumen(
          mesas.length,
          asientosActivos(mesas),
          inactivas,
        )}
        acciones={
          <Button variante="primary" type="button" onClick={abrirCrear}>
            {COPY_MESAS.agregar}
          </Button>
        }
      />

      <section className="panel-card panel-filtros" aria-label="Filtros de mesas">
        <div className="panel-filtros__fila">
          <span className="panel-filtros__label">{COPY_MESAS.zona}</span>
          <div className="panel-chips">
            {ZONAS_FILTRO.map((opcion) => (
              <Chip
                key={opcion}
                activo={zona === opcion}
                onClick={() => setZona(opcion)}
              >
                {opcion}
              </Chip>
            ))}
          </div>
        </div>
        <p className="panel-section-subtitle">
          {COPY_MESAS.contador(visibles.length, mesas.length)}
        </p>
      </section>

      <div className="panel-grid panel-grid--4 panel-mesas">
        {visibles.map((mesa) => {
          const estado = estadoDeMesa(mesa, reservas, ahora);
          return (
            <article className="panel-card panel-mesa" key={mesa.id}>
              <div className="panel-mesa__head">
                <h2 className="panel-section-title">Mesa {mesa.numero}</h2>
                <Badge tono={mesa.activa === false ? "neutral" : "success"}>
                  {mesa.activa === false ? COPY_MESAS.inactiva : COPY_MESAS.activa}
                </Badge>
              </div>
              <p className="panel-section-subtitle">
                {mesa.zona} · {mesa.capacidad} asientos
              </p>
              <p className="panel-mesa__estado">
                <Icon name={estado.icono} size={16} />
                {estado.texto}
              </p>
              <div className="panel-mesa__switch">
                <Switch
                  id={`mesa-${mesa.id}`}
                  checked={mesa.activa !== false}
                  onChange={(valor) => alternar(mesa, valor)}
                  label={
                    mesa.activa === false ? COPY_MESAS.noRecibe : COPY_MESAS.recibe
                  }
                  ariaLabel={`Recibe reservas de la mesa ${mesa.numero}`}
                />
                <Button
                  variante="ghost"
                  tamano="sm"
                  type="button"
                  onClick={() => abrirEditar(mesa)}
                >
                  {COPY_MESAS.editar}
                </Button>
              </div>
            </article>
          );
        })}
      </div>

      {modal ? (
        <ModalPanel
          abierto
          titulo={modal.tipo === "crear" ? COPY_MESAS.agregar : `Editar mesa ${modal.mesa.numero}`}
          onClose={cerrar}
          acciones={
            <>
              <Button variante="secondary" type="button" onClick={cerrar}>
                {COPY_NUEVA_RESERVA.cancelar}
              </Button>
              <Button
                variante="primary"
                type="button"
                onClick={(evento) => guardar(evento)}
              >
                {modal.tipo === "crear" ? COPY_MESAS.crear : COPY_MESAS.guardar}
              </Button>
            </>
          }
        >
          <form id="form-mesa" className="panel-form" onSubmit={guardar} noValidate>
            <Campo
              id="mesa-zona"
              label={COPY_MESAS.zonaCampo}
              select
              value={formulario.zona}
              onChange={(evento) =>
                setFormulario({ ...formulario, zona: evento.target.value })
              }
            >
              {ZONAS.map((opcion) => (
                <option key={opcion} value={opcion}>
                  {opcion}
                </option>
              ))}
            </Campo>
            <Campo
              id="mesa-capacidad"
              label={COPY_MESAS.capacidad}
              ayuda={COPY_MESAS.capacidadAyuda}
              error={errores.capacidad}
              type="number"
              min={CAPACIDAD_MINIMA}
              max={CAPACIDAD_MAXIMA}
              value={formulario.capacidad}
              onChange={(evento) =>
                setFormulario({
                  ...formulario,
                  capacidad: evento.target.value,
                })
              }
            />
            <Switch
              id="mesa-activa"
              checked={formulario.activa}
              onChange={(valor) =>
                setFormulario({ ...formulario, activa: valor })
              }
              label={COPY_MESAS.recibe}
            />
          </form>
        </ModalPanel>
      ) : null}

      <ToastBrand
        mostrar={Boolean(aviso)}
        titulo={aviso}
        autoCierre={3000}
        onClose={() => setAviso(null)}
      />
    </>
  );
};
