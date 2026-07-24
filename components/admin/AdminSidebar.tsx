"use client";

import { LayoutDashboard, Users, ShieldCheck, Car, CalendarCheck, BarChart3, LogOut, CreditCard, Bell, LifeBuoy } from "lucide-react";
import { NAV_ITEMS } from "@/lib/admin/constants";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAdminTheme } from "@/hooks/useAdminTheme";

const ICONS: Record<string, React.ComponentType<{ size?: number; strokeWidth?: number }>> = {
  LayoutDashboard, Users, ShieldCheck, Car, CalendarCheck, BarChart3, CreditCard, Bell, LifeBuoy,
};

interface Props {
  onglet: string;
  setOnglet: (id: string) => void;
  onDeconnecter: () => void;
  notifCount?: number;
}

export default function AdminSidebar({ onglet, setOnglet, onDeconnecter, notifCount = 0 }: Props) {
  const { t } = useLanguage();
  const { isDark, text } = useAdminTheme();

  return (
    <aside className="sidebar-desktop" style={{
      position: "relative", zIndex: 20, width: 230,
      background: isDark ? "rgba(7,9,26,0.88)" : "#FFFFFF",
      borderRight: `1px solid ${isDark ? "rgba(245,158,11,0.12)" : "rgba(0,0,0,0.08)"}`,
      display: "flex", flexDirection: "column",
      padding: "24px 12px", flexShrink: 0,
      backdropFilter: isDark ? "blur(20px)" : "none",
      boxShadow: isDark ? "none" : "1px 0 0 rgba(0,0,0,0.04)",
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "0 6px", marginBottom: 28 }}>
        <div style={{ width: 38, height: 38, background: "linear-gradient(135deg,#7C3AED,#F59E0B)", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, color: "white", fontSize: 12 }}>MT</div>
        <div>
          <p style={{ color: text.primary, fontWeight: 800, fontSize: 15, margin: 0, letterSpacing: "-0.3px" }}>Move Together</p>
          <p style={{ color: text.muted, fontSize: 11, margin: 0 }}>{t("admin.role")}</p>
        </div>
      </div>

      <div style={{ height: 1, background: isDark ? "linear-gradient(90deg,transparent,rgba(245,158,11,0.3),transparent)" : "rgba(0,0,0,0.07)", marginBottom: 16 }} />

      <nav style={{ display: "flex", flexDirection: "column", gap: 4, flex: 1 }}>
        {NAV_ITEMS.map(item => {
          const Icon = ICONS[item.iconName];
          return (
            <button key={item.id} className={`sidebar-item${onglet === item.id ? " active" : ""}`} onClick={() => setOnglet(item.id)}>
              {Icon && <Icon size={17} strokeWidth={2} />}
              <span style={{ flex: 1 }}>{t(item.labelKey)}</span>
              {item.id === "notifications" && notifCount > 0 && (
                <span style={{ background: "#ef4444", color: "white", fontSize: 10, fontWeight: 800, minWidth: 18, height: 18, borderRadius: 9, display: "flex", alignItems: "center", justifyContent: "center", padding: "0 4px" }}>
                  {notifCount > 99 ? "99+" : notifCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div style={{ height: 1, background: isDark ? "linear-gradient(90deg,transparent,rgba(239,68,68,0.2),transparent)" : "rgba(239,68,68,0.15)", margin: "16px 0" }} />
      <button onClick={onDeconnecter} style={{ display: "flex", alignItems: "center", gap: 10, padding: "11px 16px", borderRadius: 10, cursor: "pointer", background: "rgba(239,68,68,0.08)", color: "#f87171", border: "1px solid rgba(239,68,68,0.2)", fontWeight: 600, fontSize: 14, transition: "all 0.2s" }}>
        <LogOut size={16} strokeWidth={2} /> {t("nav.logout")}
      </button>
    </aside>
  );
}
