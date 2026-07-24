"use client";

import { useState, useEffect } from "react";
import ParticleBackground from "@/components/ParticleBackground";
import { API_URL } from "@/lib/api";
import { useLanguage } from "@/contexts/LanguageContext";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [chargement, setChargement] = useState(false);
  const [erreur, setErreur] = useState("");
  const [visible, setVisible] = useState(false);
  const [focusEmail, setFocusEmail] = useState(false);
  const [focusPass, setFocusPass] = useState(false);
  const { t } = useLanguage();

  useEffect(() => { setTimeout(() => setVisible(true), 80); }, []);

  const login = async () => {
    if (!email || !password) { setErreur(t("login.err.empty")); return; }
    setChargement(true); setErreur("");
    try {
      const res = await fetch(`${API_URL}/login`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, mot_de_passe: password }),
      });
      const data = await res.json();
      if (!res.ok) { setErreur(data.message || t("login.err.invalid")); setChargement(false); return; }
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      document.cookie = `mt_role=${data.user.role}; path=/; max-age=${7 * 24 * 60 * 60}; SameSite=Lax`;
      if (data.user.role === "conducteur") window.location.href = "/dashboard-driver";
      if (data.user.role === "passager") window.location.href = "/dashboard-passenger";
      if (data.user.role === "admin") window.location.href = "/dashboard-admin";
    } catch { setErreur(t("login.err.server")); setChargement(false); }
  };

  const gererTouche = (e: React.KeyboardEvent<HTMLInputElement>) => { if (e.key === "Enter") login(); };

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg-primary)", display: "flex", justifyContent: "center", alignItems: "center", padding: "20px", fontFamily: "'Inter', sans-serif", overflowX: "hidden" }}>
      <ParticleBackground />

      <div style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none", overflow: "hidden" }}>
        <div style={{ position: "absolute", width: 500, height: 500, top: -150, left: -100, borderRadius: "50%", background: "radial-gradient(circle,#7C3AED 0%,#4F46E5 50%,transparent 70%)", filter: "blur(80px)", opacity: 0.2 }} />
        <div style={{ position: "absolute", width: 400, height: 400, bottom: -100, right: -50, borderRadius: "50%", background: "radial-gradient(circle,#EC4899 0%,#8B5CF6 50%,transparent 70%)", filter: "blur(80px)", opacity: 0.15, animation: "auroraFloat 6s ease-in-out infinite" }} />
      </div>

      <div style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none", backgroundImage: "linear-gradient(rgba(124,58,237,0.04) 1px,transparent 1px),linear-gradient(90deg,rgba(124,58,237,0.04) 1px,transparent 1px)", backgroundSize: "60px 60px" }} />

      <div style={{ position: "relative", zIndex: 10, width: "100%", maxWidth: 420, opacity: visible ? 1 : 0, transform: visible ? "translateY(0)" : "translateY(30px)", transition: "all 0.8s cubic-bezier(0.23,1,0.32,1)" }}>

        <div style={{ background: "var(--bg-card)", backdropFilter: "blur(24px)", WebkitBackdropFilter: "blur(24px)", border: "1px solid rgba(124,58,237,0.2)", borderRadius: 24, padding: "48px 40px", boxShadow: "0 30px 80px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.06)", position: "relative" }}>

          <div style={{ position: "absolute", top: 0, left: 40, right: 40, height: 1, background: "linear-gradient(90deg,transparent,#7C3AED,#EC4899,transparent)" }} />

          <div style={{ textAlign: "center", marginBottom: 36 }}>
            <div style={{ width: 64, height: 64, background: "linear-gradient(135deg,#7C3AED,#EC4899)", borderRadius: 18, margin: "0 auto 18px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, fontWeight: 800, color: "var(--text-primary)", boxShadow: "0 8px 24px rgba(124,58,237,0.4)" }}>MT</div>
            <h1 style={{ color: "var(--text-primary)", fontSize: "1.8rem", fontWeight: 900, margin: "0 0 8px", letterSpacing: "-0.5px" }}>Move Together</h1>
            <p style={{ color: "rgba(167,139,250,0.7)", fontSize: "0.9rem", margin: 0 }}>{t("login.subtitle")}</p>
          </div>

          {erreur && (
            <div style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", borderRadius: 12, padding: "12px 16px", marginBottom: 20, color: "#FCA5A5", fontSize: 14, textAlign: "center" }}>
              {erreur}
            </div>
          )}

          <div style={{ marginBottom: 16 }}>
            <label style={{ color: "var(--text-secondary)", fontSize: 12, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, display: "block", marginBottom: 8 }}>{t("login.email")}</label>
            <input
              type="email" placeholder="exemple@email.com"
              onChange={(e) => setEmail(e.target.value)} onKeyDown={gererTouche}
              onFocus={() => setFocusEmail(true)} onBlur={() => setFocusEmail(false)}
              style={{ width: "100%", padding: "14px 16px", borderRadius: 12, border: focusEmail ? "1px solid rgba(124,58,237,0.6)" : "1px solid var(--border-card)", background: "var(--bg-input)", color: "var(--text-primary)", fontSize: 15, boxSizing: "border-box", outline: "none", boxShadow: focusEmail ? "0 0 20px rgba(124,58,237,0.15)" : "none", transition: "all 0.3s" }}
            />
          </div>

          <div style={{ marginBottom: 28 }}>
            <label style={{ color: "var(--text-secondary)", fontSize: 12, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, display: "block", marginBottom: 8 }}>{t("login.password")}</label>
            <input
              type="password" placeholder="••••••••"
              onChange={(e) => setPassword(e.target.value)} onKeyDown={gererTouche}
              onFocus={() => setFocusPass(true)} onBlur={() => setFocusPass(false)}
              style={{ width: "100%", padding: "14px 16px", borderRadius: 12, border: focusPass ? "1px solid rgba(124,58,237,0.6)" : "1px solid var(--border-card)", background: "var(--bg-input)", color: "var(--text-primary)", fontSize: 15, boxSizing: "border-box", outline: "none", boxShadow: focusPass ? "0 0 20px rgba(124,58,237,0.15)" : "none", transition: "all 0.3s" }}
            />
          </div>

          <button
            onClick={login} disabled={chargement}
            style={{ width: "100%", padding: "14px", borderRadius: 12, border: "none", background: chargement ? "rgba(124,58,237,0.4)" : "linear-gradient(135deg,#7C3AED,#EC4899)", color: "var(--text-primary)", fontSize: 16, fontWeight: 700, cursor: chargement ? "not-allowed" : "pointer", boxShadow: chargement ? "none" : "0 8px 30px rgba(124,58,237,0.4)", transition: "all 0.3s" }}
          >
            {chargement ? t("login.loading") : t("login.submit")}
          </button>

          <p style={{ color: "var(--text-muted)", textAlign: "center", marginTop: 16, fontSize: 14 }}>
            <a href="/forgot-password" style={{ color: "rgba(167,139,250,0.6)", textDecoration: "none" }}>{t("login.forgot")}</a>
          </p>
          <p style={{ color: "var(--text-muted)", textAlign: "center", marginTop: 8, fontSize: 14 }}>
            {t("login.noAccount")}{" "}
            <a href="/register" style={{ color: "#A78BFA", textDecoration: "none", fontWeight: 700 }}>{t("login.register")}</a>
          </p>
        </div>
      </div>

      <style>{`
        @keyframes auroraFloat { 0%,100% { transform:translateY(0) scale(1); } 50% { transform:translateY(-20px) scale(1.05); } }
        
      `}</style>
    </div>
  );
}
