"use client";

import { CreditCard, UserPlus, ShieldCheck, Bell } from "lucide-react";
import { useAdminTheme } from "@/hooks/useAdminTheme";
import type { AdminNotif } from "@/lib/admin/types";

interface Props { notifs: AdminNotif[]; }

const TYPE_CONFIG = {
  driver:       { icon: UserPlus,    color: "#06b6d4", bg: "rgba(6,182,212,0.12)",   border: "rgba(6,182,212,0.25)",   label: "Nouveau conducteur" },
  payment:      { icon: CreditCard,  color: "#22c55e", bg: "rgba(34,197,94,0.12)",   border: "rgba(34,197,94,0.25)",   label: "Paiement reçu"      },
  verification: { icon: ShieldCheck, color: "#f59e0b", bg: "rgba(245,158,11,0.12)",  border: "rgba(245,158,11,0.25)",  label: "Vérification"       },
};

export default function AdminNotifications({ notifs }: Props) {
  const { card, text } = useAdminTheme();

  return (
    <div style={{ animation: "fadeInUp 0.4s ease forwards" }}>
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ color: text.primary, fontSize: "1.3rem", fontWeight: 800, margin: "0 0 4px" }}>Notifications</h2>
        <p style={{ color: text.tertiary, fontSize: 13, margin: 0 }}>Activité des 7 derniers jours</p>
      </div>

      {notifs.length === 0 ? (
        <div style={{ ...card, borderRadius: 14, padding: "60px 0", textAlign: "center" }}>
          <Bell size={36} color={text.muted} style={{ marginBottom: 12 }} />
          <p style={{ color: text.muted, fontSize: 14, margin: 0 }}>Aucune activité récente</p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {notifs.map(n => {
            const cfg = TYPE_CONFIG[n.type];
            const Icon = cfg.icon;
            return (
              <div key={n.id} className="data-row" style={{ ...card, borderRadius: 12, padding: "14px 20px", display: "flex", alignItems: "center", gap: 14 }}>
                <div style={{ width: 40, height: 40, borderRadius: 10, background: cfg.bg, border: `1px solid ${cfg.border}`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <Icon size={18} color={cfg.color} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ color: text.primary, fontWeight: 700, fontSize: 14, margin: "0 0 2px" }}>{n.message}</p>
                  <p style={{ color: text.tertiary, fontSize: 12, margin: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{n.detail}</p>
                </div>
                <div style={{ textAlign: "right", flexShrink: 0 }}>
                  <span style={{ background: cfg.bg, color: cfg.color, border: `1px solid ${cfg.border}`, fontSize: 10, fontWeight: 700, padding: "3px 10px", borderRadius: 20, textTransform: "uppercase" as const }}>
                    {cfg.label}
                  </span>
                  <p style={{ color: text.muted, fontSize: 11, margin: "4px 0 0", textAlign: "right" }}>
                    {new Date(n.created_at).toLocaleDateString("fr-CA", { day: "numeric", month: "short" })}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
