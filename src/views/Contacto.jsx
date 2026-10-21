export const Contacto = () => {
  return (
    <div className="container">
      <div className="row mb-5">
        <div className="col-md-12 text-center">
          <h1>Contacto</h1>
          <p className="mt-3">
            {" "}
            Puedes usar los siguientes medios para contactarnos{" "}
          </p>
        </div>
      </div>

      <div className="row">
        <div className="col-md-6">
          <h4 className="mb-4">Formulario</h4>
          <form>
            <div className="mb-3">
              <label for="nya" className="form-label txt_negrita">
                Nombres y Apellidos
              </label>
              <input
                type="text"
                className="form-control"
                id="nya"
                aria-describedby="nyaHelp"
                required
              />
              <div id="nyaHelp" className="form-text">
                Ejemplo: Carlos Torres Rojas
              </div>
            </div>
            <div className="mb-3">
              <label for="email" className="form-label txt_negrita">
                Email
              </label>
              <input
                type="email"
                className="form-control"
                id="email"
                aria-describedby="emailHelp"
                required
              />
              <div id="emailHelp" className="form-text">
                Ejemplo: miemail@mail.com
              </div>
            </div>
            <div className="mb-3">
              <label for="asunto" className="form-label txt_negrita">
                Asunto
              </label>
              <input
                type="text"
                className="form-control"
                id="asunto"
                aria-describedby="asuntoHelp"
                required
              />
              <div id="asuntoHelp" className="form-text">
                Ejemplo: Solicitud de Compra
              </div>
            </div>
            <div className="mb-3">
              <label for="mensaje" className="form-label txt_negrita">
                Mensaje
              </label>
              <textarea
                className="form-control"
                id="mensaje"
                rows="3"
                required
              ></textarea>
            </div>
            <button type="submit" className="btn btn-primary">
              Aceptar
            </button>
          </form>
        </div>
      </div>

      <div className="row">
        <div className="col-sm-6">
          <h4 className="mb-4">Datos de Contacto</h4>
          <div className="mb-3">
            <img
              src="iconos/house-door.svg"
              alt="Dirección"
              width="32"
              height="32"
            />{" "}
            Av. Lunitas # 386 - Codelandia
          </div>
          <div className="mb-3">
            <img
              src="iconos/telephone-forward-fill.svg"
              alt="Teléfono"
              width="32"
              height="32"
            />{" "}
            444 4444 | 999 999 999
          </div>
          <div className="mb-3">
            <img src="iconos/envelope.svg" alt="Email" width="32" height="32" />{" "}
            mail@miproyecto.com
          </div>
        </div>
        <div className="col-sm-6">
          <h4>Redes Sociales</h4>
          <ul className="lrs">
            <li>
              <a href="#">
                <img
                  src="iconos/twitter.svg"
                  title="Twitter"
                  alt="Twitter"
                  width="32"
                  height="32"
                />
              </a>
            </li>
            <li>
              <a href="#">
                <img
                  src="iconos/facebook.svg"
                  title="Facebook"
                  alt="Facebook"
                  width="32"
                  height="32"
                />
              </a>
            </li>
            <li>
              <a href="#">
                <img
                  src="iconos/youtube.svg"
                  title="YouTube"
                  alt="YouTube"
                  width="32"
                  height="32"
                />
              </a>
            </li>
            <li>
              <a href="#">
                <img
                  src="iconos/instagram.svg"
                  title="Instagram"
                  alt="Instagram"
                  width="32"
                  height="32"
                />
              </a>
            </li>
            <li>
              <a href="#">
                <img
                  src="iconos/tiktok.svg"
                  title="TikTok"
                  alt="TikTok"
                  width="32"
                  height="32"
                />
              </a>
            </li>
            <li>
              <a href="#">
                <img
                  src="iconos/spotify.svg"
                  title="Spotify"
                  alt="Spotify"
                  width="32"
                  height="32"
                />
              </a>
            </li>
            <li>
              <a href="#">
                <img
                  src="iconos/whatsapp.svg"
                  title="WhatsApp"
                  alt="WhatsApp"
                  width="32"
                  height="32"
                />
              </a>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};
