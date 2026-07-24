"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useTheme } from "@/contexts/ThemeContext";

const AUTH_PAGES = ["/login", "/register", "/forgot-password", "/reset-password"];

export default function NavArrows() {
  const { isDark } = useTheme();
  const pathname = usePathname();
  const [loggedIn, setLoggedIn] = useState(false);

  useEffect(() => {
    const check = () => setLoggedIn(!!localStorage.getItem("user"));
    check();
    window.addEventListener("storage", check);
    return () => window.removeEventListener("storage", check);
  }, [pathname]);

  if (!loggedIn || AUTH_PAGES.includes(pathname)) return null;

  const btnStyle: React.CSSProperties = {
    width: 36,
    height: 36,
    borderRadius: 10,
    border: "1px solid var(--border-card)",
    background: "var(--bg-card)",
    backdropFilter: "blur(12px)",
    WebkitBackdropFilter: "blur(12px)",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: isDark ? "rgba(255,255,255,0.55)" : "rgba(0,0,0,0.45)",
    boxShadow: "0 2px 12px rgba(0,0,0,0.18)",
    transition: "all 0.2s ease",
  };

  const hover = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.currentTarget.style.transform = "scale(1.1)";
    e.currentTarget.style.color = isDark ? "rgba(255,255,255,0.9)" : "rgba(0,0,0,0.8)";
  };
  const leave = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.currentTarget.style.transform = "scale(1)";
    e.currentTarget.style.color = isDark ? "rgba(255,255,255,0.55)" : "rgba(0,0,0,0.45)";
  };

  return (
    <div style={{ position: "fixed", bottom: 72, left: 20, zIndex: 9999, display: "flex", gap: 6 }}>
      <button onClick={() => window.history.back()}    title="Page précédente" style={btnStyle} onMouseEnter={hover} onMouseLeave={leave}>
        <ChevronLeft  size={18} strokeWidth={2.5} />
      </button>
      <button onClick={() => window.history.forward()} title="Page suivante"    style={btnStyle} onMouseEnter={hover} onMouseLeave={leave}>
        <ChevronRight size={18} strokeWidth={2.5} />
      </button>
    </div>
  );
}
