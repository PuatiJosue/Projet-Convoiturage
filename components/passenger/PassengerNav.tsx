"use client";

import { Bell, LogOut, X, Menu, AlertTriangle } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useTheme } from "@/contexts/ThemeContext";

interface Props {
  scrolled: boolean;
  mobileOpen: boolean;
  activeNav: string;
  nonLues: number;
  onToggleNotif: () => void;
  onDeconnecter: () => void;
  onToggleMobile: () => void;
  onNavClick: (href: string) => void;
  onReport?: () => void;
}

export default function PassengerNav({ scrolled, mobileOpen, activeNav, nonLues, onToggleNotif, onDeconnecter, onToggleMobile, onNavClick, onReport }: Props) {
  const { t } = useLanguage();
  const { isDark } = useTheme();

  const NAV_LINKS = [
    { href: "/dashboard-passenger", label: t("nav.home") },
    { href: "/mes-reservations",    label: t("nav.myReservations") },
    { href: "/historique",          label: t("nav.history") },
    { href: "/stats/passager",      label: t("nav.stats") },
    { href: "/profil",              label: t("nav.profile") },
  ];

  const navBg = isDark
    ? scrolled ? "rgba(7,9,26,0.85)" : "rgba(7,9,26,0.4)"
    : scrolled ? "rgba(255,255,255,0.95)" : "rgba(255,255,255,0.7)";

  const navBorder = isDark
    ? scrolled ? "1px solid rgba(124,58,237,0.3)" : "1px solid rgba(124,58,237,0.1)"
    : scrolled ? "1px solid rgba(0,0,0,0.08)" : "1px solid rgba(0,0,0,0.04)";

  const navShadow = scrolled
    ? isDark ? "0 4px 30px rgba(124,58,237,0.15)" : "0 2px 12px rgba(0,0,0,0.06)"
    : "none";

  return (
    <nav style={{
      position: "sticky", top: 0, zIndex: 50,
      background: navBg,
      backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)",
      borderBottom: navBorder,
      boxShadow: navShadow,
      transition: "all 0.4s",
    }}>
      <div style={{ maxWidth: 1280, margin: "0 auto", padding: "0 24px", display: "flex", alignItems: "center", justifyContent: "space-between", height: 64 }}>

        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: "linear-gradient(135deg,#7C3AED,#EC4899)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, color: "white", fontSize: 13 }}>MT</div>
          <span style={{ color: isDark ? "white" : "#111827", fontWeight: 800, fontSize: 17, letterSpacing: "-0.3px" }}>Move Together</span>
          <span style={{ padding: "2px 10px", borderRadius: 20, fontSize: 11, fontWeight: 700, background: isDark ? "rgba(124,58,237,0.2)" : "rgba(124,58,237,0.1)", color: "#7C3AED", border: "1px solid rgba(124,58,237,0.3)" }}>{t("passenger.badge")}</span>
        </div>

        <div style={{ display: "flex", gap: 4, alignItems: "center" }} className="nav-desktop">
          {NAV_LINKS.map(l => (
            <a
              key={l.href} href={l.href}
              onClick={() => onNavClick(l.href)}
              style={{
                position: "relative", padding: "8px 14px", borderRadius: 8,
                color: activeNav === l.href
                  ? (isDark ? "#A78BFA" : "#7C3AED")
                  : (isDark ? "rgba(255,255,255,0.88)" : "#6B7280"),
                fontSize: 14, fontWeight: activeNav === l.href ? 700 : 500,
                textDecoration: "none", transition: "color 0.2s",
                borderBottom: activeNav === l.href ? `2px solid ${isDark ? "#A78BFA" : "#7C3AED"}` : "2px solid transparent",
                paddingBottom: "6px",
              }}
            >
              {l.label}
            </a>
          ))}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <button
            onClick={onToggleNotif}
            style={{ position: "relative", width: 36, height: 36, borderRadius: 10, background: isDark ? "rgba(124,58,237,0.15)" : "rgba(124,58,237,0.08)", border: `1px solid ${isDark ? "rgba(124,58,237,0.3)" : "rgba(124,58,237,0.2)"}`, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: "#7C3AED" }}
          >
            <Bell size={16} />
            {nonLues > 0 && (
              <span style={{ position: "absolute", top: -4, right: -4, width: 16, height: 16, borderRadius: "50%", background: "#EC4899", color: "white", fontSize: 10, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center" }}>{nonLues}</span>
            )}
          </button>

          {onReport && (
            <button
              onClick={onReport}
              style={{ display: "flex", alignItems: "center", gap: 6, padding: "7px 14px", borderRadius: 10, background: isDark ? "rgba(245,158,11,0.1)" : "rgba(245,158,11,0.08)", border: "1px solid rgba(245,158,11,0.25)", color: "#f59e0b", fontSize: 13, fontWeight: 600, cursor: "pointer" }}
            >
              <AlertTriangle size={14} /> Signaler
            </button>
          )}

          <button
            onClick={onDeconnecter}
            style={{ display: "flex", alignItems: "center", gap: 6, padding: "7px 14px", borderRadius: 10, background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.25)", color: "#ef4444", fontSize: 13, fontWeight: 600, cursor: "pointer" }}
          >
            <LogOut size={14} /> {t("nav.logout")}
          </button>

          <button
            onClick={onToggleMobile}
            className="hamburger-btn"
            style={{ display: "none", width: 36, height: 36, borderRadius: 10, background: isDark ? "rgba(124,58,237,0.15)" : "rgba(124,58,237,0.08)", border: `1px solid ${isDark ? "rgba(124,58,237,0.3)" : "rgba(124,58,237,0.2)"}`, cursor: "pointer", color: "#7C3AED", alignItems: "center", justifyContent: "center" }}
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div style={{ borderTop: `1px solid ${isDark ? "rgba(124,58,237,0.15)" : "rgba(0,0,0,0.06)"}`, padding: "12px 24px", display: "flex", flexDirection: "column", gap: 4, background: isDark ? "rgba(7,9,26,0.95)" : "rgba(255,255,255,0.98)" }}>
          {NAV_LINKS.map(l => (
            <a key={l.href} href={l.href} style={{ color: isDark ? "rgba(255,255,255,0.88)" : "#374151", padding: "10px 0", borderBottom: `1px solid ${isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.05)"}`, fontSize: 15, textDecoration: "none", fontWeight: 500 }}>{l.label}</a>
          ))}
        </div>
      )}
    </nav>
  );
}
