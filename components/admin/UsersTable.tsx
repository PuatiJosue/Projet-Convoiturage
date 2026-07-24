"use client";

import { Trash2 } from "lucide-react";
import { BadgeRole } from "@/lib/admin/badges";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAdminTheme } from "@/hooks/useAdminTheme";
import type { User } from "@/lib/admin/types";

interface Props {
  users: User[];
  onDelete: (id: number) => void;
  onToggle: (id: number, actif: boolean) => void;
}

export default function UsersTable({ users, onDelete, onToggle }: Props) {
  const { t } = useLanguage();
  const { card, text, divider } = useAdminTheme();
  const count = users.length;

  return (
    <div style={{ animation: "fadeInUp 0.4s ease forwards" }}>
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ color: text.primary, fontSize: "1.3rem", fontWeight: 800, margin: "0 0 4px" }}>{t("admin.manageUsers")}</h2>
        <p style={{ color: text.tertiary, fontSize: 13, margin: 0 }}>
          {count} {count > 1 ? t("admin.userPlural") : t("admin.userSingular")}
        </p>
      </div>

      {users.map(u => (
        <div key={u.id} className="data-row" style={{ ...card, borderRadius: 12, padding: "16px 20px", marginBottom: 8, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ width: 42, height: 42, borderRadius: "50%", background: "linear-gradient(135deg,#22c55e,#06b6d4)", display: "flex", alignItems: "center", justifyContent: "center", color: "white", fontWeight: 700, fontSize: 16, overflow: "hidden", flexShrink: 0 }}>
              {u.photo_url
                ? <img src={u.photo_url} alt={u.nom} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                : u.nom.charAt(0).toUpperCase()}
            </div>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <p style={{ color: text.primary, fontWeight: 700, margin: 0, fontSize: 14 }}>{u.nom}</p>
                <BadgeRole role={u.role} />
              </div>
              <p style={{ color: text.tertiary, margin: 0, fontSize: 13 }}>{u.email}</p>
            </div>
          </div>

          {u.role !== "admin" && (
            <div style={{ display: "flex", gap: 8 }}>
              <button
                className="btn-toggle"
                onClick={() => onToggle(u.id, u.actif)}
                style={{
                  background: u.actif ? "rgba(245,158,11,0.12)" : "rgba(34,197,94,0.12)",
                  color: u.actif ? "#f59e0b" : "#22c55e",
                  border: `1px solid ${u.actif ? "rgba(245,158,11,0.3)" : "rgba(34,197,94,0.3)"}`,
                }}
              >
                {u.actif ? t("admin.disableBtn") : t("admin.enableBtn")}
              </button>
              <button className="btn-del" onClick={() => onDelete(u.id)}><Trash2 size={15} /></button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
