"use client";

import { useState, useEffect } from "react";
import ParticleBackground from "@/components/ParticleBackground";
import { API_URL } from "@/lib/api";
import { useLanguage } from "@/contexts/LanguageContext";

const RULES = [
  { key: "length",   test: (p: string) => p.length >= 8,            labelFr: "8 caractères minimum",       labelEn: "At least 8 characters"   },
  { key: "upper",    test: (p: string) => /[A-Z]/.test(p),          labelFr: "1 lettre majuscule",          labelEn: "1 uppercase letter"       },
  { key: "lower",    test: (p: string) => /[a-z]/.test(p),          labelFr: "1 lettre minuscule",          labelEn: "1 lowercase letter"       },
  { key: "number",   test: (p: string) => /[0-9]/.test(p),          labelFr: "1 chiffre",                   labelEn: "1 number"                 },
  { key: "special",  test: (p: string) => /[^A-Za-z0-9]/.test(p),  labelFr: "1 caractère spécial (!@#…)",  labelEn: "1 special character (!@#…)" },
];

function strengthColor(score: number) {
  if (score <= 1) return "#ef4444";
  if (score <= 2) return "#f97316";
  if (score <= 3) return "#f59e0b";
  if (score === 4) return "#84cc16";
  return "#22c55e";
}

function strengthLabel(score: number, lang: string) {
  const labels = lang === "en"
    ? ["", "Very weak", "Weak", "Fair", "Strong", "Very strong"]
    : ["", "Très faible", "Faible", "Moyen", "Fort", "Très fort"];
  return labels[score] ?? "";
}

export default function Register() {
  const [nom, setNom] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [telephone, setTelephone] = useState("");
  const [role, setRole] = useState("passager");
  const [chargement, setChargement] = useState(false);
  const [visible, setVisible] = useState(false);
  const [passFocused, setPassFocused] = useState(false);
  const { t, lang } = useLanguage();

  useEffect(() => { setTimeout(() => setVisible(true), 80); }, []);

  const score = RULES.filter(r => r.test(password)).length;
  const color = strengthColor(score);
  const allValid = score === RULES.length;

  const register = async () => {
    if (!allValid) return;
    setChargement(true);
    try {
      const res = await fetch(`${API_URL}/register`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nom, email, mot_de_passe: password, telephone, role }),
      });
      const data = await res.json();
      if (!res.ok) { alert("Erreur : " + data.message); setChargement(false); return; }
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      document.cookie = `mt_role=${data.user.role}; path=/; max-age=${7 * 24 * 60 * 60}; SameSite=Lax`;
      if (data.user.role === "conducteur") window.location.href = "/dashboard-driver";
      if (data.user.role === "passager") window.location.href = "/dashboard-passenger";
    } catch { alert(t("common.error")); setChargement(false); }
  };

  const inputStyle: React.CSSProperties = {
    width: "100%", padding: "13px 16px", borderRadius: 12,
    border: "1px solid var(--border-card)", background: "rgba(255,255,255,0.05)",
    color: "var(--text-primary)", fontSize: 15, boxSizing: "border-box", outline: "none",
    marginBottom: 14, transition: "all 0.3s",
  };

  const labelStyle: React.CSSProperties = {
    color: "var(--text-tertiary)", fontSize: 12, fontWeight: 700,
    textTransform: "uppercase", letterSpacing: 1, display: "block", marginBottom: 6,
  };

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg-primary)", display: "flex", justifyContent: "center", alignItems: "center", padding: "20px", fontFamily: "'Inter', sans-serif", overflowX: "hidden" }}>
      <ParticleBackground />

      <div style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none", overflow: "hidden" }}>
        <div style={{ position: "absolute", width: 500, height: 500, top: -150, right: -100, borderRadius: "50%", background: "radial-gradient(circle,#7C3AED 0%,#4F46E5 50%,transparent 70%)", filter: "blur(80px)", opacity: 0.2 }} />
        <div style={{ position: "absolute", width: 400, height: 400, bottom: -100, left: -50, borderRadius: "50%", background: "radial-gradient(circle,#EC4899 0%,#8B5CF6 50%,transparent 70%)", filter: "blur(80px)", opacity: 0.15, animation: "auroraFloat 6s ease-in-out infinite" }} />
      </div>
      <div style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none", backgroundImage: "linear-gradient(rgba(124,58,237,0.04) 1px,transparent 1px),linear-gradient(90deg,rgba(124,58,237,0.04) 1px,transparent 1px)", backgroundSize: "60px 60px" }} />

      <div style={{ position: "relative", zIndex: 10, width: "100%", maxWidth: 440, opacity: visible ? 1 : 0, transform: visible ? "translateY(0)" : "translateY(30px)", transition: "all 0.8s cubic-bezier(0.23,1,0.32,1)" }}>
        <div style={{ background: "var(--bg-card)", backdropFilter: "blur(24px)", WebkitBackdropFilter: "blur(24px)", border: "1px solid rgba(124,58,237,0.2)", borderRadius: 24, padding: "44px 40px", boxShadow: "0 30px 80px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.06)", position: "relative" }}>
          <div style={{ position: "absolute", top: 0, left: 40, right: 40, height: 1, background: "linear-gradient(90deg,transparent,#7C3AED,#EC4899,transparent)" }} />

          <div style={{ textAlign: "center", marginBottom: 32 }}>
            <div style={{ width: 64, height: 64, background: "linear-gradient(135deg,#7C3AED,#EC4899)", borderRadius: 18, margin: "0 auto 18px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, fontWeight: 800, color: "var(--text-primary)", boxShadow: "0 8px 24px rgba(124,58,237,0.4)" }}>MT</div>
            <h1 style={{ color: "var(--text-primary)", fontSize: "1.7rem", fontWeight: 900, margin: "0 0 6px", letterSpacing: "-0.5px" }}>{t("register.title")}</h1>
            <p style={{ color: "rgba(167,139,250,0.7)", fontSize: "0.9rem", margin: 0 }}>{t("register.subtitle")}</p>
          </div>

          {/* Nom */}
          <div>
            <label style={labelStyle}>{t("register.name")}</label>
            <input type="text" placeholder={t("register.namePh")} onChange={e => setNom(e.target.value)} style={inputStyle} />
          </div>

          {/* Email */}
          <div>
            <label style={labelStyle}>{t("register.email")}</label>
            <input type="email" placeholder="exemple@email.com" onChange={e => setEmail(e.target.value)} style={inputStyle} />
          </div>

          {/* Mot de passe + indicateur */}
          <div style={{ marginBottom: 14 }}>
            <label style={labelStyle}>{t("register.password")}</label>
            <div style={{ position: "relative" }}>
              <input
                type={showPass ? "text" : "password"}
                placeholder={t("register.passPh")}
                value={password}
                onChange={e => setPassword(e.target.value)}
                onFocus={() => setPassFocused(true)}
                onBlur={() => setPassFocused(false)}
                style={{ ...inputStyle, marginBottom: 0, paddingRight: 46, border: password.length > 0 ? `1px solid ${allValid ? "#22c55e" : "rgba(255,255,255,0.1)"}` : "1px solid var(--border-card)", boxShadow: password.length > 0 && allValid ? "0 0 12px rgba(34,197,94,0.15)" : "none" }}
              />
              <button
                type="button"
                onClick={() => setShowPass(v => !v)}
                style={{ position: "absolute", right: 14, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "var(--text-muted)", fontSize: 16, padding: 0, lineHeight: 1 }}
              >
                {showPass ? "🙈" : "👁️"}
              </button>
            </div>

            {/* Barres de force */}
            {password.length > 0 && (
              <div style={{ marginTop: 10 }}>
                <div style={{ display: "flex", gap: 4, marginBottom: 8 }}>
                  {RULES.map((_, i) => (
                    <div key={i} style={{ flex: 1, height: 4, borderRadius: 4, background: i < score ? color : "rgba(255,255,255,0.1)", transition: "background 0.3s" }} />
                  ))}
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                  <span style={{ fontSize: 11, fontWeight: 700, color, transition: "color 0.3s" }}>
                    {strengthLabel(score, lang)}
                  </span>
                  {allValid && <span style={{ fontSize: 11, fontWeight: 700, color: "#22c55e" }}>✓ {lang === "en" ? "Password valid" : "Mot de passe valide"}</span>}
                </div>

                {/* Critères détaillés — visibles au focus ou si pas encore valide */}
                {(passFocused || !allValid) && (
                  <div style={{ background: "rgba(0,0,0,0.25)", borderRadius: 10, padding: "10px 14px", display: "flex", flexDirection: "column", gap: 5 }}>
                    {RULES.map(r => {
                      const ok = r.test(password);
                      return (
                        <div key={r.key} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <span style={{ width: 16, height: 16, borderRadius: "50%", background: ok ? "rgba(34,197,94,0.2)" : "rgba(255,255,255,0.06)", border: `1px solid ${ok ? "#22c55e" : "rgba(255,255,255,0.15)"}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 9, flexShrink: 0, transition: "all 0.25s" }}>
                            {ok ? <span style={{ color: "#22c55e" }}>✓</span> : <span style={{ color: "var(--text-muted)" }}>✕</span>}
                          </span>
                          <span style={{ fontSize: 12, color: ok ? "#86efac" : "rgba(255,255,255,0.4)", transition: "color 0.25s" }}>
                            {lang === "en" ? r.labelEn : r.labelFr}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Téléphone */}
          <div>
            <label style={labelStyle}>{t("register.phone")}</label>
            <input type="tel" placeholder={t("register.phonePh")} onChange={e => setTelephone(e.target.value)} style={inputStyle} />
          </div>

          {/* Rôle */}
          <div style={{ marginBottom: 24 }}>
            <label style={labelStyle}>{t("register.role")}</label>
            <select onChange={e => setRole(e.target.value)} style={{ ...inputStyle, marginBottom: 0 }}>
              <option value="passager">{t("register.passenger")}</option>
              <option value="conducteur">{t("register.driver")}</option>
            </select>
          </div>

          <button
            onClick={register}
            disabled={chargement || !allValid}
            style={{ width: "100%", padding: "14px", borderRadius: 12, border: "none", background: !allValid ? "rgba(255,255,255,0.06)" : chargement ? "rgba(124,58,237,0.4)" : "linear-gradient(135deg,#7C3AED,#EC4899)", color: !allValid ? "rgba(255,255,255,0.3)" : "var(--text-primary)", fontSize: 16, fontWeight: 700, cursor: chargement || !allValid ? "not-allowed" : "pointer", boxShadow: allValid && !chargement ? "0 8px 30px rgba(124,58,237,0.4)" : "none", transition: "all 0.3s" }}
          >
            {chargement ? t("register.loading") : t("register.submit")}
          </button>

          <p style={{ color: "var(--text-muted)", textAlign: "center", marginTop: 22, fontSize: 14 }}>
            {t("register.hasAccount")}{" "}
            <a href="/login" style={{ color: "#A78BFA", textDecoration: "none", fontWeight: 700 }}>{t("register.login")}</a>
          </p>
        </div>
      </div>

      <style>{`
        @keyframes auroraFloat { 0%,100% { transform:translateY(0) scale(1); } 50% { transform:translateY(-20px) scale(1.05); } }
        
        select option { background:#1a1a2e; color:white; }
      `}</style>
    </div>
  );
}
