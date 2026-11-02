import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import { Campo } from "@/components/cliente/Campo";
import { Button, ToastBrand } from "@/components/ui";
import { AUTH_LOGIN, CAMPOS_AUTH } from "@/content/cliente";
import { CONTACTO } from "@/content/sitio";
import { AuthLayout } from "@/layout/AuthLayout";
import { validarAcceso, validarClave, validarCorreo } from "@/lib/cuenta";
import { useCuenta } from "@/store/cuentaContexto";

/**
 * Login único de cliente y administrador.
 *
 * No hay backend: se validan los datos y se busca la cuenta en el estado
 * guardado. Si el acceso es correcto, la sesión queda en `localStorage` y se
 * retoma la ruta que el cliente había pedido (`/reservar` por defecto).
 */
export const Login = () => {
  const { cuentas, estaLogueado, entrar, entrarConDemo } = useCuenta();
  const navegar = useNavigate();
  const ubicacion = useLocation();
  const destino = ubicacion.state?.desde ?? "/reservar";

  const [correo, setCorreo] = useState("");
  const [clave, setClave] = useState("");
  const [errores, setErrores] = useState({});
  const [aviso, setAviso] = useState(false);

  const correoRef = useRef(null);
  const claveRef = useRef(null);

  useEffect(() => {
    if (estaLogueado) navegar(destino, { replace: true });
  }, [estaLogueado, destino, navegar]);

  const enviar = (evento) => {
    evento.preventDefault();

    const errorCorreo = validarCorreo(correo);
    const errorClave = validarClave(clave);
    if (errorCorreo || errorClave) {
      setErrores({ correo: errorCorreo, clave: errorClave });
      (errorCorreo ? correoRef : claveRef).current?.focus();
      return;
    }

    const resultado = validarAcceso(cuentas, correo, clave);
    if (resultado.error) {
      setErrores({ [resultado.campo]: resultado.error });
      (resultado.campo === "correo" ? correoRef : claveRef).current?.focus();
      return;
    }

    setErrores({});
    entrar(resultado.cuenta.correo);
  };

  const entrarConGoogle = () => {
    setErrores({});
    entrarConDemo();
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

        <button type="button" className="auth__link" onClick={() => setAviso(true)}>
          {AUTH_LOGIN.olvide}
        </button>

        <Button type="submit" className="btn-block-brand">
          {AUTH_LOGIN.boton}
        </Button>

        <p className="auth__separador">o</p>

        <Button
          variante="secondary"
          className="btn-block-brand"
          type="button"
          onClick={entrarConGoogle}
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
        mostrar={aviso}
        tono="info"
        titulo={AUTH_LOGIN.recuperarTitulo}
        mensaje={AUTH_LOGIN.recuperarMensaje(CONTACTO.correo)}
        onClose={() => setAviso(false)}
      />
    </AuthLayout>
  );
};
