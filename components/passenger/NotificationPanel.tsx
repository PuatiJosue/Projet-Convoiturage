"use client";

import type { Notification } from "@/lib/passenger/types";
import { useLanguage } from "@/contexts/LanguageContext";

interface Props {
  notifications: Notification[];
}

export default function NotificationPanel({ notifications }: Props) {
  const { t } = useLanguage();

  return (
    <div style={{ position: "fixed", top: 70, right: 20, background: "#0E0E2C", border: "1px solid rgba(124,58,237,0.3)", borderRadius: 16, padding: 16, width: 310, maxHeight: 380, overflowY: "auto", zIndex: 200, boxShadow: "0 20px 60px rgba(0,0,0,0.6)" }}>
      <h3 style={{ color: "white", fontWeight: 700, fontSize: 15, margin: "0 0 12px" }}>{t("notif.title")}</h3>
      {notifications.length === 0 ? (
        <p style={{ color: "rgba(255,255,255,0.4)", fontSize: 14, textAlign: "center" }}>{t("notif.empty")}</p>
      ) : notifications.map((n, i) => (
        <div key={i} style={{ background: n.lu ? "rgba(255,255,255,0.03)" : "rgba(124,58,237,0.12)", border: n.lu ? "1px solid rgba(255,255,255,0.06)" : "1px solid rgba(124,58,237,0.3)", borderRadius: 10, padding: 12, marginBottom: 8 }}>
          <p style={{ color: "white", fontSize: 13, margin: "0 0 4px" }}>{n.message}</p>
          <p style={{ color: "rgba(255,255,255,0.35)", fontSize: 11, margin: 0 }}>
            {new Date(n.date_notification).toLocaleDateString("fr-CA")}
          </p>
        </div>
      ))}
    </div>
  );
}
