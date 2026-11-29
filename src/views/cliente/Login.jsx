import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import { Button, Campo, ToastBrand } from "@/components/ui";
import { AUTH_LOGIN, CAMPOS_AUTH } from "@/content/cliente";
import { CONTACTO } from "@/content/sitio";
import { AuthLayout } from "@/layout/AuthLayout";
import { validarClave, validarCorreo } from "@/lib/cuenta";
import { hoyISO } from "@/lib/horario";
import { reservasDemoPanel } from "@/lib/panelDemo";
import { ApiError } from "@/services/api";
import { useCuenta } from "@/store/cuentaContexto";
import { useReservas } from "@/store/reservasContexto";

/**
 * Login único de cliente y administrador contra el API.
 *
 * Las credenciales se validan en el backend: el 401 dice qué campo falló
 * (`campo`) y el 429 pide esperar. La redirección sigue decidida por el rol
 * (`admin` → `/panel`, `cliente` → `/reservar`).
 */
export const Login = () => {
  const { sesion, estaLogueado, entrar, entrarConDemo } = useCuenta();
  const { sembrarDemoPanel } = useReservas();
  const navegar = useNavigate();
  const ubicacion = useLocation();
  const pedido = ubicacion.state?.desde ?? null;

  // El rol decide el destino; una ruta pedida solo se respeta si pertenece al
  // área de ese rol.
  const destinoDe = (rol) => {
    const area = rol === "admin" ? "/panel" : "/reservar";
    if (pedido && (rol === "admin" ? pedido.startsWith("/panel") : !pedido.startsWith("/panel"))) {
      return pedido;
    }
    return area;
  };

  const [correo, setCorreo] = useState("");
  const [clave, setClave] = useState("");
  const [errores, setErrores] = useState({});
  const [enviando, setEnviando] = useState(false);
  const [aviso, setAviso] = useState(null);

  const correoRef = useRef(null);
  const claveRef = useRef(null);

  useEffect(() => {
    if (estaLogueado) navegar(destinoDe(sesion?.rol), { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estaLogueado, sesion, pedido, navegar]);

  /** Traduce un fallo del API al formulario (campo) o a un aviso general. */
  const manejarError = (error) => {
    if (!(error instanceof ApiError)) {
      setAviso({ titulo: "Algo falló", mensaje: "Intentá de nuevo en unos instantes." });
      return;
    }
    if (error.deRed) {
      setAviso({ titulo: "Problema de conexión", mensaje: error.message });
      return;
    }
    if (error.status === 429) {
      setAviso({ titulo: "Demasiados intentos", mensaje: error.message });
      return;
    }
    if (error.status === 401) {
      const campo = error.campo === "correo" ? "correo" : "clave";
      setErrores({ [campo]: error.message });
      (campo === "correo" ? correoRef : claveRef).current?.focus();
      return;
    }
    setAviso({ titulo: "Algo falló", mensaje: error.message });
  };

  const enviar = async (evento) => {
    evento.preventDefault();

    const errorCorreo = validarCorreo(correo);
    const errorClave = validarClave(clave);
    if (errorCorreo || errorClave) {
      setErrores({ correo: errorCorreo, clave: errorClave });
      (errorCorreo ? correoRef : claveRef).current?.focus();
      return;
    }

    setErrores({});
    setEnviando(true);
    try {
      const usuario = await entrar(correo, clave);
      // Transición: el panel aún lee reservas locales hasta migrar al API.
      if (usuario.rol === "admin") {
        sembrarDemoPanel(reservasDemoPanel(), hoyISO());
      }
    } catch (error) {
      manejarError(error);
    } finally {
      setEnviando(false);
    }
  };

  const entrarConGoogle = async () => {
    setErrores({});
    setEnviando(true);
    try {
      await entrarConDemo();
    } catch (error) {
      manejarError(error);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <AuthLayout titulo="Ingresar" pie={AUTH_LOGIN.pieLegal}>
      <h1 className="auth__title">{AUTH_LOGIN.titulo}</h1>
      <p className="auth__subtitle">{AUTH_LOGIN.bajada}</p>

      <form className="auth__form" onSubmit={enviar} noValidate>
        <Campo
          id="login-correo"
          label={CAMPOS_AUTH.correo.label}
          ayuda={CAMPOS_AUTH.correo.ayuda}
          error={errores.correo}
          inputRef={correoRef}
          type="email"
          name="correo"
          autoComplete="email"
          placeholder={CAMPOS_AUTH.correo.placeholder}
          value={correo}
          onChange={(evento) => setCorreo(evento.target.value)}
          requerido
        />

        <Campo
          id="login-clave"
          label={CAMPOS_AUTH.clave.label}
          ayuda={CAMPOS_AUTH.clave.ayuda}
          error={errores.clave}
          inputRef={claveRef}
          type="password"
          name="clave"
          autoComplete="current-password"
          value={clave}
          onChange={(evento) => setClave(evento.target.value)}
          requerido
        />

        <button
          type="button"
          className="auth__link"
          onClick={() => setAviso({ titulo: AUTH_LOGIN.recuperarTitulo, mensaje: AUTH_LOGIN.recuperarMensaje(CONTACTO.correo) })}
        >
          {AUTH_LOGIN.olvide}
        </button>

        <Button type="submit" className="btn-block-brand" disabled={enviando}>
          {AUTH_LOGIN.boton}
        </Button>

        <p className="auth__separador">o</p>

        <Button
          variante="secondary"
          className="btn-block-brand"
          type="button"
          onClick={entrarConGoogle}
          disabled={enviando}
        >
          {AUTH_LOGIN.google}
        </Button>
        <p className="field__hint">{AUTH_LOGIN.demoNota}</p>

        <p className="auth__cuenta">
          {AUTH_LOGIN.preguntaCuenta}
          <Link to="/registro"> {AUTH_LOGIN.accionCuenta}</Link>
        </p>
      </form>

      <ToastBrand
        mostrar={Boolean(aviso)}
        tono="info"
        titulo={aviso?.titulo ?? ""}
        mensaje={aviso?.mensaje ?? ""}
        onClose={() => setAviso(null)}
      />
    </AuthLayout>
  );
};
