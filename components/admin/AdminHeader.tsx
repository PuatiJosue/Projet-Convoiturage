"use client";

import { Menu } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAdminTheme } from "@/hooks/useAdminTheme";

interface Props {
  onToggleMobileSidebar: () => void;
}

export default function AdminHeader({ onToggleMobileSidebar }: Props) {
  const { t } = useLanguage();
  const { isDark, text } = useAdminTheme();

  return (
    <header style={{
      padding: "18px 28px",
      borderBottom: `1px solid ${isDark ? "rgba(245,158,11,0.12)" : "rgba(0,0,0,0.08)"}`,
      display: "flex", justifyContent: "space-between", alignItems: "center",
      background: isDark ? "rgba(7,9,26,0.75)" : "rgba(255,255,255,0.95)",
      backdropFilter: isDark ? "blur(20px)" : "blur(8px)",
      boxShadow: isDark ? "none" : "0 1px 3px rgba(0,0,0,0.06)",
      position: "sticky", top: 0, zIndex: 50,
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <button
          className="mobile-nav-btn"
          onClick={onToggleMobileSidebar}
          style={{ display: "none", background: "none", border: "none", color: text.primary, cursor: "pointer", padding: "4px 8px", alignItems: "center", justifyContent: "center" }}
        >
          <Menu size={22} />
        </button>
        <h1 style={{ color: text.primary, fontSize: "1.2rem", fontWeight: 800, margin: 0, letterSpacing: "-0.3px" }}>
          {t("nav.dashboard")} <span style={{ color: isDark ? "#FBBF24" : "#7C3AED" }}>— {t("admin.role")}</span>
        </h1>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "5px 14px", borderRadius: 20, background: isDark ? "rgba(245,158,11,0.12)" : "rgba(124,58,237,0.08)", border: `1px solid ${isDark ? "rgba(245,158,11,0.3)" : "rgba(124,58,237,0.2)"}`, color: isDark ? "#FBBF24" : "#7C3AED", fontSize: 11, fontWeight: 700, letterSpacing: 1.5, textTransform: "uppercase" }}>
          <span style={{ width: 6, height: 6, borderRadius: "50%", background: isDark ? "#FBBF24" : "#7C3AED", boxShadow: isDark ? "0 0 6px #FBBF24" : "0 0 6px rgba(124,58,237,0.5)", display: "inline-block" }} />
          Admin
        </div>
        <div style={{ width: 36, height: 36, borderRadius: "50%", background: "linear-gradient(135deg,#7C3AED,#F59E0B)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, fontWeight: 800, color: "white" }}>A</div>
      </div>
    </header>
  );
}
