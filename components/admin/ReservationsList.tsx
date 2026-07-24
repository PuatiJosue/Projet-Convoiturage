"use client";

import { BadgeStatut } from "@/lib/admin/badges";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAdminTheme } from "@/hooks/useAdminTheme";
import type { Reservation } from "@/lib/admin/types";

interface Props {
  reservations: Reservation[];
}

export default function ReservationsList({ reservations }: Props) {
  const { t } = useLanguage();
  const { card, text, divider } = useAdminTheme();
  const count = reservations.length;

  return (
    <div style={{ animation: "fadeInUp 0.4s ease forwards" }}>
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ color: text.primary, fontSize: "1.3rem", fontWeight: 800, margin: "0 0 4px" }}>{t("admin.allRes")}</h2>
        <p style={{ color: text.tertiary, fontSize: 13, margin: 0 }}>
          {count} {count > 1 ? t("admin.resTotal") : t("admin.resSingular")}
        </p>
      </div>

      {reservations.map(r => (
        <div key={r.id} className="data-row" style={{ ...card, borderRadius: 12, padding: "16px 20px", marginBottom: 8, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ width: 42, height: 42, borderRadius: "50%", background: "rgba(168,85,247,0.2)", display: "flex", alignItems: "center", justifyContent: "center", color: "#a855f7", fontWeight: 700, fontSize: 16 }}>
              {r.passager.charAt(0).toUpperCase()}
            </div>
            <div>
              <p style={{ color: text.primary, fontWeight: 700, margin: "0 0 3px", fontSize: 14 }}>{r.passager}</p>
              <p style={{ color: text.tertiary, margin: 0, fontSize: 13 }}>→ {r.destination}</p>
            </div>
          </div>
          <BadgeStatut statut={r.statut} />
        </div>
      ))}
    </div>
  );
}
