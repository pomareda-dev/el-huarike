import { describe, expect, it } from "vitest";

import {
  buscarCuenta,
  huellaClave,
  iniciales,
  normalizarCorreo,
  primerNombre,
  validarAcceso,
  validarClave,
  validarCorreo,
  validarNombre,
  validarTelefono,
} from "./cuenta";

const cuentaLucia = () => ({
  correo: "lucia.ramirez@correo.pe",
  nombre: "Lucía Ramírez",
  clave: huellaClave("reserva2024"),
  rol: "cliente",
});

describe("validarCorreo", () => {
  it("dice qué falta cuando no hay arroba", () => {
    expect(validarCorreo("lucia.ramirez.correo.pe")).toBe(
      "Revisa el correo: falta el @",
    );
  });

  it("dice qué falta cuando no hay dominio con punto", () => {
    expect(validarCorreo("lucia@correope")).toBe(
      "Revisa el correo: falta el dominio después del @",
    );
  });

  it("rechaza un correo vacío y con espacios", () => {
    expect(validarCorreo("   ")).toBe("Escribe tu correo electrónico");
    expect(validarCorreo("lucia ramirez@correo.pe")).toBe(
      "El correo no puede tener espacios",
    );
  });

  it("acepta un correo completo aunque venga con mayúsculas y espacios", () => {
    expect(validarCorreo("  Lucia.Ramirez@Correo.PE ")).toBeNull();
  });
});

describe("validarClave y validarNombre", () => {
  it("exige el largo mínimo de la contraseña", () => {
    expect(validarClave("reserva")).toBe(
      "La contraseña debe tener al menos 8 caracteres",
    );
    expect(validarClave("reserva2024")).toBeNull();
    expect(validarClave("")).toBe("Escribe tu contraseña");
  });

  it("exige un nombre completo de al menos 3 letras", () => {
    expect(validarNombre("Lu")).toBe("El nombre debe tener al menos 3 letras");
    expect(validarNombre("Lucía Ramírez")).toBeNull();
    expect(validarNombre("")).toBe("Escribe tu nombre completo");
  });
});

describe("validarTelefono", () => {
  it("acepta 9 dígitos con espacios, guiones o el +51 delante", () => {
    expect(validarTelefono("987 654 321")).toBeNull();
    expect(validarTelefono("+51 987 654 321")).toBeNull();
    expect(validarTelefono("987-654-321")).toBeNull();
  });

  it("exige exactamente 9 dígitos, como el prototipo", () => {
    expect(validarTelefono("+51 987 654 32")).toBe("El teléfono debe tener 9 dígitos");
    expect(validarTelefono("9876543210")).toBe("El teléfono debe tener 9 dígitos");
    expect(validarTelefono("")).toBe("Escribe tu teléfono");
    expect(validarTelefono("987 654 32a")).toBe(
      "El teléfono solo puede tener números",
    );
  });
});

describe("huellaClave", () => {
  it("es estable y no deja la contraseña en texto plano", () => {
    const huella = huellaClave("reserva2024");

    expect(huella).toBe(huellaClave("reserva2024"));
    expect(huella).not.toContain("reserva");
    expect(huella).not.toBe(huellaClave("reserva2025"));
  });
});

describe("validarAcceso", () => {
  it("devuelve la cuenta cuando el correo y la contraseña coinciden", () => {
    const cuenta = cuentaLucia();

    expect(validarAcceso([cuenta], "Lucia.Ramirez@correo.pe", "reserva2024")).toEqual({
      cuenta,
    });
  });

  it("avisa cuando no hay cuenta con ese correo", () => {
    expect(validarAcceso([cuentaLucia()], "otra@correo.pe", "reserva2024")).toEqual({
      error: "No encontramos una cuenta con ese correo. Crea una para continuar.",
      campo: "correo",
    });
  });

  it("avisa cuando la contraseña no coincide", () => {
    expect(validarAcceso([cuentaLucia()], "lucia.ramirez@correo.pe", "otraclave")).toEqual({
      error: "La contraseña no coincide con la de esta cuenta",
      campo: "clave",
    });
  });

  it("valida el formato antes de buscar la cuenta", () => {
    expect(validarAcceso([], "lucia.correo.pe", "reserva2024")).toEqual({
      error: "Revisa el correo: falta el @",
      campo: "correo",
    });
  });
});

describe("helpers de presentación", () => {
  it("normaliza el correo para comparar", () => {
    expect(normalizarCorreo(" Lucia.Ramirez@Correo.PE ")).toBe(
      "lucia.ramirez@correo.pe",
    );
  });

  it("busca la cuenta sin distinguir mayúsculas", () => {
    expect(buscarCuenta([cuentaLucia()], "LUCIA.RAMIREZ@CORREO.PE")).not.toBeNull();
    expect(buscarCuenta([cuentaLucia()], "nadie@correo.pe")).toBeNull();
  });

  it("arma iniciales y primer nombre para el avatar", () => {
    expect(iniciales("Lucía Ramírez")).toBe("LR");
    expect(iniciales("Lucía")).toBe("L");
    expect(primerNombre("Lucía Ramírez")).toBe("Lucía");
  });
});

describe("validarAcceso · cuenta desactivada", () => {
  it("no deja entrar a una cuenta que un administrador desactivó", () => {
    const cuentas = [
      {
        correo: "lucia.ramirez@correo.pe",
        nombre: "Lucía Ramírez",
        clave: huellaClave("reserva2024"),
        rol: "cliente",
        activa: false,
      },
    ];
    const resultado = validarAcceso(cuentas, "lucia.ramirez@correo.pe", "reserva2024");
    expect(resultado).toEqual({
      error: "Tu cuenta está desactivada. Pide a un administrador que la reactive.",
      campo: "correo",
    });
  });
});
