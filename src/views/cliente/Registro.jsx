import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import { Campo } from "@/components/cliente/Campo";
import { Button } from "@/components/ui";
import { AUTH_REGISTRO, CAMPOS_AUTH } from "@/content/cliente";
import { CONTACTO } from "@/content/sitio";
import { AuthLayout } from "@/layout/AuthLayout";
import {
  buscarCuenta,
  normalizarCorreo,
  validarClave,
  validarCorreo,
  validarNombre,
} from "@/lib/cuenta";
import { useCuenta } from "@/store/cuentaContexto";
import { useReservas } from "@/store/reservasContexto";

/**
 * Registro de cliente: nombre, correo y contraseña, como el prototipo.
 *
 * Al crear la cuenta se siembran dos reservas próximas y una pasada de ejemplo
 * (decisión de la demo) para que «Mis reservas» muestre el mismo estado que el
 * diseño.
 */
export const Registro = () => {
  const { cuentas, estaLogueado, registrar, entrarConDemo } = useCuenta();
  const { sembrarReservas } = useReservas();
  const navegar = useNavigate();
  const ubicacion = useLocation();
  const destino = ubicacion.state?.desde ?? "/reservar";

  const [datos, setDatos] = useState({ nombre: "", correo: "", clave: "" });
  const [errores, setErrores] = useState({});
  const [tocados, setTocados] = useState({});

  const nombreRef = useRef(null);
  const correoRef = useRef(null);
  const claveRef = useRef(null);

  useEffect(() => {
    if (estaLogueado) navegar(destino, { replace: true });
  }, [estaLogueado, destino, navegar]);

  const validar = (valores) => ({
    nombre: validarNombre(valores.nombre),
    correo: validarCorreo(valores.correo),
    clave: validarClave(valores.clave),
  });

  const cambiar = (campo) => (evento) => {
    const valores = { ...datos, [campo]: evento.target.value };
    setDatos(valores);
    if (tocados[campo]) setErrores(validar(valores));
  };

  const salirDelCampo = (campo) => () => {
    setTocados((previos) => ({ ...previos, [campo]: true }));
    setErrores(validar(datos));
  };

  const enviar = (evento) => {
    evento.preventDefault();

    const nuevos = validar(datos);
    const correoUsado = nuevos.correo ? null : buscarCuenta(cuentas, datos.correo);
    if (correoUsado) nuevos.correo = AUTH_REGISTRO.correoDuplicado;

    if (nuevos.nombre || nuevos.correo || nuevos.clave) {
      setTocados({ nombre: true, correo: true, clave: true });
      setErrores(nuevos);
      if (nuevos.nombre) nombreRef.current?.focus();
      else if (nuevos.correo) correoRef.current?.focus();
      else claveRef.current?.focus();
      return;
    }

    setErrores({});
    registrar({
      nombre: datos.nombre.trim(),
      correo: normalizarCorreo(datos.correo),
      clave: datos.clave,
    });
    sembrarReservas({
      correo: normalizarCorreo(datos.correo),
      nombre: datos.nombre.trim(),
      telefono: CONTACTO.celular,
    });
  };

  return (
    <AuthLayout titulo="Crear cuenta" pie={AUTH_REGISTRO.pieLegal}>
      <h1 className="auth__title">{AUTH_REGISTRO.titulo}</h1>
      <p className="auth__subtitle">{AUTH_REGISTRO.bajada}</p>

      <form className="auth__form" onSubmit={enviar} noValidate>
        <Campo
          id="registro-nombre"
          label={CAMPOS_AUTH.nombre.label}
          ayuda={CAMPOS_AUTH.nombre.ayuda}
          error={errores.nombre}
          inputRef={nombreRef}
          type="text"
          name="nombre"
          autoComplete="name"
          placeholder={CAMPOS_AUTH.nombre.placeholder}
          value={datos.nombre}
          onChange={cambiar("nombre")}
          onBlur={salirDelCampo("nombre")}
          requerido
        />

        <Campo
          id="registro-correo"
          label={CAMPOS_AUTH.correo.label}
          ayuda={CAMPOS_AUTH.correo.ayuda}
          error={errores.correo}
          inputRef={correoRef}
          type="email"
          name="correo"
          autoComplete="email"
          placeholder={CAMPOS_AUTH.correo.placeholder}
          value={datos.correo}
          onChange={cambiar("correo")}
          onBlur={salirDelCampo("correo")}
          requerido
        />

        <Campo
          id="registro-clave"
          label={CAMPOS_AUTH.clave.label}
          ayuda={CAMPOS_AUTH.clave.ayuda}
          error={errores.clave}
          inputRef={claveRef}
          type="password"
          name="clave"
          autoComplete="new-password"
          value={datos.clave}
          onChange={cambiar("clave")}
          onBlur={salirDelCampo("clave")}
          requerido
        />

        <Button type="submit" className="btn-block-brand">
          {AUTH_REGISTRO.boton}
        </Button>

        <p className="auth__separador">o</p>

        <Button
          variante="secondary"
          className="btn-block-brand"
          type="button"
          onClick={entrarConDemo}
        >
          {AUTH_REGISTRO.google}
        </Button>
        <p className="field__hint">{AUTH_REGISTRO.demoNota}</p>

        <p className="auth__cuenta">
          {AUTH_REGISTRO.preguntaCuenta}
          <Link to="/login"> {AUTH_REGISTRO.accionCuenta}</Link>
        </p>
      </form>
    </AuthLayout>
  );
};
