import { Outlet, useLocation } from "react-router-dom";
import { Header } from "./Header";
import { Sidebar } from "./Sidebar";
import { useSidebar } from "./useSidebar";
import "./AppLayout.css";

const TITULOS: Record<string, string> = {
  "/": "Home",
  "/estudos/base-conhecimento": "Base de conhecimento",
};

export function AppLayout() {
  const sidebar = useSidebar();
  const { pathname } = useLocation();

  return (
    <div className="app">
      <Sidebar
        collapsed={sidebar.collapsed}
        mobileOpen={sidebar.mobileOpen}
        isMobile={sidebar.isMobile}
        onNavigate={sidebar.closeMobile}
      />
      <div className="app__main">
        <Header
          expanded={sidebar.expanded}
          isMobile={sidebar.isMobile}
          onToggle={sidebar.toggle}
          title={TITULOS[pathname] ?? ""}
        />
        <main className="app__content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
