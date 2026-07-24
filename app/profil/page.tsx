"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut, Pencil, Clock, Check, X } from "lucide-react";
import ParticleBackground from "@/components/ParticleBackground";
import { PasswordSection } from "@/components/profil/PasswordSection";
import { DriverSection } from "@/components/profil/DriverSection";
import { API_URL, authHeaders } from "@/lib/api";
import { compressImage } from "@/lib/compressImage";
import { useLanguage } from "@/contexts/LanguageContext";
import { useTheme } from "@/contexts/ThemeContext";

interface User {
  id: number; nom: string; email: string; telephone: string; role: string;
  photo_url?: string; type_voiture?: string; plaque?: string; num_permis?: string; identite_verifiee?: number;
  photo_permis?: string; statut_verification?: string;
}

export default function Profil() {
  const [nom, setNom]               = useState("");
  const [email, setEmail]           = useState("");
  const [telephone, setTelephone]   = useState("");
  const [role, setRole]             = useState("");
  const [photoUrl, setPhotoUrl]     = useState("");
  const [typeVoiture, setTypeVoiture] = useState("");
  const [plaque, setPlaque]         = useState("");
  const [numPermis, setNumPermis]   = useState("");
  const [photoPermis, setPhotoPermis] = useState("");
  const [statutVerification, setStatutVerification] = useState("en_attente");
  const [message, setMessage]       = useState("");
  const [messageOk, setMessageOk]   = useState(true);
  const [chargement, setChargement] = useState(false);
  const [userId, setUserId]         = useState<number | null>(null);
  const [visible, setVisible]       = useState(false);
  const [focusField, setFocusField] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const { t, lang } = useLanguage();
  const { isDark } = useTheme();

  useEffect(() => {
    setTimeout(() => setVisible(true), 100);
    const userLocal: User = JSON.parse(localStorage.getItem("user") || "null");
    if (!userLocal) { router.push("/login"); return; }
    setUserId(userLocal.id);
    fetch(`${API_URL}/users/${userLocal.id}`, { headers: authHeaders() })
      .then(r => r.json())
      .then((data: User) => {
        setNom(data.nom || "");
        setEmail(data.email || "");
        setTelephone(data.telephone || "");
        setRole(data.role || "");
        setPhotoUrl(data.photo_url || "");
        setTypeVoiture(data.type_voiture || "");
        setPlaque(data.plaque || "");
        setNumPermis(data.num_permis || "");
        setPhotoPermis(data.photo_permis || "");
        setStatutVerification(data.statut_verification || "en_attente");
      })
      .catch(() => {
        setNom(userLocal.nom || "");
        setEmail(userLocal.email || "");
        setTelephone(userLocal.telephone || "");
        setRole(userLocal.role || "");
      });
  }, [router]);

  const showMessage = (msg: string, ok: boolean) => {
    setMessage(msg); setMessageOk(ok);
    setTimeout(() => setMessage(""), 3000);
  };

  const handlePhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try { setPhotoUrl(await compressImage(file, 400, 0.8)); }
    catch { showMessage(lang === "en" ? "Could not load photo." : "Impossible de charger la photo.", false); }
  };

  const mettreAJour = async () => {
    if (!nom || !email) { showMessage(t("profile.err.empty"), false); return; }
    setChargement(true);
    try {
      const body: Record<string, string | null> = { nom, email, telephone, photo_url: photoUrl || null };
      if (role === "conducteur") {
        body.type_voiture = typeVoiture || null;
        body.plaque = plaque || null;
        body.num_permis = numPermis || null;
        body.photo_permis = photoPermis || null;
      }
      const res = await fetch(`${API_URL}/users/${userId}`, { method: "PUT", headers: authHeaders(), body: JSON.stringify(body) });
      const data = await res.json();
      if (res.ok) {
        const userActuel: User = JSON.parse(localStorage.getItem("user") || "null");
        localStorage.setItem("user", JSON.stringify({ ...userActuel, nom, email, telephone, photo_url: photoUrl, type_voiture: typeVoiture, plaque, num_permis: numPermis }));
        showMessage(t("profile.ok"), true);
      } else { showMessage("Erreur : " + data.message, false); }
    } catch { showMessage(t("common.error"), false); }
    setChargement(false);
  };

  const deconnecter = () => { localStorage.removeItem("user"); localStorage.removeItem("token"); document.cookie = "mt_role=; path=/; max-age=0; SameSite=Lax"; router.push("/login"); };

  const inputStyle = (field: string): React.CSSProperties => ({
    width: "100%", padding: "13px 16px", borderRadius: 12,
    border: focusField === field ? "1px solid rgba(124,58,237,0.6)" : "1px solid var(--border-card)",
    background: "var(--bg-input)", color: "var(--text-primary)", fontSize: 15,
    boxSizing: "border-box", outline: "none",
    boxShadow: focusField === field ? "0 0 16px rgba(124,58,237,0.15)" : "none", transition: "all 0.3s",
  });

  const labelStyle: React.CSSProperties = { color: "var(--text-tertiary)", fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, display: "block", marginBottom: 8 };

  return (
    <div style={{ minHeight: "100vh", background: isDark ? "var(--bg-primary)" : "#F3F4F6", fontFamily: "'Inter', sans-serif", overflowX: "hidden" }}>
      {isDark && <ParticleBackground />}
      {isDark && (
        <div style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none", overflow: "hidden" }}>
          <div style={{ position: "absolute", width: 500, height: 500, top: -150, left: -100, borderRadius: "50%", background: "radial-gradient(circle,#7C3AED 0%,#4F46E5 50%,transparent 70%)", filter: "blur(80px)", opacity: 0.18 }} />
          <div style={{ position: "absolute", width: 400, height: 400, bottom: -100, right: -50, borderRadius: "50%", background: "radial-gradient(circle,#EC4899 0%,#8B5CF6 50%,transparent 70%)", filter: "blur(80px)", opacity: 0.12, animation: "auroraFloat 6s ease-in-out infinite" }} />
        </div>
      )}

      <nav style={{ position: "sticky", top: 0, zIndex: 50, backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)", transition: "all 0.3s", background: isDark ? "rgba(7,9,26,0.7)" : "rgba(255,255,255,0.95)", borderBottom: isDark ? "1px solid rgba(124,58,237,0.15)" : "1px solid rgba(0,0,0,0.08)", boxShadow: isDark ? "none" : "0 2px 12px rgba(0,0,0,0.06)" }}>
        <div style={{ maxWidth: 900, margin: "0 auto", padding: "0 24px", display: "flex", alignItems: "center", justifyContent: "space-between", height: 64 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: "linear-gradient(135deg,#7C3AED,#EC4899)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, color: "white", fontSize: 12 }}>MT</div>
            <span style={{ color: isDark ? "white" : "#111827", fontWeight: 800, fontSize: 16 }}>Move Together</span>
          </div>
          <div className="page-nav-links">
            <a href={role === "conducteur" ? "/dashboard-driver" : "/dashboard-passenger"} style={{ color: isDark ? "rgba(255,255,255,0.6)" : "#6B7280", textDecoration: "none", padding: "7px 14px", borderRadius: 8, fontSize: 13, fontWeight: 500 }}>{t("profile.dashboard")}</a>
            <a href="/profil" style={{ color: isDark ? "#A78BFA" : "#7C3AED", textDecoration: "none", padding: "7px 14px", borderRadius: 8, fontSize: 13, fontWeight: 600, background: isDark ? "rgba(124,58,237,0.12)" : "rgba(124,58,237,0.08)" }}>{t("nav.profile")}</a>
            <button onClick={deconnecter} style={{ display: "flex", alignItems: "center", gap: 6, color: "#ef4444", background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.25)", borderRadius: 8, padding: "7px 14px", cursor: "pointer", fontSize: 13, fontWeight: 600 }}><LogOut size={14} /> {t("nav.logout")}</button>
          </div>
        </div>
      </nav>

      <div style={{ padding: "40px 24px", display: "flex", justifyContent: "center", position: "relative", zIndex: 10 }}>
        <div style={{ width: "100%", maxWidth: 560, opacity: visible ? 1 : 0, transform: visible ? "translateY(0)" : "translateY(30px)", transition: "all 0.8s cubic-bezier(0.23,1,0.32,1)" }}>
          <div style={{ background: "var(--bg-card)", backdropFilter: "blur(24px)", WebkitBackdropFilter: "blur(24px)", borderRadius: 24, padding: "40px 36px", border: "1px solid rgba(124,58,237,0.2)", boxShadow: "0 30px 60px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.05)", position: "relative" }}>
            <div style={{ position: "absolute", top: 0, left: 36, right: 36, height: 1, background: "linear-gradient(90deg,transparent,#7C3AED,#EC4899,transparent)" }} />

            {/* Avatar */}
            <div style={{ textAlign: "center", marginBottom: 32 }}>
              <div style={{ position: "relative", display: "inline-block" }}>
                <div onClick={() => fileRef.current?.click()} style={{ width: 88, height: 88, borderRadius: "50%", background: photoUrl ? "transparent" : "linear-gradient(135deg,#7C3AED,#EC4899)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px", fontSize: 32, fontWeight: 900, color: "var(--text-primary)", boxShadow: "0 8px 24px rgba(124,58,237,0.4)", cursor: "pointer", overflow: "hidden", border: "3px solid rgba(124,58,237,0.4)", transition: "all 0.3s" }}>
                  {photoUrl ? <img src={photoUrl} alt="photo" style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : nom?.charAt(0).toUpperCase()}
                </div>
                <div onClick={() => fileRef.current?.click()} style={{ position: "absolute", bottom: 16, right: -4, width: 28, height: 28, borderRadius: "50%", background: "linear-gradient(135deg,#7C3AED,#EC4899)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", boxShadow: "0 2px 8px rgba(124,58,237,0.5)" }}>
                  <Pencil size={12} color="white" />
                </div>
              </div>
              <input ref={fileRef} type="file" accept="image/*" onChange={handlePhoto} style={{ display: "none" }} />
              <h2 style={{ color: "var(--text-primary)", fontSize: "1.4rem", fontWeight: 700, margin: "0 0 8px" }}>{nom}</h2>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
                <span style={{ background: role === "conducteur" ? "rgba(34,197,94,0.15)" : "rgba(124,58,237,0.15)", color: role === "conducteur" ? "#22c55e" : "#A78BFA", fontSize: 12, fontWeight: 700, padding: "3px 14px", borderRadius: 20, textTransform: "uppercase", letterSpacing: 1, border: role === "conducteur" ? "1px solid rgba(34,197,94,0.3)" : "1px solid rgba(124,58,237,0.3)" }}>{role}</span>
                {role === "conducteur" && (() => {
                  const cfg: Record<string, { bg: string; color: string; border: string; icon: React.ReactNode; label: string }> = {
                    valide:     { bg: "rgba(34,197,94,0.15)",  color: "#22c55e", border: "rgba(34,197,94,0.3)",  icon: <Check size={11} />, label: "Identité vérifiée"      },
                    en_cours:   { bg: "rgba(6,182,212,0.12)",  color: "#06b6d4", border: "rgba(6,182,212,0.3)",  icon: <Clock size={11} />, label: "En cours de traitement" },
                    refuse:     { bg: "rgba(239,68,68,0.12)",  color: "#ef4444", border: "rgba(239,68,68,0.3)",  icon: <X size={11} />,    label: "Vérification refusée"  },
                    en_attente: { bg: "rgba(245,158,11,0.12)", color: "#F59E0B", border: "rgba(245,158,11,0.3)", icon: <Clock size={11} />, label: "En attente"            },
                  };
                  const s = cfg[statutVerification] ?? cfg.en_attente;
                  return <span style={{ background: s.bg, color: s.color, border: `1px solid ${s.border}`, display: "inline-flex", alignItems: "center", gap: 5, fontSize: 12, fontWeight: 700, padding: "3px 14px", borderRadius: 20, letterSpacing: 1 }}>{s.icon} {s.label}</span>;
                })()}
              </div>
            </div>

            {message && (
              <div style={{ background: messageOk ? "rgba(34,197,94,0.1)" : "rgba(239,68,68,0.1)", border: `1px solid ${messageOk ? "rgba(34,197,94,0.3)" : "rgba(239,68,68,0.3)"}`, color: messageOk ? "#86EFAC" : "#FCA5A5", padding: "12px 16px", borderRadius: 12, marginBottom: 20, fontSize: 14, textAlign: "center" }}>
                {message}
              </div>
            )}

            <div style={{ marginBottom: 16 }}>
              <label style={labelStyle}>{t("profile.name")}</label>
              <input type="text" value={nom} onChange={e => setNom(e.target.value)} onFocus={() => setFocusField("nom")} onBlur={() => setFocusField("")} style={inputStyle("nom")} />
            </div>
            <div style={{ marginBottom: 16 }}>
              <label style={labelStyle}>{t("profile.email")}</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} onFocus={() => setFocusField("email")} onBlur={() => setFocusField("")} style={inputStyle("email")} />
            </div>
            <div style={{ marginBottom: 16 }}>
              <label style={labelStyle}>{t("profile.phone")}</label>
              <input type="tel" value={telephone} placeholder="613-555-0123" onChange={e => setTelephone(e.target.value)} onFocus={() => setFocusField("tel")} onBlur={() => setFocusField("")} style={inputStyle("tel")} />
            </div>

            {role === "conducteur" && (
              <DriverSection
                typeVoiture={typeVoiture} setTypeVoiture={setTypeVoiture}
                plaque={plaque} setPlaque={setPlaque}
                numPermis={numPermis} setNumPermis={setNumPermis}
                photoPermis={photoPermis} setPhotoPermis={setPhotoPermis}
                lang={lang} onMessage={showMessage}
                inputStyle={inputStyle} labelStyle={labelStyle}
                setFocusField={setFocusField}
              />
            )}

            <div style={{ height: 8 }} />
            <button onClick={mettreAJour} disabled={chargement} style={{ width: "100%", padding: "14px", borderRadius: 12, border: "none", background: chargement ? "rgba(124,58,237,0.4)" : "linear-gradient(135deg,#7C3AED,#EC4899)", color: "var(--text-primary)", fontSize: 15, fontWeight: 700, cursor: chargement ? "not-allowed" : "pointer", boxShadow: chargement ? "none" : "0 8px 24px rgba(124,58,237,0.35)", transition: "all 0.3s", marginBottom: 12 }}>
              {chargement ? t("profile.saving") : t("profile.save")}
            </button>

            <PasswordSection userId={userId} lang={lang} onMessage={showMessage} />

            <p style={{ textAlign: "center", marginTop: 20 }}>
              <a href={role === "conducteur" ? "/dashboard-driver" : "/dashboard-passenger"} style={{ color: "var(--text-muted)", fontSize: 13, textDecoration: "none" }}>{t("profile.dashboard")}</a>
            </p>
          </div>
        </div>
      </div>

      <style>{`@keyframes auroraFloat { 0%,100% { transform:translateY(0); } 50% { transform:translateY(-20px); } }`}</style>
    </div>
  );
}
