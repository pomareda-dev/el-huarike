import { useState } from "react";
import { Outlet } from "react-router-dom";

import { Panelbarra } from "@/components/Panelbarra";
import { Panelmenu } from "@/components/Panelmenu";

export const PanelLayout = () => {
  const [toggled, setToggled] = useState(false);

  return (
    <div
      className={`sb-nav-fixed${toggled ? " sb-sidenav-toggled" : ""}`}
    >
      <Panelbarra onToggleSidebar={() => setToggled((t) => !t)} />
      <div id="layoutSidenav">
        <Panelmenu />
        <div id="layoutSidenav_content">
          <main>
            <Outlet />
          </main>
          <footer className="py-4 bg-light mt-auto">
            <div className="container-fluid px-4">
              <div className="d-flex align-items-center justify-content-between small">
                <div className="text-muted">
                  Copyright &copy; Your Website 2023
                </div>
                <div>
                  <a href="#">Privacy Policy</a>
                  &middot;
                  <a href="#">Terms &amp; Conditions</a>
                </div>
              </div>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
};
