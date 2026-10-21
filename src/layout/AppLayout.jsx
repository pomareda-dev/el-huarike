import { Outlet } from "react-router-dom";

import { Navegacion } from "@/components/Navegacion";
import { Footer } from "@/components/Footer";

export const AppLayout = () => {
  return (
    <>
      <Navegacion />
      <main>
        <Outlet />
      </main>
      <Footer />
    </>
  );
};
