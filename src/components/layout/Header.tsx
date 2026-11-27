import { Menu, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import "./Header.css";

interface HeaderProps {
  expanded: boolean;
  isMobile: boolean;
  onToggle: () => void;
  title: string;
}

export function Header({ expanded, isMobile, onToggle, title }: HeaderProps) {
  const Icon = isMobile ? Menu : expanded ? PanelLeftClose : PanelLeftOpen;
  return (
    <header className="header">
      <button
        type="button"
        className="header__toggle"
        onClick={onToggle}
        aria-expanded={expanded}
        aria-controls="sidebar"
        aria-label={expanded ? "Recolher menu" : "Expandir menu"}
      >
        <Icon size={22} />
      </button>
      <h1 className="header__title">{title}</h1>
      <div className="header__brand" aria-hidden="true">
        <span className="header__dot" /> Luis
      </div>
    </header>
  );
}
