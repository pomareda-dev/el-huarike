import { Outlet } from "react-router-dom";

import { Footer } from "@/components/public/Footer";
import { Header } from "@/components/public/Header";
import { Topbar } from "@/components/public/Topbar";
import { useSite } from "@/store/siteContexto";

/**
 * Layout del sitio publico: barra superior, header sticky con navegacion y
 * footer. La promocion elegida se muestra en el header porque vive en el store
 * compartido, no en cada pagina.
 */
export const PublicLayout = () => {
  const { promocion, quitarPromocion } = useSite();

  return (
    <>
      <a className="skip-link" href="#contenido">
        Saltar al contenido
      </a>
      <Topbar />
      <Header promocion={promocion} onQuitarPromocion={quitarPromocion} />
      <main id="contenido" tabIndex={-1}>
        <Outlet />
      </main>
      <Footer />
    </>
  );
};
