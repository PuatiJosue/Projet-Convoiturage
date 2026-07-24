"use client";

import { useState } from "react";
import { LifeBuoy, Bug, CreditCard, User, MessageSquare, AlertTriangle, ChevronDown } from "lucide-react";
import { useAdminTheme } from "@/hooks/useAdminTheme";
import type { Ticket } from "@/lib/admin/types";
import { API_URL, authHeaders } from "@/lib/api";

interface Props {
  tickets: Ticket[];
  onRefresh: () => void;
}

const TYPE_CONFIG: Record<string, { icon: React.ComponentType<{size?:number;color?:string}>, color: string, label: string }> = {
  bug:      { icon: Bug,           color: "#ef4444", label: "Bug"       },
  paiement: { icon: CreditCard,    color: "#f59e0b", label: "Paiement"  },
  compte:   { icon: User,          color: "#3b82f6", label: "Compte"    },
  message:  { icon: MessageSquare, color: "#a855f7", label: "Message"   },
  autre:    { icon: AlertTriangle, color: "#6b7280", label: "Autre"     },
};

const STATUT_CONFIG: Record<string, { color: string; bg: string; border: string; label: string }> = {
  pending:  { color: "#f59e0b", bg: "rgba(245,158,11,0.12)", border: "rgba(245,158,11,0.3)", label: "En attente" },
  en_cours: { color: "#3b82f6", bg: "rgba(59,130,246,0.12)", border: "rgba(59,130,246,0.3)", label: "En cours"   },
  resolu:   { color: "#22c55e", bg: "rgba(34,197,94,0.12)",  border: "rgba(34,197,94,0.3)",  label: "Résolu"     },
  ferme:    { color: "#6b7280", bg: "rgba(107,114,128,0.12)",border: "rgba(107,114,128,0.3)",label: "Fermé"      },
};

const NEXT_STATUTS: Record<string, string[]> = {
  pending:  ["en_cours", "resolu", "ferme"],
  en_cours: ["resolu", "ferme", "pending"],
  resolu:   ["ferme", "pending"],
  ferme:    ["pending"],
};

const FILTER_OPTIONS = [
  { value: "all",      label: "Tous" },
  { value: "pending",  label: "En attente" },
  { value: "en_cours", label: "En cours" },
  { value: "resolu",   label: "Résolus" },
  { value: "ferme",    label: "Fermés" },
];

export default function SupportTable({ tickets, onRefresh }: Props) {
  const { card, text, divider } = useAdminTheme();
  const [filter, setFilter]     = useState("all");
  const [expanded, setExpanded] = useState<number | null>(null);
  const [loading, setLoading]   = useState<number | null>(null);

  const filtered = filter === "all" ? tickets : tickets.filter(t => t.statut === filter);

  const pending  = tickets.filter(t => t.statut === "pending").length;
  const en_cours = tickets.filter(t => t.statut === "en_cours").length;

  const changeStatut = async (id: number, statut: string) => {
    setLoading(id);
    try {
      await fetch(`${API_URL}/tickets/${id}/statut`, {
        method: "PUT",
        headers: { ...authHeaders(), "Content-Type": "application/json" },
        body: JSON.stringify({ statut }),
      });
      onRefresh();
    } finally {
      setLoading(null);
    }
  };

  return (
    <div style={{ animation: "fadeInUp 0.4s ease forwards" }}>
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ color: text.primary, fontSize: "1.3rem", fontWeight: 800, margin: "0 0 4px" }}>Support & Tickets</h2>
        <p style={{ color: text.tertiary, fontSize: 13, margin: 0 }}>
          {pending > 0 && <span style={{ color: "#f59e0b", fontWeight: 700 }}>{pending} en attente · </span>}
          {en_cours > 0 && <span style={{ color: "#3b82f6", fontWeight: 700 }}>{en_cours} en cours · </span>}
          {tickets.length} ticket{tickets.length > 1 ? "s" : ""} au total
        </p>
      </div>

      {/* Filters */}
      <div style={{ display: "flex", gap: 8, marginBottom: 20, flexWrap: "wrap" }}>
        {FILTER_OPTIONS.map(opt => (
          <button key={opt.value} onClick={() => setFilter(opt.value)} style={{
            padding: "6px 16px", borderRadius: 20, fontSize: 13, fontWeight: 600, cursor: "pointer",
            background: filter === opt.value ? "rgba(124,58,237,0.15)" : card.background,
            border: `1px solid ${filter === opt.value ? "rgba(124,58,237,0.4)" : (card.border || "rgba(255,255,255,0.08)")}`,
            color: filter === opt.value ? "#a78bfa" : text.secondary,
            transition: "all 0.15s",
          }}>
            {opt.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div style={{ ...card, borderRadius: 14, padding: "60px 0", textAlign: "center" }}>
          <LifeBuoy size={36} color={text.muted} style={{ marginBottom: 12 }} />
          <p style={{ color: text.muted, fontSize: 14, margin: 0 }}>Aucun ticket trouvé</p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {filtered.map(ticket => {
            const typeCfg   = TYPE_CONFIG[ticket.type]   ?? TYPE_CONFIG.autre;
            const statutCfg = STATUT_CONFIG[ticket.statut] ?? STATUT_CONFIG.pending;
            const TypeIcon  = typeCfg.icon;
            const isOpen    = expanded === ticket.id;

            return (
              <div key={ticket.id} className="data-row" style={{ ...card, borderRadius: 14, overflow: "hidden", transition: "all 0.2s" }}>
                {/* Header row */}
                <div
                  onClick={() => setExpanded(isOpen ? null : ticket.id)}
                  style={{ padding: "14px 20px", display: "flex", alignItems: "center", gap: 14, cursor: "pointer" }}
                >
                  <div style={{ width: 38, height: 38, borderRadius: 10, background: `${typeCfg.color}18`, border: `1px solid ${typeCfg.color}40`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    <TypeIcon size={17} color={typeCfg.color} />
                  </div>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ color: text.primary, fontWeight: 700, fontSize: 14, margin: "0 0 2px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {ticket.message.length > 80 ? ticket.message.slice(0, 80) + "…" : ticket.message}
                    </p>
                    <p style={{ color: text.tertiary, fontSize: 12, margin: 0 }}>
                      {ticket.user_nom} · {ticket.user_email} · <span style={{ color: typeCfg.color, fontWeight: 600 }}>{typeCfg.label}</span>
                    </p>
                  </div>

                  <div style={{ display: "flex", alignItems: "center", gap: 10, flexShrink: 0 }}>
                    <span style={{ background: statutCfg.bg, color: statutCfg.color, border: `1px solid ${statutCfg.border}`, fontSize: 11, fontWeight: 700, padding: "3px 10px", borderRadius: 20, textTransform: "uppercase" as const }}>
                      {statutCfg.label}
                    </span>
                    <span style={{ color: text.muted, fontSize: 11 }}>
                      {new Date(ticket.created_at).toLocaleDateString("fr-CA", { day: "numeric", month: "short" })}
                    </span>
                    <ChevronDown size={15} color={text.muted} style={{ transform: isOpen ? "rotate(180deg)" : "rotate(0deg)", transition: "transform 0.2s" }} />
                  </div>
                </div>

                {/* Expanded detail */}
                {isOpen && (
                  <div style={{ borderTop: `1px solid ${divider}`, padding: "16px 20px" }}>
                    <p style={{ color: text.secondary, fontSize: 14, margin: "0 0 16px", lineHeight: 1.6 }}>{ticket.message}</p>

                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
                      <span style={{ color: text.muted, fontSize: 12, fontWeight: 600 }}>Changer le statut :</span>
                      {(NEXT_STATUTS[ticket.statut] ?? []).map(s => {
                        const cfg = STATUT_CONFIG[s];
                        return (
                          <button key={s} onClick={() => changeStatut(ticket.id, s)} disabled={loading === ticket.id} style={{
                            padding: "5px 14px", borderRadius: 20, fontSize: 12, fontWeight: 700, cursor: "pointer",
                            background: cfg.bg, color: cfg.color, border: `1px solid ${cfg.border}`,
                            opacity: loading === ticket.id ? 0.6 : 1, transition: "all 0.15s",
                          }}>
                            {cfg.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
