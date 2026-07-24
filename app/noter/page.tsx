"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import ParticleBackground from "@/components/ParticleBackground";
import { API_URL, authHeaders } from "@/lib/api";
import { useLanguage } from "@/contexts/LanguageContext";

interface User { id: number; nom: string; role: string; }

function NoterConducteurInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const reservationId = searchParams.get("reservation_id");
  const conducteurId = searchParams.get("conducteur_id");
  const conducteurNom = searchParams.get("conducteur_nom") || "le conducteur";
  const { t } = useLanguage();

  const [note, setNote] = useState(0);
  const [hover, setHover] = useState(0);
  const [commentaire, setCommentaire] = useState("");
  const [chargement, setChargement] = useState(false);
  const [message, setMessage] = useState("");
  const [messageOk, setMessageOk] = useState(true);
  const [dejaNote, setDejaNote] = useState(false);

  useEffect(() => {
    const user: User = JSON.parse(localStorage.getItem("user") || "null");
    if (!user) { router.push("/login"); return; }
    if (!reservationId || !conducteurId) { router.push("/historique"); return; }

    fetch(`${API_URL}/ratings/check/${reservationId}`, { headers: authHeaders() })
      .then(r => r.json())
      .then(data => { if (data.deja_note) setDejaNote(true); })
      .catch(console.error);
  }, [router, reservationId, conducteurId]);

  const rateLabels = [t("rate.1"), t("rate.2"), t("rate.3"), t("rate.4"), t("rate.5")];

  const soumettre = async () => {
    if (note === 0) { setMessage(t("rate.noNote")); setMessageOk(false); return; }
    setChargement(true);
    try {
      const res = await fetch(`${API_URL}/ratings`, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({ reservation_id: Number(reservationId), conducteur_id: Number(conducteurId), note, commentaire }),
      });
      const data = await res.json();
      if (res.ok) {
        setMessage(t("rate.ok")); setMessageOk(true);
        setTimeout(() => router.push("/historique"), 1800);
      } else {
        setMessage(data.message || t("common.error")); setMessageOk(false);
      }
    } catch { setMessage(t("common.error")); setMessageOk(false); }
    setChargement(false);
  };

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg-primary)", display: "flex", justifyContent: "center", alignItems: "center", padding: 24, fontFamily: "'Inter', sans-serif" }}>
      <ParticleBackground />
      <div style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none", overflow: "hidden" }}>
        <div style={{ position: "absolute", width: 500, height: 500, top: -150, left: -100, borderRadius: "50%", background: "radial-gradient(circle,#f59e0b 0%,#d97706 50%,transparent 70%)", filter: "blur(80px)", opacity: 0.15 }} />
      </div>

      <div style={{ position: "relative", zIndex: 10, width: "100%", maxWidth: 480 }}>
        <div style={{ background: "var(--bg-card)", backdropFilter: "blur(24px)", border: "1px solid rgba(245,158,11,0.2)", borderRadius: 24, padding: "44px 40px", boxShadow: "0 30px 80px rgba(0,0,0,0.5)" }}>
          <div style={{ position: "absolute", top: 0, left: 40, right: 40, height: 1, background: "linear-gradient(90deg,transparent,#f59e0b,transparent)" }} />

          <div style={{ textAlign: "center", marginBottom: 32 }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>⭐</div>
            <h1 style={{ color: "var(--text-primary)", fontSize: "1.6rem", fontWeight: 900, margin: "0 0 6px" }}>
              {dejaNote ? t("rate.alreadyRated") : t("rate.title")}
            </h1>
            <p style={{ color: "rgba(245,158,11,0.7)", fontSize: 14, margin: 0 }}>
              {dejaNote ? t("rate.alreadyRatedMsg") : `${t("rate.how")} ${conducteurNom} ?`}
            </p>
          </div>

          {!dejaNote && (
            <>
              <div style={{ display: "flex", justifyContent: "center", gap: 12, marginBottom: 28 }}>
                {[1, 2, 3, 4, 5].map((i) => (
                  <button
                    key={i}
                    onClick={() => setNote(i)}
                    onMouseEnter={() => setHover(i)}
                    onMouseLeave={() => setHover(0)}
                    style={{ background: "none", border: "none", cursor: "pointer", fontSize: 40, transition: "transform 0.15s", transform: (hover || note) >= i ? "scale(1.2)" : "scale(1)", filter: (hover || note) >= i ? "brightness(1)" : "brightness(0.4)" }}
                  >
                    ⭐
                  </button>
                ))}
              </div>

              {note > 0 && (
                <p style={{ textAlign: "center", color: "rgba(245,158,11,0.8)", fontSize: 14, marginBottom: 20 }}>
                  {rateLabels[note - 1]}
                </p>
              )}

              <div style={{ marginBottom: 20 }}>
                <label style={{ color: "var(--text-tertiary)", fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, display: "block", marginBottom: 8 }}>{t("rate.comment")}</label>
                <textarea
                  value={commentaire}
                  onChange={(e) => setCommentaire(e.target.value)}
                  rows={3}
                  placeholder={t("rate.commentPh")}
                  style={{ width: "100%", padding: "12px 16px", borderRadius: 12, border: "1px solid var(--border-card)", background: "var(--bg-input)", color: "var(--text-primary)", fontSize: 14, resize: "none", outline: "none", boxSizing: "border-box" }}
                />
              </div>

              {message && (
                <div style={{ background: messageOk ? "rgba(34,197,94,0.1)" : "rgba(239,68,68,0.1)", border: `1px solid ${messageOk ? "rgba(34,197,94,0.3)" : "rgba(239,68,68,0.3)"}`, color: "var(--text-primary)", padding: "10px 14px", borderRadius: 10, marginBottom: 16, fontSize: 14, textAlign: "center" }}>
                  {message}
                </div>
              )}

              <button
                onClick={soumettre} disabled={chargement}
                style={{ width: "100%", padding: 14, borderRadius: 12, border: "none", background: chargement ? "rgba(245,158,11,0.4)" : "linear-gradient(135deg,#f59e0b,#d97706)", color: "var(--text-primary)", fontSize: 16, fontWeight: 700, cursor: chargement ? "not-allowed" : "pointer", boxShadow: "0 8px 24px rgba(245,158,11,0.3)", transition: "all 0.3s" }}
              >
                {chargement ? t("rate.submitting") : t("rate.submit")}
              </button>
            </>
          )}

          <p style={{ textAlign: "center", marginTop: 18 }}>
            <a href="/historique" style={{ color: "var(--text-muted)", fontSize: 13, textDecoration: "none" }}>{t("rate.back")}</a>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function NoterConducteur() {
  return (
    <Suspense fallback={<div style={{ minHeight: "100vh", background: "var(--bg-primary)" }} />}>
      <NoterConducteurInner />
    </Suspense>
  );
}
