"use client";

import { LayoutDashboard, Users, ShieldCheck, Car, CalendarCheck, BarChart3, LogOut, CreditCard, Bell, LifeBuoy, type LucideIcon } from "lucide-react";
import { NAV_ITEMS } from "@/lib/admin/constants";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAdminTheme } from "@/hooks/useAdminTheme";

const ICONS: Record<string, LucideIcon> = { LayoutDashboard, Users, ShieldCheck, Car, CalendarCheck, BarChart3, CreditCard, Bell, LifeBuoy };

interface Props {
  onglet: string;
  onNavigate: (id: string) => void;
  onDeconnecter: () => void;
  onClose: () => void;
  notifCount?: number;
}

export default function MobileSidebar({ onglet, onNavigate, onDeconnecter, onClose, notifCount = 0 }: Props) {
  const { t } = useLanguage();
  const { isDark, text } = useAdminTheme();

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 100, display: "flex" }}>
      <div style={{ background: isDark ? "rgba(7,9,26,0.97)" : "#FFFFFF", borderRight: `1px solid ${isDark ? "rgba(245,158,11,0.15)" : "rgba(0,0,0,0.08)"}`, width: 240, padding: "24px 12px", display: "flex", flexDirection: "column", gap: 4, backdropFilter: isDark ? "blur(20px)" : "none" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "0 6px", marginBottom: 24 }}>
          <div style={{ width: 36, height: 36, background: "linear-gradient(135deg,#7C3AED,#F59E0B)", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, color: "white", fontSize: 12 }}>MT</div>
          <span style={{ color: text.primary, fontWeight: 800, fontSize: 15 }}>Move Together</span>
        </div>

        {NAV_ITEMS.map(item => {
          const Icon = ICONS[item.iconName];
          return (
            <button key={item.id} className={`sidebar-item${onglet === item.id ? " active" : ""}`} onClick={() => onNavigate(item.id)}>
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

        <button onClick={onDeconnecter} style={{ display: "flex", alignItems: "center", gap: 10, padding: "11px 16px", borderRadius: 10, cursor: "pointer", background: "rgba(239,68,68,0.08)", color: "#f87171", border: "1px solid rgba(239,68,68,0.2)", fontWeight: 600, fontSize: 14, marginTop: 16 }}>
          <LogOut size={16} strokeWidth={2} /> {t("nav.logout")}
        </button>
      </div>
      <div style={{ flex: 1, background: "rgba(0,0,0,0.5)" }} onClick={onClose} />
    </div>
  );
}
