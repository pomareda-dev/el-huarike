import { useState } from "react";

import { Paginacion, PanelEncabezado } from "@/components/panel";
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
import {
  POR_PAGINA_USUARIOS,
  ROLES,
  csvDeUsuarios,
  descargarCsv,
  fechaAlta,
  filtrarUsuarios,
  paginar,
  puedeDesactivar,
  puedeQuitarAdmin,
  resumenUsuarios,
} from "@/lib/panel";
import { useCuenta } from "@/store/cuentaContexto";

/**
 * Cuentas y roles del panel.
 *
 * Las guardas de `lib/panel` impiden desactivarse a sí mismo y quedarse sin
 * administradores activos; la tabla muestra el motivo y deshabilita la acción
 * en vez de fallar en silencio.
 */
export const Usuarios = () => {
  const { cuentas, sesion, cambiarRol, cambiarEstado } = useCuenta();
  const [texto, setTexto] = useState("");
  const [rol, setRol] = useState("todos");
  const [estado, setEstado] = useState("todas");
  const [aviso, setAviso] = useState(null);

  const claveFiltros = `${texto}|${rol}|${estado}`;
  const [paginacion, setPaginacion] = useState({
    clave: claveFiltros,
    pagina: 1,
  });
  const pagina = paginacion.clave === claveFiltros ? paginacion.pagina : 1;

  const rolEfectivo = estado === "admin" ? "admin" : rol;
  const estadoEfectivo = estado === "admin" ? "todas" : estado;
  const filtradas = filtrarUsuarios(cuentas, {
    texto,
    rol: rolEfectivo,
    estado: estadoEfectivo,
  });
  const paginado = paginar(filtradas, {
    pagina,
    porPagina: POR_PAGINA_USUARIOS,
  });
  const resumen = resumenUsuarios(cuentas);

  const limpiar = () => {
    setTexto("");
    setRol("todos");
    setEstado("todas");
  };

  const quitarAdmin = (cuenta) => {
    cambiarRol(cuenta.correo, "cliente");
    setAviso(COPY_USUARIOS.exitoRol);
  };

  const hacerAdmin = (cuenta) => {
    cambiarRol(cuenta.correo, "admin");
    setAviso(COPY_USUARIOS.exitoRol);
  };

  const alternarEstado = (cuenta) => {
    cambiarEstado(cuenta.correo, cuenta.activa === false);
    setAviso(COPY_USUARIOS.exitoEstado);
  };

  return (
    <>
      <PanelEncabezado
        titulo={COPY_USUARIOS.titulo}
        subtitulo={COPY_USUARIOS.resumen(
          resumen.total,
          resumen.administradores,
          resumen.inactivas,
        )}
        acciones={
          <Button
            variante="secondary"
            type="button"
            onClick={() => descargarCsv("usuarios.csv", csvDeUsuarios(cuentas))}
          >
            {COPY_USUARIOS.exportar}
          </Button>
        }
      />

      <section className="panel-card" aria-label="Filtros de usuarios">
        <div className="panel-filtros">
          <div className="panel-filtros__campo">
            <Campo
              id="usuarios-buscar"
              label={COPY_USUARIOS.buscar}
              ayuda={COPY_USUARIOS.buscarAyuda}
              type="search"
              value={texto}
              onChange={(evento) => setTexto(evento.target.value)}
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
        {paginado.total === 0 ? (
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
                  {paginado.items.map((cuenta) => {
                    const esAdmin = cuenta.rol === "admin";
                    const activa = cuenta.activa !== false;
                    const quitar = puedeQuitarAdmin(cuentas, cuenta.correo);
                    const desactivar = puedeDesactivar(
                      cuentas,
                      cuenta.correo,
                      sesion,
                    );
                    return (
                      <tr key={cuenta.correo}>
                        <td data-label="Alta">{fechaAlta(cuenta.creadoEn)}</td>
                        <td data-label="Usuario">
                          <span className="panel-usuarios__nombre">
                            <span className="panel-avatar panel-avatar--oscuro" aria-hidden="true">
                              {iniciales(cuenta.nombre)}
                            </span>
                            {cuenta.nombre}
                          </span>
                        </td>
                        <td data-label="Rol">{ROLES[cuenta.rol] ?? ROLES.cliente}</td>
                        <td data-label="Correo">{cuenta.correo}</td>
                        <td data-label="Estado">
                          <Badge tono={activa ? "success" : "neutral"}>
                            {activa ? COPY_USUARIOS.activa : COPY_USUARIOS.inactiva}
                          </Badge>
                        </td>
                        <td data-label="Acciones">
                          <div className="panel-usuarios__acciones">
                            {esAdmin ? (
                              <span className="panel-usuarios__accion">
                                <Button
                                  variante="ghost"
                                  tamano="sm"
                                  type="button"
                                  disabled={!quitar.permitido}
                                  title={quitar.motivo ?? undefined}
                                  onClick={() => quitarAdmin(cuenta)}
                                >
                                  {COPY_USUARIOS.quitarAdmin}
                                </Button>
                                {!quitar.permitido ? (
                                  <span className="panel-section-subtitle">
                                    {quitar.motivo}
                                  </span>
                                ) : null}
                              </span>
                            ) : (
                              <Button
                                variante="ghost"
                                tamano="sm"
                                type="button"
                                onClick={() => hacerAdmin(cuenta)}
                              >
                                {COPY_USUARIOS.hacerAdmin}
                              </Button>
                            )}
                            {activa ? (
                              <span className="panel-usuarios__accion">
                                <Button
                                  variante="ghost"
                                  tamano="sm"
                                  type="button"
                                  disabled={!desactivar.permitido}
                                  title={desactivar.motivo ?? undefined}
                                  onClick={() => alternarEstado(cuenta)}
                                >
                                  {COPY_USUARIOS.desactivar}
                                </Button>
                                {!desactivar.permitido ? (
                                  <span className="panel-section-subtitle">
                                    {desactivar.motivo}
                                  </span>
                                ) : null}
                              </span>
                            ) : (
                              <Button
                                variante="ghost"
                                tamano="sm"
                                type="button"
                                onClick={() => alternarEstado(cuenta)}
                              >
                                {COPY_USUARIOS.activar}
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <Paginacion
              resumen={COPY_USUARIOS.resumen(
                resumen.total,
                resumen.administradores,
                resumen.inactivas,
              )}
              pagina={paginado.pagina}
              totalPaginas={paginado.totalPaginas}
              onCambio={(nueva) =>
                setPaginacion({ clave: claveFiltros, pagina: nueva })
              }
            />
          </>
        )}
      </section>

      <ToastBrand
        mostrar={Boolean(aviso)}
        titulo={aviso}
        autoCierre={3000}
        onClose={() => setAviso(null)}
      />
    </>
  );
};
