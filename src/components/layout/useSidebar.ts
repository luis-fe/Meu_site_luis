import { useCallback, useEffect, useState } from "react";

const KEY = "sidebar-collapsed";
const MOBILE_QUERY = "(max-width: 767px)";

function readCollapsed(): boolean {
  try {
    return localStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
}

/** Estado do menu lateral: recolhido (desktop) ou aberto como gaveta (mobile). */
export function useSidebar() {
  const [collapsed, setCollapsed] = useState(readCollapsed);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(() => window.matchMedia(MOBILE_QUERY).matches);

  useEffect(() => {
    const mq = window.matchMedia(MOBILE_QUERY);
    const onChange = () => {
      setIsMobile(mq.matches);
      setMobileOpen(false);
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, collapsed ? "1" : "0");
    } catch {
      /* armazenamento indisponível: segue sem lembrar */
    }
  }, [collapsed]);

  const toggle = useCallback(() => {
    if (isMobile) setMobileOpen((o) => !o);
    else setCollapsed((c) => !c);
  }, [isMobile]);

  const closeMobile = useCallback(() => setMobileOpen(false), []);

  return {
    isMobile,
    collapsed: !isMobile && collapsed,
    expanded: isMobile ? mobileOpen : !collapsed,
    mobileOpen,
    toggle,
    closeMobile,
  };
}
