"use client";

import { CheckCircle, CreditCard } from "lucide-react";
import { useAdminTheme } from "@/hooks/useAdminTheme";
import type { Paiement } from "@/lib/admin/types";

interface Props { paiements: Paiement[]; }

export default function PaymentsTable({ paiements }: Props) {
  const { card, text, divider } = useAdminTheme();
  const total = paiements.reduce((s, p) => s + Number(p.montant), 0);

  return (
    <div style={{ animation: "fadeInUp 0.4s ease forwards" }}>
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ color: text.primary, fontSize: "1.3rem", fontWeight: 800, margin: "0 0 4px" }}>Paiements Stripe</h2>
        <p style={{ color: text.tertiary, fontSize: 13, margin: 0 }}>
          {paiements.length} transaction{paiements.length > 1 ? "s" : ""} · Total : <strong style={{ color: "#22c55e" }}>{total.toFixed(2)} $</strong>
        </p>
      </div>

      {paiements.length === 0 ? (
        <div style={{ ...card, borderRadius: 14, padding: "48px 0", textAlign: "center" }}>
          <CreditCard size={36} color={text.muted} style={{ marginBottom: 12 }} />
          <p style={{ color: text.muted, fontSize: 14, margin: 0 }}>Aucun paiement enregistré</p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {paiements.map(p => (
            <div key={p.id} className="data-row" style={{ ...card, borderRadius: 12, padding: "14px 20px", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{ width: 38, height: 38, borderRadius: 10, background: "rgba(34,197,94,0.12)", border: "1px solid rgba(34,197,94,0.25)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <CheckCircle size={18} color="#22c55e" />
                </div>
                <div>
                  <p style={{ color: text.primary, fontWeight: 700, fontSize: 14, margin: "0 0 2px" }}>
                    {p.lieu_depart} → {p.destination}
                  </p>
                  <p style={{ color: text.tertiary, fontSize: 12, margin: 0 }}>
                    {p.passager} · {p.passager_email}
                  </p>
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                <div style={{ textAlign: "right" }}>
                  <p style={{ color: "#22c55e", fontWeight: 800, fontSize: 16, margin: "0 0 2px" }}>{Number(p.montant).toFixed(2)} $</p>
                  <p style={{ color: text.muted, fontSize: 11, margin: 0 }}>
                    {new Date(p.created_at).toLocaleDateString("fr-CA", { day: "numeric", month: "short", year: "numeric" })}
                  </p>
                </div>
                <div style={{ background: "rgba(34,197,94,0.1)", color: "#22c55e", border: "1px solid rgba(34,197,94,0.25)", fontSize: 10, fontWeight: 700, padding: "3px 10px", borderRadius: 20, textTransform: "uppercase" as const }}>
                  Payé
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
