import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { useToast } from "../components/ui/Toast";
import { api, type Tema } from "../services/api";

const KEY = "tema";

interface ThemeCtx {
  tema: Tema;
  alternar: () => void;
}

const ThemeContext = createContext<ThemeCtx | null>(null);

function aplicar(tema: Tema) {
  const root = document.documentElement;
  if (tema === "escuro") root.dataset.theme = "dark";
  else delete root.dataset.theme;
  try {
    localStorage.setItem(KEY, tema);
  } catch {
    /* sem armazenamento local: o banco continua sendo a fonte */
  }
}

function lerLocal(): Tema {
  try {
    return localStorage.getItem(KEY) === "escuro" ? "escuro" : "claro";
  } catch {
    return "claro";
  }
}

/**
 * Tema claro/escuro. A escolha fica no banco (tabela configuracao);
 * a cópia local só evita a tela "piscar" enquanto o banco responde.
 */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const [tema, setTema] = useState<Tema>(lerLocal);
  const toast = useToast();

  useEffect(() => {
    let ativo = true;
    api
      .obterConfiguracao()
      .then((cfg) => {
        if (!ativo) return;
        setTema(cfg.tema);
        aplicar(cfg.tema);
      })
      .catch(() => {
        /* offline/sem API: mantém o tema local */
      });
    return () => {
      ativo = false;
    };
  }, []);

  const alternar = useCallback(() => {
    setTema((atual) => {
      const novo: Tema = atual === "escuro" ? "claro" : "escuro";
      aplicar(novo);
      api.salvarTema(novo).catch(() => toast.show("Tema aplicado, mas não foi possível salvar no banco"));
      return novo;
    });
  }, [toast]);

  return <ThemeContext.Provider value={{ tema, alternar }}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme deve ser usado dentro de <ThemeProvider>");
  return ctx;
}
