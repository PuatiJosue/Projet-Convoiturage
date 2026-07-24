"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import ParticleBackground from "@/components/ParticleBackground";
import { API_URL } from "@/lib/api";
import { useLanguage } from "@/contexts/LanguageContext";

const RULES = [
  { key: "length",  test: (p: string) => p.length >= 8,           labelFr: "8 caractères minimum",      labelEn: "At least 8 characters"    },
  { key: "upper",   test: (p: string) => /[A-Z]/.test(p),         labelFr: "1 lettre majuscule",         labelEn: "1 uppercase letter"        },
  { key: "lower",   test: (p: string) => /[a-z]/.test(p),         labelFr: "1 lettre minuscule",         labelEn: "1 lowercase letter"        },
  { key: "number",  test: (p: string) => /[0-9]/.test(p),         labelFr: "1 chiffre",                  labelEn: "1 number"                  },
  { key: "special", test: (p: string) => /[^A-Za-z0-9]/.test(p), labelFr: "1 caractère spécial (!@#…)", labelEn: "1 special character (!@#…)" },
];

function strengthColor(score: number) {
  if (score <= 1) return "#ef4444";
  if (score <= 2) return "#f97316";
  if (score <= 3) return "#f59e0b";
  if (score === 4) return "#84cc16";
  return "#22c55e";
}

function ResetForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const { t, lang } = useLanguage();

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [passFocused, setPassFocused] = useState(false);
  const [message, setMessage] = useState("");
  const [messageOk, setMessageOk] = useState(false);
  const [chargement, setChargement] = useState(false);

  useEffect(() => { if (!token) setMessage(t("reset.invalid")); }, [token, t]);

  const score    = RULES.filter(r => r.test(password)).length;
  const allValid = score === RULES.length;
  const color    = strengthColor(score);

  const reinitialiser = async () => {
    if (!password || !confirm) { setMessage(t("reset.err.empty")); setMessageOk(false); return; }
    if (password !== confirm)  { setMessage(t("reset.err.mismatch")); setMessageOk(false); return; }
    if (!allValid)             { setMessage(lang === "en" ? "Password does not meet security requirements." : "Le mot de passe ne respecte pas les critères de sécurité."); setMessageOk(false); return; }
    setChargement(true);
    try {
      const res = await fetch(`${API_URL}/reset-password`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, nouveau_mot_de_passe: password }),
      });
      const data = await res.json();
      if (res.ok) { setMessage(data.message); setMessageOk(true); setTimeout(() => router.push("/login"), 2000); }
      else { setMessage(data.message || t("reset.err.server")); setMessageOk(false); }
    } catch { setMessage(t("common.error")); setMessageOk(false); }
    setChargement(false);
  };

  const inputBase: React.CSSProperties = { width: "100%", padding: "14px 46px 14px 16px", borderRadius: 12, border: "1px solid var(--border-card)", background: "var(--bg-input)", color: "var(--text-primary)", fontSize: 15, boxSizing: "border-box", outline: "none", transition: "all 0.3s" };

  return (
    <div style={{ background: "var(--bg-card)", backdropFilter: "blur(24px)", border: "1px solid rgba(124,58,237,0.2)", borderRadius: 24, padding: "48px 40px", boxShadow: "0 30px 80px rgba(0,0,0,0.5)", position: "relative" }}>
      <div style={{ position: "absolute", top: 0, left: 40, right: 40, height: 1, background: "linear-gradient(90deg,transparent,#7C3AED,#EC4899,transparent)" }} />

      <div style={{ textAlign: "center", marginBottom: 32 }}>
        <div style={{ fontSize: 48, marginBottom: 12 }}>🔒</div>
        <h1 style={{ color: "var(--text-primary)", fontSize: "1.7rem", fontWeight: 900, margin: "0 0 8px" }}>{t("reset.title")}</h1>
        <p style={{ color: "rgba(167,139,250,0.7)", fontSize: 14, margin: 0 }}>{t("reset.subtitle")}</p>
      </div>

      {message && (
        <div style={{ background: messageOk ? "rgba(34,197,94,0.1)" : "rgba(239,68,68,0.1)", border: `1px solid ${messageOk ? "rgba(34,197,94,0.3)" : "rgba(239,68,68,0.3)"}`, color: "var(--text-primary)", padding: "12px 16px", borderRadius: 12, marginBottom: 20, fontSize: 14, textAlign: "center" }}>
          {message}
        </div>
      )}

      {(!messageOk || !message) && (
        <>
          {/* Nouveau mot de passe */}
          <div style={{ marginBottom: 6 }}>
            <label style={{ color: "var(--text-secondary)", fontSize: 12, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, display: "block", marginBottom: 8 }}>{t("reset.newPass")}</label>
            <div style={{ position: "relative" }}>
              <input
                type={showPass ? "text" : "password"} value={password}
                onChange={e => setPassword(e.target.value)}
                onFocus={() => setPassFocused(true)} onBlur={() => setPassFocused(false)}
                placeholder={t("reset.newPassPh")}
                style={{ ...inputBase, border: password.length > 0 ? `1px solid ${allValid ? "#22c55e" : "rgba(255,255,255,0.15)"}` : "1px solid var(--border-card)", boxShadow: allValid ? "0 0 12px rgba(34,197,94,0.15)" : "none" }}
              />
              <button type="button" onClick={() => setShowPass(v => !v)} style={{ position: "absolute", right: 14, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "var(--text-muted)", fontSize: 16, padding: 0 }}>
                {showPass ? "🙈" : "👁️"}
              </button>
            </div>

            {/* Indicateur de force */}
            {password.length > 0 && (
              <div style={{ marginTop: 10 }}>
                <div style={{ display: "flex", gap: 4, marginBottom: 6 }}>
                  {RULES.map((_, i) => (
                    <div key={i} style={{ flex: 1, height: 4, borderRadius: 4, background: i < score ? color : "rgba(255,255,255,0.1)", transition: "background 0.3s" }} />
                  ))}
                </div>
                {(passFocused || !allValid) && (
                  <div style={{ background: "rgba(0,0,0,0.25)", borderRadius: 10, padding: "10px 14px", display: "flex", flexDirection: "column", gap: 5 }}>
                    {RULES.map(r => {
                      const ok = r.test(password);
                      return (
                        <div key={r.key} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <span style={{ width: 16, height: 16, borderRadius: "50%", background: ok ? "rgba(34,197,94,0.2)" : "rgba(255,255,255,0.06)", border: `1px solid ${ok ? "#22c55e" : "rgba(255,255,255,0.15)"}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 9, flexShrink: 0 }}>
                            {ok ? <span style={{ color: "#22c55e" }}>✓</span> : <span style={{ color: "var(--text-muted)" }}>✕</span>}
                          </span>
                          <span style={{ fontSize: 12, color: ok ? "#86efac" : "rgba(255,255,255,0.4)" }}>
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

          {/* Confirmer */}
          <div style={{ marginBottom: 24, marginTop: 16 }}>
            <label style={{ color: "var(--text-secondary)", fontSize: 12, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, display: "block", marginBottom: 8 }}>{t("reset.confirm")}</label>
            <div style={{ position: "relative" }}>
              <input
                type={showConfirm ? "text" : "password"} value={confirm}
                onChange={e => setConfirm(e.target.value)} placeholder={t("reset.confirmPh")}
                style={{ ...inputBase, border: confirm.length > 0 ? `1px solid ${confirm === password && allValid ? "#22c55e" : "rgba(239,68,68,0.4)"}` : "1px solid var(--border-card)" }}
              />
              <button type="button" onClick={() => setShowConfirm(v => !v)} style={{ position: "absolute", right: 14, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "var(--text-muted)", fontSize: 16, padding: 0 }}>
                {showConfirm ? "🙈" : "👁️"}
              </button>
            </div>
          </div>

          <button onClick={reinitialiser} disabled={chargement || !allValid}
            style={{ width: "100%", padding: 14, borderRadius: 12, border: "none", background: !allValid ? "rgba(255,255,255,0.06)" : chargement ? "rgba(124,58,237,0.4)" : "linear-gradient(135deg,#7C3AED,#EC4899)", color: !allValid ? "rgba(255,255,255,0.3)" : "var(--text-primary)", fontSize: 16, fontWeight: 700, cursor: chargement || !allValid ? "not-allowed" : "pointer", boxShadow: allValid ? "0 8px 24px rgba(124,58,237,0.3)" : "none", transition: "all 0.3s" }}>
            {chargement ? t("reset.loading") : t("reset.submit")}
          </button>
        </>
      )}

      <p style={{ color: "var(--text-muted)", textAlign: "center", marginTop: 24, fontSize: 14 }}>
        <a href="/login" style={{ color: "#A78BFA", textDecoration: "none", fontWeight: 700 }}>{t("reset.back")}</a>
      </p>
    </div>
  );
}

export default function ResetPassword() {
  return (
    <div style={{ minHeight: "100vh", background: "var(--bg-primary)", display: "flex", justifyContent: "center", alignItems: "center", padding: 24, fontFamily: "'Inter', sans-serif" }}>
      <ParticleBackground />
      <div style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none", overflow: "hidden" }}>
        <div style={{ position: "absolute", width: 500, height: 500, top: -150, right: -100, borderRadius: "50%", background: "radial-gradient(circle,#7C3AED 0%,#4F46E5 50%,transparent 70%)", filter: "blur(80px)", opacity: 0.2 }} />
      </div>
      <div style={{ position: "relative", zIndex: 10, width: "100%", maxWidth: 440 }}>
        <Suspense fallback={<div style={{ color: "var(--text-primary)", textAlign: "center" }}>Loading...</div>}>
          <ResetForm />
        </Suspense>
      </div>
      <style>{``}</style>
    </div>
  );
}
