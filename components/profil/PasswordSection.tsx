"use client";

import { useState, useCallback } from "react";
import { Key, Check, X } from "lucide-react";
import { API_URL, authHeaders } from "@/lib/api";

const RULES = [
  { test: (p: string) => p.length >= 8,           fr: "8 caractères min",    en: "8+ characters"       },
  { test: (p: string) => /[A-Z]/.test(p),         fr: "1 majuscule",         en: "1 uppercase"         },
  { test: (p: string) => /[a-z]/.test(p),         fr: "1 minuscule",         en: "1 lowercase"         },
  { test: (p: string) => /[0-9]/.test(p),         fr: "1 chiffre",           en: "1 number"            },
  { test: (p: string) => /[^A-Za-z0-9]/.test(p), fr: "1 caractère spécial", en: "1 special character" },
];

export function PasswordSection({ userId, lang, onMessage }: {
  userId: number | null;
  lang: string;
  onMessage: (msg: string, ok: boolean) => void;
}) {
  const [open, setOpen]     = useState(false);
  const [ancien, setAncien] = useState("");
  const [nouveau, setNouveau] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [focus, setFocus]   = useState("");

  const score = RULES.filter(r => r.test(nouveau)).length;
  const valid = score === RULES.length;
  const color = score <= 1 ? "#ef4444" : score <= 2 ? "#f97316" : score <= 3 ? "#f59e0b" : score === 4 ? "#84cc16" : "#22c55e";

  const input = (f: string): React.CSSProperties => ({
    width: "100%", padding: "13px 16px", borderRadius: 12,
    border: focus === f ? "1px solid rgba(124,58,237,0.6)" : "1px solid var(--border-card)",
    background: "var(--bg-input)", color: "var(--text-primary)", fontSize: 15,
    boxSizing: "border-box", outline: "none",
    boxShadow: focus === f ? "0 0 16px rgba(124,58,237,0.15)" : "none", transition: "all 0.3s",
  });

  const label: React.CSSProperties = { color: "var(--text-tertiary)", fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, display: "block", marginBottom: 8 };

  const submit = useCallback(async () => {
    if (!ancien || !nouveau || !confirm) { onMessage(lang === "en" ? "Please fill all fields." : "Veuillez remplir tous les champs.", false); return; }
    if (nouveau !== confirm) { onMessage(lang === "en" ? "Passwords do not match." : "Les mots de passe ne correspondent pas.", false); return; }
    if (!valid) { onMessage(lang === "en" ? "Password does not meet requirements." : "Le mot de passe ne respecte pas les critères.", false); return; }
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/users/${userId}/password`, { method: "PUT", headers: authHeaders(), body: JSON.stringify({ ancien_mot_de_passe: ancien, nouveau_mot_de_passe: nouveau }) });
      const data = await res.json();
      if (res.ok) { onMessage(data.message, true); setAncien(""); setNouveau(""); setConfirm(""); setOpen(false); }
      else { onMessage(data.message, false); }
    } catch { onMessage("Erreur de connexion au serveur.", false); }
    setLoading(false);
  }, [ancien, nouveau, confirm, valid, userId, lang, onMessage]);

  return (
    <div style={{ marginTop: 24, borderTop: "1px solid rgba(255,255,255,0.07)", paddingTop: 20 }}>
      <button
        onClick={() => setOpen(v => !v)}
        style={{ width: "100%", padding: "12px 16px", borderRadius: 12, border: "1px solid var(--border-card)", background: "rgba(255,255,255,0.03)", color: "var(--text-secondary)", fontSize: 13, fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "space-between", transition: "all 0.3s" }}
      >
        <span style={{ display: "flex", alignItems: "center", gap: 6 }}><Key size={13} /> {lang === "en" ? "Change password" : "Changer le mot de passe"}</span>
        <span style={{ transform: open ? "rotate(180deg)" : "rotate(0deg)", transition: "transform 0.3s", fontSize: 11 }}>▼</span>
      </button>

      {open && (
        <div style={{ marginTop: 16, display: "flex", flexDirection: "column", gap: 14 }}>
          <div>
            <label style={label}>{lang === "en" ? "Current password" : "Mot de passe actuel"}</label>
            <input type="password" value={ancien} onChange={e => setAncien(e.target.value)} onFocus={() => setFocus("ancien")} onBlur={() => setFocus("")} placeholder="••••••••" style={input("ancien")} />
          </div>

          <div>
            <label style={label}>{lang === "en" ? "New password" : "Nouveau mot de passe"}</label>
            <input type="password" value={nouveau} onChange={e => setNouveau(e.target.value)} onFocus={() => setFocus("nouveau")} onBlur={() => setFocus("")} placeholder="••••••••"
              style={{ ...input("nouveau"), border: nouveau.length > 0 ? `1px solid ${valid ? "#22c55e" : "rgba(255,255,255,0.15)"}` : input("nouveau").border }} />
            {nouveau.length > 0 && (
              <div style={{ marginTop: 8 }}>
                <div style={{ display: "flex", gap: 4, marginBottom: 6 }}>
                  {RULES.map((_, i) => <div key={i} style={{ flex: 1, height: 4, borderRadius: 4, background: i < score ? color : "rgba(255,255,255,0.1)", transition: "background 0.3s" }} />)}
                </div>
                <div style={{ background: "rgba(0,0,0,0.2)", borderRadius: 10, padding: "8px 12px", display: "flex", flexDirection: "column", gap: 4 }}>
                  {RULES.map((r, i) => {
                    const ok = r.test(nouveau);
                    return (
                      <div key={i} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <span style={{ width: 14, height: 14, borderRadius: "50%", background: ok ? "rgba(34,197,94,0.2)" : "rgba(255,255,255,0.06)", border: `1px solid ${ok ? "#22c55e" : "rgba(255,255,255,0.15)"}`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                          {ok ? <Check size={8} color="#22c55e" /> : <X size={8} color="var(--text-muted)" />}
                        </span>
                        <span style={{ fontSize: 11, color: ok ? "#86efac" : "rgba(255,255,255,0.35)" }}>{lang === "en" ? r.en : r.fr}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <div>
            <label style={label}>{lang === "en" ? "Confirm new password" : "Confirmer le nouveau mot de passe"}</label>
            <input type="password" value={confirm} onChange={e => setConfirm(e.target.value)} onFocus={() => setFocus("confirm")} onBlur={() => setFocus("")} placeholder="••••••••"
              style={{ ...input("confirm"), border: confirm.length > 0 ? `1px solid ${confirm === nouveau && valid ? "#22c55e" : "rgba(239,68,68,0.4)"}` : input("confirm").border }} />
          </div>

          <button onClick={submit} disabled={loading || !valid}
            style={{ width: "100%", padding: "13px", borderRadius: 12, border: "none", background: !valid ? "rgba(255,255,255,0.06)" : loading ? "rgba(124,58,237,0.4)" : "linear-gradient(135deg,#7C3AED,#EC4899)", color: !valid ? "rgba(255,255,255,0.3)" : "var(--text-primary)", fontSize: 14, fontWeight: 700, cursor: loading || !valid ? "not-allowed" : "pointer", transition: "all 0.3s", boxShadow: valid ? "0 6px 20px rgba(124,58,237,0.3)" : "none" }}>
            {loading ? (lang === "en" ? "Updating..." : "Mise à jour...") : (lang === "en" ? "Update password" : "Mettre à jour le mot de passe")}
          </button>
        </div>
      )}
    </div>
  );
}
