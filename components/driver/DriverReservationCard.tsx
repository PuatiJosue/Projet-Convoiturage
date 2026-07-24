"use client";

import { useState } from "react";
import StatusBadge from "@/components/StatusBadge";
import { useLanguage } from "@/contexts/LanguageContext";

export interface Reservation {
  id: number;
  passager: string;
  destination: string;
  statut: string;
}

export function DriverReservationCard({ r, onContact, isDark }: {
  r: Reservation;
  onContact: (nom: string) => void;
  isDark: boolean;
}) {
  const [hovered, setHovered] = useState(false);
  const { t } = useLanguage();

  return (
    <div
      onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
      style={{
        background: isDark
          ? hovered ? "rgba(255,255,255,0.07)" : "rgba(255,255,255,0.03)"
          : hovered ? "#F9FAFB" : "#FFFFFF",
        backdropFilter: isDark ? "blur(20px)" : "none",
        border: isDark
          ? hovered ? "1px solid rgba(34,197,94,0.4)" : "1px solid rgba(255,255,255,0.07)"
          : `1px solid ${hovered ? "rgba(34,197,94,0.3)" : "rgba(0,0,0,0.07)"}`,
        borderRadius: 16, padding: 20, marginBottom: 12,
        boxShadow: isDark
          ? hovered ? "0 20px 40px rgba(34,197,94,0.1)" : "0 4px 20px rgba(0,0,0,0.2)"
          : hovered ? "0 4px 16px rgba(0,0,0,0.08)" : "0 1px 4px rgba(0,0,0,0.05)",
        transition: "all 0.3s cubic-bezier(0.23,1,0.32,1)", position: "relative", overflow: "hidden",
      }}
    >
      {isDark && hovered && <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 1, background: "linear-gradient(90deg,transparent,#22c55e,#06b6d4,transparent)" }} />}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 36, height: 36, borderRadius: "50%", background: "linear-gradient(135deg,#22c55e,#06b6d4)", display: "flex", alignItems: "center", justifyContent: "center", color: "white", fontWeight: 700, fontSize: 14 }}>
            {r.passager.charAt(0).toUpperCase()}
          </div>
          <p style={{ color: isDark ? "white" : "#111827", fontWeight: 700, margin: 0, fontSize: 15 }}>{r.passager}</p>
        </div>
        <StatusBadge statut={r.statut} />
      </div>
      <p style={{ color: isDark ? "rgba(255,255,255,0.4)" : "#6B7280", margin: "0 0 14px", fontSize: 13 }}>→ {r.destination}</p>
      <button
        onClick={() => onContact(r.passager)}
        style={{ width: "100%", padding: "10px", borderRadius: 10, border: `1px solid rgba(34,197,94,${isDark ? 0.4 : 0.3})`, background: hovered ? "linear-gradient(135deg,#22c55e,#06b6d4)" : isDark ? "rgba(34,197,94,0.15)" : "rgba(34,197,94,0.08)", color: hovered ? "white" : "#22c55e", fontWeight: 700, fontSize: 13, cursor: "pointer", transition: "all 0.3s" }}
      >
        {t("driver.contact")} {r.passager} →
      </button>
    </div>
  );
}
