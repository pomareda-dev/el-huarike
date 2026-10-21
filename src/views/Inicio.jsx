export const Inicio = () => {
  return (
    <div className="container">
      <div className="row">
        <div className="row row-cols-1 text-center mt-5 mb-3">
          <h2>Planes</h2>
        </div>
        <div className="row row-cols-1 row-cols-md-3 mb-3 text-center">
          <div className="col">
            <div className="card mb-4 rounded-3 shadow-sm">
              <div className="card-header py-3">
                <h4 className="my-0 fw-normal">Free</h4>
              </div>
              <div className="card-body">
                <h1 className="card-title pricing-card-title">
                  $0 <small className="text-muted fw-light">/mensual</small>
                </h1>
                <ul className="list-unstyled mt-3 mb-4">
                  <li>10 usuarios</li>
                  <li>2 GB de almacenamiento</li>
                  <li>Soporte email</li>
                  <li>Acceso al centro de ayuda</li>
                </ul>
                <button
                  type="button"
                  className="w-100 btn btn-lg btn-outline-primary"
                >
                  Elegir
                </button>
              </div>
            </div>
          </div>
          <div className="col">
            <div className="card mb-4 rounded-3 shadow-sm">
              <div className="card-header py-3">
                <h4 className="my-0 fw-normal">Plata</h4>
              </div>
              <div className="card-body">
                <h1 className="card-title pricing-card-title">
                  $15 <small className="text-muted fw-light">/mensual</small>
                </h1>
                <ul className="list-unstyled mt-3 mb-4">
                  <li>20 usuarios</li>
                  <li>10 GB de almacenamiento</li>
                  <li>Soporte email</li>
                  <li>Acceso al centro de ayuda</li>
                </ul>
                <button type="button" className="w-100 btn btn-lg btn-primary">
                  Elegir
                </button>
              </div>
            </div>
          </div>
          <div className="col">
            <div className="card mb-4 rounded-3 shadow-sm border-primary">
              <div className="card-header py-3 text-white bg-primary border-primary">
                <h4 className="my-0 fw-normal">Oro</h4>
              </div>
              <div className="card-body">
                <h1 className="card-title pricing-card-title">
                  $29 <small className="text-muted fw-light">/mensual</small>
                </h1>
                <ul className="list-unstyled mt-3 mb-4">
                  <li>30 usuarios</li>
                  <li>15 GB de almacenamiento</li>
                  <li>Soporte email y móvil</li>
                  <li>Acceso al centro de ayuda</li>
                </ul>
                <button type="button" className="w-100 btn btn-lg btn-primary">
                  Elegir
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="row">
        <div className="row row-cols-1 text-center mt-5 mb-3">
          <h2>Newsletter</h2>
        </div>
        <div className="row">
          <form action="" method="">
            <div className="row justify-content-center">
              <div className="col-lg-6">
                <div className="input-group">
                  <input
                    type="email"
                    className="form-control"
                    id="email"
                    name="email"
                    placeholder="micorreo@mail.com"
                    required
                  />
                  <span className="input-group-btn">
                    <button className="btn btn-primary" type="submit">
                      Aceptar
                    </button>
                  </span>
                </div>
              </div>
            </div>
          </form>
        </div>
      </div>
      <hr />
    </div>
  );
};
