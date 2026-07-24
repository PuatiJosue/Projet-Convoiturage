"use client";

import { useState } from "react";
import { X, AlertTriangle, CreditCard, User, MessageSquare, Bug, Send, CheckCircle } from "lucide-react";
import { useTheme } from "@/contexts/ThemeContext";
import { API_URL, authHeaders } from "@/lib/api";

const TYPES = [
  { id: "bug",      label: "Bug / Erreur technique", icon: Bug,           color: "#ef4444" },
  { id: "paiement", label: "Problème de paiement",   icon: CreditCard,    color: "#f59e0b" },
  { id: "compte",   label: "Problème de compte",     icon: User,          color: "#3b82f6" },
  { id: "message",  label: "Problème de messagerie", icon: MessageSquare, color: "#a855f7" },
  { id: "autre",    label: "Autre",                  icon: AlertTriangle, color: "#6b7280" },
];

interface Props {
  onClose: () => void;
}

export default function ReportModal({ onClose }: Props) {
  const { isDark } = useTheme();
  const [type, setType]       = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone]       = useState(false);
  const [error, setError]     = useState("");

  const bg      = isDark ? "#0f1229" : "#ffffff";
  const border  = isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.1)";
  const textPri = isDark ? "#f1f5f9" : "#111827";
  const textSec = isDark ? "rgba(255,255,255,0.5)" : "#6b7280";
  const cardBg  = isDark ? "rgba(255,255,255,0.04)" : "#f9fafb";

  const submit = async () => {
    if (!type) { setError("Veuillez choisir un type de problème."); return; }
    if (message.trim().length < 10) { setError("Décrivez le problème en au moins 10 caractères."); return; }
    setLoading(true); setError("");
    try {
      const res = await fetch(`${API_URL}/tickets`, {
        method: "POST",
        headers: { ...authHeaders(), "Content-Type": "application/json" },
        body: JSON.stringify({ type, message }),
      });
      if (!res.ok) throw new Error();
      setDone(true);
    } catch {
      setError("Une erreur s'est produite. Réessayez.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 999, display: "flex", alignItems: "center", justifyContent: "center", padding: 16, background: "rgba(0,0,0,0.6)", backdropFilter: "blur(4px)" }}>
      <div style={{ background: bg, border: `1px solid ${border}`, borderRadius: 20, width: "100%", maxWidth: 500, padding: 28, position: "relative", boxShadow: "0 24px 64px rgba(0,0,0,0.4)" }}>

        <button onClick={onClose} style={{ position: "absolute", top: 16, right: 16, background: "none", border: "none", cursor: "pointer", color: textSec, padding: 4 }}>
          <X size={20} />
        </button>

        {done ? (
          <div style={{ textAlign: "center", padding: "24px 0" }}>
            <CheckCircle size={48} color="#22c55e" style={{ marginBottom: 16 }} />
            <h3 style={{ color: textPri, fontSize: "1.1rem", fontWeight: 800, margin: "0 0 8px" }}>Ticket envoyé !</h3>
            <p style={{ color: textSec, fontSize: 14, margin: "0 0 24px" }}>Notre équipe va examiner votre signalement.</p>
            <button onClick={onClose} style={{ background: "linear-gradient(135deg,#7c3aed,#3b82f6)", color: "white", border: "none", borderRadius: 10, padding: "10px 28px", fontWeight: 700, fontSize: 14, cursor: "pointer" }}>
              Fermer
            </button>
          </div>
        ) : (
          <>
            <div style={{ marginBottom: 24 }}>
              <h2 style={{ color: textPri, fontSize: "1.1rem", fontWeight: 800, margin: "0 0 4px" }}>Signaler un problème</h2>
              <p style={{ color: textSec, fontSize: 13, margin: 0 }}>Notre équipe vous répondra sous 24h.</p>
            </div>

            <div style={{ marginBottom: 20 }}>
              <p style={{ color: textSec, fontSize: 12, fontWeight: 600, textTransform: "uppercase", letterSpacing: 1, margin: "0 0 10px" }}>Type de problème</p>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {TYPES.map(t => {
                  const Icon = t.icon;
                  const sel  = type === t.id;
                  return (
                    <button key={t.id} onClick={() => setType(t.id)} style={{
                      display: "flex", alignItems: "center", gap: 12,
                      padding: "11px 14px", borderRadius: 10, cursor: "pointer",
                      background: sel ? `${t.color}18` : cardBg,
                      border: `1px solid ${sel ? t.color + "55" : border}`,
                      textAlign: "left", transition: "all 0.15s",
                    }}>
                      <Icon size={16} color={sel ? t.color : textSec} />
                      <span style={{ color: sel ? t.color : textPri, fontWeight: sel ? 700 : 500, fontSize: 14 }}>{t.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div style={{ marginBottom: 20 }}>
              <p style={{ color: textSec, fontSize: 12, fontWeight: 600, textTransform: "uppercase", letterSpacing: 1, margin: "0 0 8px" }}>Description</p>
              <textarea
                value={message}
                onChange={e => setMessage(e.target.value)}
                placeholder="Décrivez le problème en détail..."
                rows={4}
                style={{
                  width: "100%", padding: "12px 14px", borderRadius: 10,
                  background: cardBg, border: `1px solid ${border}`,
                  color: textPri, fontSize: 14, resize: "vertical",
                  outline: "none", fontFamily: "inherit", boxSizing: "border-box",
                }}
              />
            </div>

            {error && <p style={{ color: "#ef4444", fontSize: 13, margin: "0 0 16px" }}>{error}</p>}

            <div style={{ display: "flex", gap: 10 }}>
              <button onClick={onClose} style={{ flex: 1, padding: "11px 0", borderRadius: 10, background: cardBg, border: `1px solid ${border}`, color: textSec, fontWeight: 600, fontSize: 14, cursor: "pointer" }}>
                Annuler
              </button>
              <button onClick={submit} disabled={loading} style={{ flex: 2, padding: "11px 0", borderRadius: 10, background: "linear-gradient(135deg,#7c3aed,#3b82f6)", color: "white", border: "none", fontWeight: 700, fontSize: 14, cursor: loading ? "not-allowed" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, opacity: loading ? 0.7 : 1 }}>
                <Send size={15} /> {loading ? "Envoi…" : "Envoyer"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
