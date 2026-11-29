import { Menu, Moon, PanelLeftClose, PanelLeftOpen, Sun } from "lucide-react";
import { useTheme } from "../../theme/ThemeContext";
import "./Header.css";

interface HeaderProps {
  expanded: boolean;
  isMobile: boolean;
  onToggle: () => void;
  title: string;
}

export function Header({ expanded, isMobile, onToggle, title }: HeaderProps) {
  const Icon = isMobile ? Menu : expanded ? PanelLeftClose : PanelLeftOpen;
  const { tema, alternar } = useTheme();
  const escuro = tema === "escuro";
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
      <button
        type="button"
        className="header__theme"
        onClick={alternar}
        aria-label={escuro ? "Ativar tema claro" : "Ativar tema escuro"}
        title={escuro ? "Tema claro" : "Tema escuro"}
      >
        {escuro ? <Sun size={20} /> : <Moon size={20} />}
      </button>
      <div className="header__brand" aria-hidden="true">
        <span className="header__dot" /> Luis
      </div>
    </header>
  );
}
