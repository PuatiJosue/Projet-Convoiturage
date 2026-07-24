"use client";

import { useState } from "react";
import ParticleBackground from "@/components/ParticleBackground";
import { API_URL } from "@/lib/api";
import { useLanguage } from "@/contexts/LanguageContext";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [chargement, setChargement] = useState(false);
  const [envoye, setEnvoye] = useState(false);
  const { t } = useLanguage();

  const envoyer = async () => {
    if (!email) { setMessage(t("login.err.empty")); return; }
    setChargement(true);
    try {
      const res = await fetch(`${API_URL}/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      setMessage(data.message);
      setEnvoye(true);
    } catch {
      setMessage(t("common.error"));
    }
    setChargement(false);
  };

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg-primary)", display: "flex", justifyContent: "center", alignItems: "center", padding: 24, fontFamily: "'Inter', sans-serif" }}>
      <ParticleBackground />
      <div style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none", overflow: "hidden" }}>
        <div style={{ position: "absolute", width: 500, height: 500, top: -150, left: -100, borderRadius: "50%", background: "radial-gradient(circle,#7C3AED 0%,#4F46E5 50%,transparent 70%)", filter: "blur(80px)", opacity: 0.2 }} />
      </div>

      <div style={{ position: "relative", zIndex: 10, width: "100%", maxWidth: 420 }}>
        <div style={{ background: "var(--bg-card)", backdropFilter: "blur(24px)", border: "1px solid rgba(124,58,237,0.2)", borderRadius: 24, padding: "48px 40px", boxShadow: "0 30px 80px rgba(0,0,0,0.5)" }}>
          <div style={{ position: "absolute", top: 0, left: 40, right: 40, height: 1, background: "linear-gradient(90deg,transparent,#7C3AED,#EC4899,transparent)" }} />

          <div style={{ textAlign: "center", marginBottom: 32 }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>🔑</div>
            <h1 style={{ color: "var(--text-primary)", fontSize: "1.7rem", fontWeight: 900, margin: "0 0 8px" }}>{t("forgot.title")}</h1>
            <p style={{ color: "rgba(167,139,250,0.7)", fontSize: 14, margin: 0 }}>{t("forgot.subtitle")}</p>
          </div>

          {message && (
            <div style={{ background: envoye ? "rgba(34,197,94,0.1)" : "rgba(239,68,68,0.1)", border: `1px solid ${envoye ? "rgba(34,197,94,0.3)" : "rgba(239,68,68,0.3)"}`, color: "var(--text-primary)", padding: "12px 16px", borderRadius: 12, marginBottom: 20, fontSize: 14, textAlign: "center" }}>
              {message}
            </div>
          )}

          {!envoye && (
            <>
              <div style={{ marginBottom: 20 }}>
                <label style={{ color: "var(--text-secondary)", fontSize: 12, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, display: "block", marginBottom: 8 }}>{t("forgot.email")}</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && envoyer()}
                  placeholder={t("forgot.emailPh")}
                  style={{ width: "100%", padding: "14px 16px", borderRadius: 12, border: "1px solid var(--border-card)", background: "var(--bg-input)", color: "var(--text-primary)", fontSize: 15, boxSizing: "border-box", outline: "none" }}
                />
              </div>
              <button
                onClick={envoyer} disabled={chargement}
                style={{ width: "100%", padding: 14, borderRadius: 12, border: "none", background: chargement ? "rgba(124,58,237,0.4)" : "linear-gradient(135deg,#7C3AED,#EC4899)", color: "var(--text-primary)", fontSize: 16, fontWeight: 700, cursor: chargement ? "not-allowed" : "pointer", boxShadow: "0 8px 24px rgba(124,58,237,0.3)", transition: "all 0.3s" }}
              >
                {chargement ? t("forgot.loading") : t("forgot.submit")}
              </button>
            </>
          )}

          <p style={{ color: "var(--text-muted)", textAlign: "center", marginTop: 24, fontSize: 14 }}>
            <a href="/login" style={{ color: "#A78BFA", textDecoration: "none", fontWeight: 700 }}>{t("forgot.back")}</a>
          </p>
        </div>
      </div>

      <style>{``}</style>
    </div>
  );
}
