import { Outlet } from "react-router-dom";
import { Header } from "./Header";
import { Sidebar } from "./Sidebar";
import { useSidebar } from "./useSidebar";
import "./AppLayout.css";

export function AppLayout() {
  const sidebar = useSidebar();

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
          title="Meu Planejamento"
        />
        <main className="app__content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
