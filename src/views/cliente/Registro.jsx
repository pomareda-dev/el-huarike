import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import { Button, Campo, ToastBrand } from "@/components/ui";
import { AUTH_REGISTRO, CAMPOS_AUTH } from "@/content/cliente";
import { AuthLayout } from "@/layout/AuthLayout";
import {
  normalizarCorreo,
  validarClave,
  validarCorreo,
  validarNombre,
  validarTelefono,
} from "@/lib/cuenta";
import { ApiError } from "@/services/api";
import { useCuenta } from "@/store/cuentaContexto";
import { useReservas } from "@/store/reservasContexto";

/** Campo del formulario para cada campo de validación del API. */
const CAMPO_API = {
  nombre: "nombre",
  correo: "correo",
  telefono: "telefono",
  password: "clave",
  password_confirmation: "confirmacion",
};

/**
 * Registro de cliente contra el API.
 *
 * El backend exige teléfono (formato peruano) y confirmación de contraseña, y
 * crea la cuenta con rol `cliente` ya activa: la sesión queda abierta con el
 * token que devuelve `auth/register`. La siembra local de reservas de ejemplo
 * se mantiene durante la transición (la vista «Mis reservas» aún es local).
 */
export const Registro = () => {
  const { estaLogueado, registrar, entrarConDemo } = useCuenta();
  const { sembrarReservas } = useReservas();
  const navegar = useNavigate();
  const ubicacion = useLocation();
  const destino = ubicacion.state?.desde ?? "/reservar";

  const [datos, setDatos] = useState({
    nombre: "",
    correo: "",
    telefono: "",
    clave: "",
    confirmacion: "",
  });
  const [errores, setErrores] = useState({});
  const [tocados, setTocados] = useState({});
  const [enviando, setEnviando] = useState(false);
  const [aviso, setAviso] = useState(null);

  const nombreRef = useRef(null);
  const correoRef = useRef(null);
  const telefonoRef = useRef(null);
  const claveRef = useRef(null);
  const confirmacionRef = useRef(null);

  useEffect(() => {
    if (estaLogueado) navegar(destino, { replace: true });
  }, [estaLogueado, destino, navegar]);

  const validarConfirmacion = (valores) => {
    if (String(valores.confirmacion ?? "") === "") return "Repite tu contraseña";
    if (valores.confirmacion !== valores.clave) return "Las contraseñas no coinciden";
    return null;
  };

  const validar = (valores) => ({
    nombre: validarNombre(valores.nombre),
    correo: validarCorreo(valores.correo),
    telefono: validarTelefono(valores.telefono),
    clave: validarClave(valores.clave),
    confirmacion: validarConfirmacion(valores),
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

  /** Mapea los errores 422 del API (por campo) al formulario. */
  const erroresDelApi = (error) => {
    const nuevos = {};
    for (const [campoApi, mensajes] of Object.entries(error.errors ?? {})) {
      const campo = CAMPO_API[campoApi] ?? campoApi;
      if (!nuevos[campo] && Array.isArray(mensajes) && mensajes[0]) {
        nuevos[campo] = mensajes[0];
      }
    }
    return nuevos;
  };

  const manejarError = (error) => {
    if (error instanceof ApiError && error.status === 422 && error.errors) {
      const nuevos = erroresDelApi(error);
      setErrores(nuevos);
      const primero = ["nombre", "correo", "telefono", "clave", "confirmacion"].find(
        (campo) => nuevos[campo],
      );
      const refs = {
        nombre: nombreRef,
        correo: correoRef,
        telefono: telefonoRef,
        clave: claveRef,
        confirmacion: confirmacionRef,
      };
      if (primero) refs[primero].current?.focus();
      return;
    }
    setAviso({
      titulo:
        error instanceof ApiError && error.status === 429
          ? "Demasiados intentos"
          : "Algo falló",
      mensaje:
        error instanceof ApiError
          ? error.message
          : "Intentá de nuevo en unos instantes.",
    });
  };

  const enviar = async (evento) => {
    evento.preventDefault();

    const nuevos = validar(datos);
    if (Object.values(nuevos).some(Boolean)) {
      setTocados({ nombre: true, correo: true, telefono: true, clave: true, confirmacion: true });
      setErrores(nuevos);
      const primero = ["nombre", "correo", "telefono", "clave", "confirmacion"].find(
        (campo) => nuevos[campo],
      );
      const refs = {
        nombre: nombreRef,
        correo: correoRef,
        telefono: telefonoRef,
        clave: claveRef,
        confirmacion: confirmacionRef,
      };
      if (primero) refs[primero].current?.focus();
      return;
    }

    setErrores({});
    setEnviando(true);
    const correo = normalizarCorreo(datos.correo);
    try {
      await registrar({
        nombre: datos.nombre.trim(),
        correo,
        telefono: datos.telefono,
        clave: datos.clave,
        confirmacion: datos.confirmacion,
      });
      // Transición: «Mis reservas» sigue local hasta migrar al API.
      sembrarReservas({
        correo,
        nombre: datos.nombre.trim(),
        telefono: datos.telefono,
      });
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
          id="registro-telefono"
          label={CAMPOS_AUTH.telefono.label}
          ayuda={CAMPOS_AUTH.telefono.ayuda}
          error={errores.telefono}
          inputRef={telefonoRef}
          type="tel"
          name="telefono"
          autoComplete="tel"
          placeholder={CAMPOS_AUTH.telefono.placeholder}
          value={datos.telefono}
          onChange={cambiar("telefono")}
          onBlur={salirDelCampo("telefono")}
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

        <Campo
          id="registro-confirmacion"
          label={CAMPOS_AUTH.confirmacion.label}
          ayuda={CAMPOS_AUTH.confirmacion.ayuda}
          error={errores.confirmacion}
          inputRef={confirmacionRef}
          type="password"
          name="confirmacion"
          autoComplete="new-password"
          value={datos.confirmacion}
          onChange={cambiar("confirmacion")}
          onBlur={salirDelCampo("confirmacion")}
          requerido
        />

        <Button type="submit" className="btn-block-brand" disabled={enviando}>
          {AUTH_REGISTRO.boton}
        </Button>

        <p className="auth__separador">o</p>

        <Button
          variante="secondary"
          className="btn-block-brand"
          type="button"
          onClick={entrarConGoogle}
          disabled={enviando}
        >
          {AUTH_REGISTRO.google}
        </Button>
        <p className="field__hint">{AUTH_REGISTRO.demoNota}</p>

        <p className="auth__cuenta">
          {AUTH_REGISTRO.preguntaCuenta}
          <Link to="/login"> {AUTH_REGISTRO.accionCuenta}</Link>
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
