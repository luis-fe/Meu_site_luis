import { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { BookImage, BookOpen, ChevronDown, Download, GraduationCap, Home, type LucideIcon } from "lucide-react";
import "./Sidebar.css";

interface SidebarProps {
  collapsed: boolean;
  mobileOpen: boolean;
  isMobile: boolean;
  onNavigate: () => void;
}

interface Item { to: string; label: string; icon: LucideIcon }

const ESTUDOS: Item[] = [
  { to: "/estudos/base-conhecimento", label: "Base de conhecimento", icon: BookOpen },
  { to: "/estudos/hq-conhecimento", label: "HQ Conhecimento", icon: BookImage },
];

export const APK_URL = "/downloads/meu-site-luis.apk";

export function Sidebar({ collapsed, mobileOpen, isMobile, onNavigate }: SidebarProps) {
  const { pathname } = useLocation();
  const [estudosOpen, setEstudosOpen] = useState(true);
  const estudosAtivo = pathname.startsWith("/estudos");

  const cls = ["sidebar", collapsed && "sidebar--collapsed", isMobile && "sidebar--mobile", mobileOpen && "sidebar--open"]
    .filter(Boolean)
    .join(" ");

  return (
    <>
      {isMobile && mobileOpen && <div className="sidebar-overlay" onClick={onNavigate} aria-hidden="true" />}
      <nav id="sidebar" className={cls} aria-label="Menu principal" inert={isMobile && !mobileOpen ? true : undefined}>
        <div className="sidebar__logo">
          <span className="sidebar__logo-mark">L</span>
          <span className="sidebar__label">Luis · Estudos</span>
        </div>

        <ul className="sidebar__list">
          <li>
            <NavLink to="/" end className="sidebar__link" title={collapsed ? "Home" : undefined} onClick={onNavigate}>
              <Home size={20} aria-hidden="true" />
              <span className="sidebar__label">Home</span>
            </NavLink>
          </li>

          <li>
            <button
              type="button"
              className={`sidebar__link sidebar__group ${estudosAtivo ? "is-parent-active" : ""}`}
              aria-expanded={estudosOpen}
              aria-controls="menu-estudos"
              title={collapsed ? "Meus Estudos" : undefined}
              onClick={() => setEstudosOpen((o) => !o)}
            >
              <GraduationCap size={20} aria-hidden="true" />
              <span className="sidebar__label">Meus Estudos</span>
              <ChevronDown size={16} className={`sidebar__chevron ${estudosOpen ? "is-open" : ""}`} aria-hidden="true" />
            </button>
            {estudosOpen && (
              <ul id="menu-estudos" className="sidebar__sublist">
                {ESTUDOS.map(({ to, label, icon: Icon }) => (
                  <li key={to}>
                    <NavLink to={to} className="sidebar__link sidebar__sublink" title={collapsed ? label : undefined} onClick={onNavigate}>
                      <Icon size={18} aria-hidden="true" />
                      <span className="sidebar__label">{label}</span>
                    </NavLink>
                  </li>
                ))}
              </ul>
            )}
          </li>
        </ul>

        <div className="sidebar__footer">
          <a href={APK_URL} download className="sidebar__link sidebar__apk" title={collapsed ? "Baixar APK" : undefined}>
            <Download size={20} aria-hidden="true" />
            <span className="sidebar__label">Baixar APK</span>
          </a>
        </div>
      </nav>
    </>
  );
}
