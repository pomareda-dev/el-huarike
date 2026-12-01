import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { ModalPanel, Paginacion, PanelEncabezado } from "@/components/panel";
import {
  Badge,
  Button,
  Campo,
  Chip,
  EmptyState,
  ToastBrand,
} from "@/components/ui";
import { COPY_USUARIOS } from "@/content/panel";
import { iniciales } from "@/lib/cuenta";
import { ROLES, fechaAlta } from "@/lib/panel";

import {
  activarUsuarioPanel,
  cambiarRolUsuarioPanel,
  crearUsuarioPanel,
  descargarCsvUsuariosPanel,
  desactivarUsuarioPanel,
  editarUsuarioPanel,
  esSinSesion,
  tokenPanel,
} from "./api";
import { useRecursoPanel } from "./useRecursoPanel";

// Copia propia de la vista: `COPY_USUARIOS` no tiene la clave de exportación y
// `content/panel.js` queda fuera de esta tarea (deuda de copy).
const CSV_DESCARGADO = "CSV descargado";

/** Chips de estado → parámetro `estado` del API (`todas|activa|inactiva`). */
const ESTADO_API = {
  todas: "todas",
  activas: "activa",
  inactivas: "inactiva",
};

const FORMULARIO_VACIO = {
  nombre: "",
  correo: "",
  telefono: "",
  rol: "cliente",
  password: "",
  confirmacion: "",
};

/** Errores 422 del servidor por campo (`{ campo: [mensaje] }` → `{ campo }`). */
const erroresDelServidor = (errors = {}) =>
  Object.fromEntries(
    Object.entries(errors).map(([campo, mensajes]) => [
      campo,
      Array.isArray(mensajes) ? mensajes[0] : mensajes,
    ]),
  );

/**
 * Cuentas y roles del panel, contra `/panel/usuarios`.
 *
 * Los filtros (`texto`, `rol`, `estado`) y la página los resuelve el servidor:
 * la tabla pinta `data` y `meta`, y el header consume
 * `GET /panel/usuarios/resumen`. Las guardas (no desactivar la propia cuenta,
 * no quedarse sin administradores activos) viven en el servidor y responden
 * `409` con su `motivo` y un `message` que se muestra tal cual, escrito.
 */
export const Usuarios = () => {
  const ubicacion = useLocation();
  const navegar = useNavigate();

  const [textoTipeado, setTextoTipeado] = useState("");
  const [texto, setTexto] = useState("");
  const [rol, setRol] = useState("todos");
  const [estado, setEstado] = useState("todas");
  const claveFiltros = `${texto}|${rol}|${estado}`;
  const [paginacion, setPaginacion] = useState({
    clave: claveFiltros,
    pagina: 1,
  });
  const pagina = paginacion.clave === claveFiltros ? paginacion.pagina : 1;

  const [modal, setModal] = useState(null);
  const [formulario, setFormulario] = useState(FORMULARIO_VACIO);
  const [errores, setErrores] = useState({});
  const [aviso, setAviso] = useState(null);
  const [exportando, setExportando] = useState(false);

  // La búsqueda viaja al servidor: asentar el tipeo evita una petición por tecla.
  useEffect(() => {
    const temporizador = setTimeout(() => setTexto(textoTipeado), 300);
    return () => clearTimeout(temporizador);
  }, [textoTipeado]);

  const alSinSesion = () =>
    navegar("/login", {
      state: { desde: `${ubicacion.pathname}${ubicacion.search}` },
    });

  // El chip "Administradores" es un atajo de `rol=admin`, no un estado más.
  const rolEfectivo = estado === "admin" ? "admin" : rol;
  const estadoEfectivo = estado === "admin" ? "todas" : ESTADO_API[estado];

  const { cargando, datos, error, recargar } = useRecursoPanel(
    "panel/usuarios",
    {
      query: {
        texto: texto || undefined,
        rol: rolEfectivo,
        estado: estadoEfectivo,
        page: pagina,
      },
      alSinSesion,
    },
  );
  const resumen = useRecursoPanel("panel/usuarios/resumen", { alSinSesion });

  const usuarios = datos?.data ?? [];
  const meta = datos?.meta ?? null;
  const total = meta?.total ?? 0;
  const totales = resumen.datos ?? null;
  const textoResumen = totales
    ? COPY_USUARIOS.resumen(
        totales.total,
        totales.administradores,
        totales.inactivas,
      )
    : undefined;

  const recargarTodo = () => Promise.all([recargar(), resumen.recargar()]);

  const limpiar = () => {
    setTextoTipeado("");
    setTexto("");
    setRol("todos");
    setEstado("todas");
  };

  const ejecutar = async (accion, exito) => {
    try {
      await accion();
      setAviso({ titulo: exito, tono: "success" });
      await recargarTodo();
    } catch (fallo) {
      if (esSinSesion(fallo)) {
        alSinSesion();
        return;
      }
      // 409: el `message` del servidor ya nombra el motivo; se pinta tal cual.
      setAviso({ titulo: fallo.message, tono: "danger" });
    }
  };

  const hacerAdmin = (usuario) =>
    ejecutar(
      () => cambiarRolUsuarioPanel(tokenPanel(), usuario.id, "admin"),
      COPY_USUARIOS.exitoRol,
    );

  const quitarAdmin = (usuario) =>
    ejecutar(
      () => cambiarRolUsuarioPanel(tokenPanel(), usuario.id, "cliente"),
      COPY_USUARIOS.exitoRol,
    );

  const alternarEstado = (usuario) =>
    ejecutar(
      () =>
        usuario.activa === false
          ? activarUsuarioPanel(tokenPanel(), usuario.id)
          : desactivarUsuarioPanel(tokenPanel(), usuario.id),
      COPY_USUARIOS.exitoEstado,
    );

  const exportar = async () => {
    setExportando(true);
    try {
      await descargarCsvUsuariosPanel(tokenPanel());
      setAviso({ titulo: CSV_DESCARGADO, tono: "success" });
    } catch (fallo) {
      if (esSinSesion(fallo)) {
        alSinSesion();
        return;
      }
      setAviso({ titulo: fallo.message, tono: "danger" });
    } finally {
      setExportando(false);
    }
  };

  const abrirAlta = () => {
    setFormulario(FORMULARIO_VACIO);
    setErrores({});
    setModal({ tipo: "crear" });
  };

  const abrirEdicion = (usuario) => {
    setFormulario({
      nombre: usuario.nombre ?? "",
      correo: usuario.correo ?? "",
      telefono: usuario.telefono ?? "",
      rol: usuario.rol ?? "cliente",
      password: "",
      confirmacion: "",
    });
    setErrores({});
    setModal({ tipo: "editar", usuario });
  };

  const cerrar = () => {
    setModal(null);
    setErrores({});
  };

  const cambiarCampo = (campo) => (evento) =>
    setFormulario((previo) => ({ ...previo, [campo]: evento.target.value }));

  const guardar = async () => {
    setErrores({});
    const creando = modal?.tipo === "crear";
    try {
      const cuerpo = {
        nombre: formulario.nombre.trim(),
        correo: formulario.correo.trim(),
        telefono: formulario.telefono.trim(),
        rol: formulario.rol,
      };
      if (creando) {
        await crearUsuarioPanel(tokenPanel(), {
          ...cuerpo,
          password: formulario.password,
          password_confirmation: formulario.confirmacion,
        });
      } else {
        await editarUsuarioPanel(tokenPanel(), modal.usuario.id, cuerpo);
      }
      setAviso({
        titulo: creando ? COPY_USUARIOS.exitoCrear : COPY_USUARIOS.exitoEditar,
        tono: "success",
      });
      cerrar();
      await recargarTodo();
    } catch (fallo) {
      if (fallo?.errors && typeof fallo.errors === "object") {
        setErrores(erroresDelServidor(fallo.errors));
        return;
      }
      cerrar();
      if (esSinSesion(fallo)) {
        alSinSesion();
        return;
      }
      setAviso({ titulo: fallo.message, tono: "danger" });
    }
  };

  return (
    <>
      <PanelEncabezado
        titulo={COPY_USUARIOS.titulo}
        subtitulo={textoResumen}
        acciones={
          <>
            <Button
              variante="secondary"
              type="button"
              onClick={exportar}
              disabled={exportando}
            >
              {COPY_USUARIOS.exportar}
            </Button>
            <Button variante="primary" type="button" onClick={abrirAlta}>
              {COPY_USUARIOS.nuevo}
            </Button>
          </>
        }
      />

      <section className="panel-card" aria-label="Filtros de usuarios">
        <div className="panel-filtros align-items-start">
          <div className="panel-filtros__campo">
            <Campo
              id="usuarios-buscar"
              label={COPY_USUARIOS.buscar}
              ayuda={COPY_USUARIOS.buscarAyuda}
              type="search"
              value={textoTipeado}
              onChange={(evento) => setTextoTipeado(evento.target.value)}
              placeholder="Ana Quispe"
            />
          </div>
          <div className="panel-filtros__campo">
            <Campo
              id="usuarios-rol"
              label={COPY_USUARIOS.rol}
              select
              value={rol}
              onChange={(evento) => setRol(evento.target.value)}
              disabled={estado === "admin"}
            >
              {COPY_USUARIOS.roles.map((opcion) => (
                <option key={opcion.id} value={opcion.id}>
                  {opcion.nombre}
                </option>
              ))}
            </Campo>
          </div>
          <div className="panel-filtros__fila">
            <span className="panel-filtros__label">Estado</span>
            <div className="panel-chips">
              {COPY_USUARIOS.estados.map((opcion) => (
                <Chip
                  key={opcion.id}
                  activo={estado === opcion.id}
                  onClick={() => setEstado(opcion.id)}
                >
                  {opcion.nombre}
                </Chip>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="panel-card panel-usuarios" aria-label="Cuentas registradas">
        {cargando && !datos ? (
          <div className="panel-reservas__cargando" role="status">
            <span className="panel-sr-only">Cargando cuentas…</span>
            {Array.from({ length: 6 }).map((_, indice) => (
              <span key={indice} className="panel-skeleton panel-reservas__skeleton" />
            ))}
          </div>
        ) : error ? (
          <div className="panel-vacio">
            <EmptyState
              icono="alert"
              titulo={COPY_USUARIOS.errorTitulo}
              mensaje={COPY_USUARIOS.errorTexto}
              accion={
                <Button variante="primary" type="button" onClick={() => recargar()}>
                  {COPY_USUARIOS.reintentar}
                </Button>
              }
            />
          </div>
        ) : total === 0 ? (
          <div className="panel-vacio">
            <EmptyState
              icono="users"
              titulo={COPY_USUARIOS.sinResultados}
              mensaje="Prueba con otro nombre, rol o estado."
              accion={
                <Button variante="secondary" type="button" onClick={limpiar}>
                  Limpiar filtros
                </Button>
              }
            />
          </div>
        ) : (
          <>
            <div className="panel-tabla-envoltura">
              <table className="panel-tabla panel-tabla--usuarios">
                <caption className="panel-sr-only">Cuentas registradas</caption>
                <thead>
                  <tr>
                    {COPY_USUARIOS.columnas.map((columna) => (
                      <th key={columna} scope="col">
                        {columna}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {usuarios.map((usuario) => {
                    const esAdmin = usuario.rol === "admin";
                    const activa = usuario.activa !== false;
                    return (
                      <tr key={usuario.id}>
                        <td data-label="Alta">{fechaAlta(usuario.creado_en)}</td>
                        <td data-label="Usuario">
                          <span className="panel-usuarios__nombre">
                            <span
                              className="panel-avatar panel-avatar--oscuro"
                              aria-hidden="true"
                            >
                              {iniciales(usuario.nombre)}
                            </span>
                            {usuario.nombre}
                          </span>
                        </td>
                        <td data-label="Rol">
                          {ROLES[usuario.rol] ?? ROLES.cliente}
                        </td>
                        <td data-label="Correo">{usuario.correo}</td>
                        <td data-label="Estado">
                          <Badge tono={activa ? "success" : "neutral"}>
                            {activa ? COPY_USUARIOS.activa : COPY_USUARIOS.inactiva}
                          </Badge>
                        </td>
                        <td data-label="Acciones">
                          <div className="panel-usuarios__acciones">
                            {esAdmin ? (
                              <Button
                                variante="ghost"
                                tamano="sm"
                                type="button"
                                onClick={() => quitarAdmin(usuario)}
                              >
                                {COPY_USUARIOS.quitarAdmin}
                              </Button>
                            ) : (
                              <Button
                                variante="ghost"
                                tamano="sm"
                                type="button"
                                onClick={() => hacerAdmin(usuario)}
                              >
                                {COPY_USUARIOS.hacerAdmin}
                              </Button>
                            )}
                            <Button
                              variante="ghost"
                              tamano="sm"
                              type="button"
                              onClick={() => alternarEstado(usuario)}
                            >
                              {activa
                                ? COPY_USUARIOS.desactivar
                                : COPY_USUARIOS.activar}
                            </Button>
                            <Button
                              variante="ghost"
                              tamano="sm"
                              type="button"
                              onClick={() => abrirEdicion(usuario)}
                            >
                              {COPY_USUARIOS.form.tituloEditar}
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <Paginacion
              resumen={textoResumen}
              pagina={meta.pagina}
              totalPaginas={meta.total_paginas}
              onCambio={(nueva) =>
                setPaginacion({ clave: claveFiltros, pagina: nueva })
              }
            />
          </>
        )}
      </section>

      {modal ? (
        <ModalPanel
          abierto
          titulo={
            modal.tipo === "crear"
              ? COPY_USUARIOS.form.titulo
              : COPY_USUARIOS.form.tituloEditar
          }
          onClose={cerrar}
          acciones={
            <>
              <Button variante="secondary" type="button" onClick={cerrar}>
                {COPY_USUARIOS.form.cancelar}
              </Button>
              <Button variante="primary" type="button" onClick={guardar}>
                {COPY_USUARIOS.form.guardar}
              </Button>
            </>
          }
        >
          <Campo
            id="usuario-nombre"
            label={COPY_USUARIOS.form.nombre}
            requerido
            value={formulario.nombre}
            onChange={cambiarCampo("nombre")}
            error={errores.nombre}
          />
          <Campo
            id="usuario-correo"
            label={COPY_USUARIOS.form.correo}
            type="email"
            requerido
            value={formulario.correo}
            onChange={cambiarCampo("correo")}
            error={errores.correo}
          />
          <Campo
            id="usuario-telefono"
            label={COPY_USUARIOS.form.telefono}
            type="tel"
            requerido
            value={formulario.telefono}
            onChange={cambiarCampo("telefono")}
            error={errores.telefono}
          />
          <Campo
            id="usuario-rol"
            label={COPY_USUARIOS.form.rol}
            select
            value={formulario.rol}
            onChange={cambiarCampo("rol")}
            error={errores.rol}
          >
            <option value="cliente">{ROLES.cliente}</option>
            <option value="admin">{ROLES.admin}</option>
          </Campo>
          {modal.tipo === "crear" ? (
            <>
              <Campo
                id="usuario-password"
                label={COPY_USUARIOS.form.password}
                ayuda={COPY_USUARIOS.form.passwordAyuda}
                type="password"
                requerido
                autoComplete="new-password"
                value={formulario.password}
                onChange={cambiarCampo("password")}
                error={errores.password}
              />
              <Campo
                id="usuario-password-confirmacion"
                label={COPY_USUARIOS.form.passwordConfirm}
                type="password"
                requerido
                autoComplete="new-password"
                value={formulario.confirmacion}
                onChange={cambiarCampo("confirmacion")}
                error={errores.password_confirmation}
              />
            </>
          ) : null}
        </ModalPanel>
      ) : null}

      <ToastBrand
        mostrar={Boolean(aviso)}
        titulo={aviso?.titulo}
        tono={aviso?.tono ?? "success"}
        autoCierre={3000}
        onClose={() => setAviso(null)}
      />
    </>
  );
};
