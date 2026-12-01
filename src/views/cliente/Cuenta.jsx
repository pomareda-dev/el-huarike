import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";

import { AppHeader } from "@/components/cliente/Cabeceras";
import { Button, Icon } from "@/components/ui";
import { CUENTA } from "@/content/cliente";
import { CONTACTO } from "@/content/sitio";
import { cargarMisReservasApi } from "@/lib/clienteApi";
import { iniciales } from "@/lib/cuenta";
import { me } from "@/services/auth";
import { CLAVE_TOKEN, leer } from "@/services/storage";
import { useCuenta } from "@/store/cuentaContexto";

/**
 * Cuenta del cliente.
 *
 * Es la pantalla que abre el cuarto ítem de la tab bar mobile: datos de la
 * sesión, cuántas cuentas viven en este navegador y la salida. La maqueta no
 * tiene servidor, así que aquí se dice explícitamente.
 */
export const Cuenta = () => {
  const { sesion, salir } = useCuenta();
  const navegar = useNavigate();
  const [perfil, setPerfil] = useState(null);
  const [cantidadReservas, setCantidadReservas] = useState(null);

  const cerrarSesion = () => {
    salir();
    navegar("/login", { replace: true });
  };

  useEffect(() => {
    let vigente = true;
    const token = leer(CLAVE_TOKEN, null);
    if (!token || !sesion) return undefined;
    me(token).then((respuesta) => vigente && setPerfil(respuesta.data ?? respuesta)).catch(() => {});
    cargarMisReservasApi()
      .then((respuesta) => vigente && setCantidadReservas((respuesta.proximas ?? respuesta.data?.proximas ?? []).length))
      .catch(() => {});
    return () => { vigente = false; };
  }, [sesion]);
  // Al cerrar sesión la vista se desmonta en el mismo ciclo: sin este guardia
  // se renderizaría un instante con la sesión ya nula.
  if (!sesion) return <Navigate to="/login" replace />;
  const usuario = perfil ?? sesion;

  return (
    <>
      <AppHeader
        titulo={CUENTA.titulo}
        accion={
          <Link
            className="app-header__action"
            to="/contacto"
            aria-label="Ayuda con tu cuenta"
          >
            <Icon name="info" size={20} />
          </Link>
        }
      />

      <div className="app-page app-page--center">
        <div className="app-page__head">
          <h1 className="app-page__title">{CUENTA.titulo}</h1>
          <p className="app-page__lead">{CUENTA.bajada}</p>
        </div>

        <div className="account-card">
          <div className="account-card__head">
            <span className="account-card__avatar" aria-hidden="true">
              {iniciales(usuario.nombre)}
            </span>
            <div>
              <p className="text-card-title">{usuario.nombre}</p>
              <p className="text-body text-muted-ink">{usuario.correo}</p>
            </div>
          </div>

          <hr className="divider" />

          <div className="summary-card__rows">
            <div className="summary-row">
              <span className="summary-row__label">Reservas próximas</span>
              <span className="summary-row__value">{cantidadReservas ?? "—"}</span>
            </div>
            <div className="summary-row"><span className="summary-row__label">Cuenta</span><span className="summary-row__value">Datos verificados</span></div>
          </div>

          <Button onClick={cerrarSesion}>{CUENTA.cerrarSesion}</Button>

          <p className="form-card-brand__nota">{CUENTA.editarPerfil}</p>

          <hr className="divider" />

          <div className="stack">
            <p className="text-body-strong">{CUENTA.ayuda}</p>
            <Button
              variante="whatsapp"
              icono="whatsapp"
              as="a"
              href={CONTACTO.whatsappUrl}
              target="_blank"
              rel="noreferrer"
            >
              {CUENTA.whatsapp}
            </Button>
            <Button variante="secondary" icono="phone" as="a" href={CONTACTO.celularEnlace}>
              {CONTACTO.celular}
            </Button>
          </div>
        </div>
      </div>
    </>
  );
};
