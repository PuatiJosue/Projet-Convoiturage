"use client";

import { useState } from "react";
import { CheckCircle2, Clock, XCircle, Eye, EyeOff } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAdminTheme } from "@/hooks/useAdminTheme";
import type { User } from "@/lib/admin/types";

const COLORS = ["#3b82f6","#8b5cf6","#10b981","#f59e0b","#ef4444","#06b6d4","#ec4899"];

type Statut = "en_attente" | "en_cours" | "valide" | "refuse";

interface Props {
  users: User[];
  onSetStatut: (id: number, statut: string) => void;
}

function StatutBadge({ statut }: { statut?: Statut }) {
  const configs: Record<Statut, { label: string; bg: string; color: string; border: string }> = {
    en_attente: { label: "En attente", bg: "rgba(156,163,175,0.12)", color: "#9CA3AF", border: "rgba(156,163,175,0.3)" },
    en_cours:   { label: "En cours",   bg: "rgba(245,158,11,0.12)",  color: "#f59e0b", border: "rgba(245,158,11,0.3)"  },
    valide:     { label: "Validé",     bg: "rgba(16,185,129,0.12)",  color: "#10b981", border: "rgba(16,185,129,0.3)"  },
    refuse:     { label: "Refusé",     bg: "rgba(239,68,68,0.12)",   color: "#ef4444", border: "rgba(239,68,68,0.3)"   },
  };
  const c = configs[statut ?? "en_attente"];
  return (
    <span style={{ background: c.bg, color: c.color, border: `1px solid ${c.border}`, padding: "3px 10px", borderRadius: 20, fontSize: 11, fontWeight: 700, whiteSpace: "nowrap", flexShrink: 0 }}>
      {c.label}
    </span>
  );
}

function PermisPhoto({ url }: { url?: string | null }) {
  const [open, setOpen] = useState(false);
  if (!url) return (
    <div style={{ borderRadius: 10, background: "rgba(156,163,175,0.06)", border: "1px dashed rgba(156,163,175,0.25)", padding: "14px", textAlign: "center", fontSize: 12, color: "#9CA3AF" }}>
      Aucune photo de permis uploadée
    </div>
  );
  return (
    <div>
      <button
        onClick={() => setOpen(v => !v)}
        style={{ display: "flex", alignItems: "center", gap: 6, width: "100%", padding: "8px 12px", borderRadius: 10, border: "1px solid rgba(6,182,212,0.25)", background: "rgba(6,182,212,0.06)", color: "#06b6d4", fontSize: 12, fontWeight: 600, cursor: "pointer", marginBottom: open ? 8 : 0, transition: "all 0.2s" }}
      >
        {open ? <EyeOff size={13} /> : <Eye size={13} />}
        {open ? "Masquer le permis" : "Voir le permis de conduire"}
      </button>
      {open && (
        <div style={{ borderRadius: 10, overflow: "hidden", border: "1px solid rgba(6,182,212,0.3)" }}>
          <img src={url} alt="Permis de conduire" style={{ width: "100%", maxHeight: 220, objectFit: "contain", background: "#000", display: "block" }} />
        </div>
      )}
    </div>
  );
}

export default function VerificationsTable({ users, onSetStatut }: Props) {
  const { t } = useLanguage();
  const { isDark, card, text } = useAdminTheme();
  const conducteurs = users.filter(u => u.role === "conducteur");
  const valides    = conducteurs.filter(u => u.statut_verification === "valide");
  const enCours    = conducteurs.filter(u => u.statut_verification === "en_cours");
  const enAttente  = conducteurs.filter(u => !u.statut_verification || u.statut_verification === "en_attente");
  const refuses    = conducteurs.filter(u => u.statut_verification === "refuse");

  return (
    <div style={{ animation: "fadeInUp 0.35s ease" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20, flexWrap: "wrap", gap: 10 }}>
        <h2 style={{ color: text.primary, fontSize: 16, fontWeight: 700, margin: 0 }}>
          {t("admin.verif.title")}
        </h2>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <span style={{ background: "rgba(156,163,175,0.1)", color: "#9CA3AF", border: "1px solid rgba(156,163,175,0.25)", padding: "4px 12px", borderRadius: 20, fontSize: 11, fontWeight: 700 }}>
            {enAttente.length} en attente
          </span>
          <span style={{ background: "rgba(245,158,11,0.12)", color: "#f59e0b", border: "1px solid rgba(245,158,11,0.3)", padding: "4px 12px", borderRadius: 20, fontSize: 11, fontWeight: 700 }}>
            <Clock size={10} style={{ display: "inline", verticalAlign: "middle", marginRight: 4 }} />
            {enCours.length} en cours
          </span>
          <span style={{ background: "rgba(16,185,129,0.12)", color: "#10b981", border: "1px solid rgba(16,185,129,0.3)", padding: "4px 12px", borderRadius: 20, fontSize: 11, fontWeight: 700 }}>
            <CheckCircle2 size={10} style={{ display: "inline", verticalAlign: "middle", marginRight: 4 }} />
            {valides.length} validés
          </span>
          <span style={{ background: "rgba(239,68,68,0.1)", color: "#ef4444", border: "1px solid rgba(239,68,68,0.25)", padding: "4px 12px", borderRadius: 20, fontSize: 11, fontWeight: 700 }}>
            <XCircle size={10} style={{ display: "inline", verticalAlign: "middle", marginRight: 4 }} />
            {refuses.length} refusés
          </span>
        </div>
      </div>

      {conducteurs.length === 0 && (
        <div style={{ ...card, borderRadius: 14, padding: "40px", textAlign: "center", color: text.tertiary, fontSize: 14 }}>
          {t("admin.verif.none")}
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(340px,1fr))", gap: 16 }}>
        {conducteurs.map((u, i) => {
          const statut = (u.statut_verification ?? "en_attente") as Statut;
          const complet = !!(u.type_voiture && u.plaque && u.num_permis);
          const color   = COLORS[i % COLORS.length];

          return (
            <div key={u.id} style={{
              ...card,
              border: `1px solid ${
                statut === "valide"   ? "rgba(16,185,129,0.25)"  :
                statut === "refuse"   ? "rgba(239,68,68,0.2)"    :
                statut === "en_cours" ? "rgba(245,158,11,0.2)"   :
                isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.07)"
              }`,
              borderRadius: 16, padding: "20px", position: "relative", overflow: "hidden", transition: "all 0.2s",
            }}>
              <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background:
                statut === "valide"   ? "linear-gradient(90deg,#10b981,#06b6d4)" :
                statut === "refuse"   ? "linear-gradient(90deg,#ef4444,#f97316)" :
                statut === "en_cours" ? "linear-gradient(90deg,#f59e0b,#fcd34d)" :
                "linear-gradient(90deg,#6B7280,#9CA3AF)", opacity: 0.7 }} />

              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
                <div style={{ width: 50, height: 50, borderRadius: "50%", background: u.photo_url ? "transparent" : `${color}22`, border: `2px solid ${statut === "valide" ? "#10b981" : isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.1)"}`, overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, fontSize: 20, fontWeight: 800, color }}>
                  {u.photo_url
                    ? <img src={u.photo_url} alt={u.nom} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                    : u.nom.charAt(0).toUpperCase()}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ color: text.primary, fontWeight: 700, fontSize: 14, margin: "0 0 2px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{u.nom}</p>
                  <p style={{ color: text.tertiary, fontSize: 12, margin: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{u.email}</p>
                </div>
                <StatutBadge statut={statut} />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 14 }}>
                {[
                  { label: t("admin.verif.vehicle"),  value: u.type_voiture },
                  { label: t("admin.verif.plate"),     value: u.plaque },
                  { label: t("admin.verif.license"),   value: u.num_permis },
                  { label: t("admin.verif.phone"),     value: u.telephone },
                ].map(({ label, value }) => (
                  <div key={label} style={{ background: isDark ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.03)", borderRadius: 8, padding: "8px 10px" }}>
                    <p style={{ color: text.muted, fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, margin: "0 0 3px" }}>{label}</p>
                    <p style={{ color: value ? text.primary : text.muted, fontSize: 12, fontWeight: 600, margin: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{value || "—"}</p>
                  </div>
                ))}
              </div>

              <div style={{ marginBottom: 14 }}>
                <PermisPhoto url={u.photo_permis} />
              </div>

              {!complet && (
                <div style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)", borderRadius: 8, padding: "8px 12px", marginBottom: 12, fontSize: 12, color: "#fca5a5" }}>
                  {t("admin.verif.incomplete")}
                </div>
              )}

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 6 }}>
                <button
                  onClick={() => onSetStatut(u.id, "en_cours")}
                  disabled={statut === "en_cours"}
                  style={{ padding: "9px 4px", borderRadius: 9, border: `1px solid rgba(245,158,11,${statut === "en_cours" ? 0.4 : 0.2})`, background: statut === "en_cours" ? "rgba(245,158,11,0.2)" : "rgba(245,158,11,0.08)", color: "#f59e0b", fontWeight: 700, fontSize: 11, cursor: statut === "en_cours" ? "default" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 4, transition: "all 0.2s" }}
                >
                  <Clock size={12} /> En cours
                </button>
                <button
                  onClick={() => onSetStatut(u.id, "valide")}
                  disabled={!complet || statut === "valide"}
                  style={{ padding: "9px 4px", borderRadius: 9, border: "none", background: statut === "valide" ? "rgba(16,185,129,0.3)" : complet ? "linear-gradient(135deg,#10b981,#06b6d4)" : isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.04)", color: statut === "valide" ? "#10b981" : complet ? "white" : text.muted, fontWeight: 700, fontSize: 11, cursor: (!complet || statut === "valide") ? "not-allowed" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 4, transition: "all 0.2s" }}
                >
                  <CheckCircle2 size={12} /> Valider
                </button>
                <button
                  onClick={() => onSetStatut(u.id, "refuse")}
                  disabled={statut === "refuse"}
                  style={{ padding: "9px 4px", borderRadius: 9, border: `1px solid rgba(239,68,68,${statut === "refuse" ? 0.4 : 0.2})`, background: statut === "refuse" ? "rgba(239,68,68,0.2)" : "rgba(239,68,68,0.08)", color: "#ef4444", fontWeight: 700, fontSize: 11, cursor: statut === "refuse" ? "default" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 4, transition: "all 0.2s" }}
                >
                  <XCircle size={12} /> Refuser
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
