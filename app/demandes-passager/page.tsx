"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import ParticleBackground from "@/components/ParticleBackground";
import StatusBadge from "@/components/StatusBadge";
import { API_URL, authHeaders } from "@/lib/api";
import { useLanguage } from "@/contexts/LanguageContext";

interface Reservation { id: number; passager: string; destination: string; statut: string; }
interface User { id: number; nom: string; role: string; }

export default function MesReservationsPassager() {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [message, setMessage] = useState("");
  const [messageOk, setMessageOk] = useState(true);
  const router = useRouter();
  const { t } = useLanguage();

  useEffect(() => {
    const user: User = JSON.parse(localStorage.getItem("user") || "null");
    if (!user || user.role !== "passager") { router.push("/login"); return; }
    chargerReservations(user.id);
  }, [router]);

  const chargerReservations = (passagerId: number) => {
    fetch(`${API_URL}/reservations/passager/${passagerId}`, { headers: authHeaders() })
      .then((res) => res.json()).then((data) => setReservations(data))
      .catch(console.error);
  };

  const annuler = async (reservationId: number) => {
    try {
      const res = await fetch(`${API_URL}/reservations/${reservationId}`, { method: "DELETE", headers: authHeaders() });
      if (res.ok) {
        setMessage(t("myres.cancelOk")); setMessageOk(true);
        setTimeout(() => setMessage(""), 3000);
        const user: User = JSON.parse(localStorage.getItem("user") || "null");
        chargerReservations(user.id);
      } else { setMessage(t("demandes-passager.errCancel")); setMessageOk(false); setTimeout(() => setMessage(""), 3000); }
    } catch (err) { console.error(err); }
  };

  const deconnecter = () => { localStorage.removeItem("user"); document.cookie = "mt_role=; path=/; max-age=0; SameSite=Lax"; router.push("/login"); };

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg-primary)", fontFamily: "'Inter', sans-serif", overflowX: "hidden" }}>
      <ParticleBackground />
      <div style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none", overflow: "hidden" }}>
        <div style={{ position: "absolute", width: 500, height: 500, top: -150, left: -100, borderRadius: "50%", background: "radial-gradient(circle,#7C3AED 0%,#4F46E5 50%,transparent 70%)", filter: "blur(80px)", opacity: 0.15 }} />
        <div style={{ position: "absolute", width: 400, height: 400, bottom: -100, right: -50, borderRadius: "50%", background: "radial-gradient(circle,#EC4899 0%,#8B5CF6 50%,transparent 70%)", filter: "blur(80px)", opacity: 0.1, animation: "auroraFloat 6s ease-in-out infinite" }} />
      </div>
      <div style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none", backgroundImage: "linear-gradient(rgba(124,58,237,0.03) 1px,transparent 1px),linear-gradient(90deg,rgba(124,58,237,0.03) 1px,transparent 1px)", backgroundSize: "60px 60px" }} />

      <nav style={{ position: "sticky", top: 0, zIndex: 50, background: "var(--bg-nav)", backdropFilter: "blur(20px)", borderBottom: "1px solid rgba(124,58,237,0.15)" }}>
        <div style={{ maxWidth: 900, margin: "0 auto", padding: "0 24px", display: "flex", alignItems: "center", justifyContent: "space-between", height: 64 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: "linear-gradient(135deg,#7C3AED,#EC4899)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, color: "var(--text-primary)", fontSize: 12 }}>MT</div>
            <span style={{ color: "var(--text-primary)", fontWeight: 800, fontSize: 16 }}>Move Together</span>
          </div>
          <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
            <a href="/dashboard-passenger" style={{ color: "var(--text-secondary)", textDecoration: "none", padding: "7px 12px", borderRadius: 8, fontSize: 13 }}>{t("nav.dashboard")}</a>
            <a href="/mes-reservations" style={{ color: "#A78BFA", textDecoration: "none", padding: "7px 12px", borderRadius: 8, fontSize: 13, fontWeight: 600, background: "rgba(124,58,237,0.12)" }}>{t("nav.myReservations")}</a>
            <button onClick={deconnecter} style={{ color: "#F87171", background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.25)", borderRadius: 8, padding: "7px 14px", cursor: "pointer", fontSize: 13, fontWeight: 600 }}>{t("nav.logout")}</button>
          </div>
        </div>
      </nav>

      <div style={{ position: "relative", zIndex: 10, padding: "40px 24px", maxWidth: 700, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 36 }}>
          <h2 style={{ color: "var(--text-primary)", fontSize: "1.9rem", fontWeight: 900, margin: "0 0 8px", letterSpacing: "-0.5px" }}>{t("myres.title")}</h2>
          <p style={{ color: "rgba(167,139,250,0.6)", fontSize: 14, margin: 0 }}>{reservations.length} {reservations.length > 1 ? t("driver.resCountN") : t("driver.resCount1")}</p>
        </div>

        {message && (
          <div style={{ background: messageOk ? "rgba(34,197,94,0.1)" : "rgba(239,68,68,0.1)", border: `1px solid ${messageOk ? "rgba(34,197,94,0.3)" : "rgba(239,68,68,0.3)"}`, color: "var(--text-primary)", padding: "12px 20px", borderRadius: 12, textAlign: "center", marginBottom: 24, fontSize: 14 }}>{message}</div>
        )}

        {reservations.length === 0 ? (
          <div style={{ textAlign: "center", padding: "60px 0", borderRadius: 16, background: "rgba(255,255,255,0.02)", border: "1px solid var(--border-card)" }}>
            <p style={{ color: "var(--text-muted)", fontSize: 15 }}>{t("myres.noRes")}</p>
            <a href="/dashboard-passenger" style={{ display: "inline-block", marginTop: 16, padding: "10px 24px", borderRadius: 10, background: "linear-gradient(135deg,#7C3AED,#EC4899)", color: "var(--text-primary)", textDecoration: "none", fontWeight: 700, fontSize: 14 }}>{t("myres.searchCta")}</a>
          </div>
        ) : (
          reservations.map((r) => <PassResCard key={r.id} r={r} onCancel={annuler} />)
        )}
      </div>

      <style>{`@keyframes auroraFloat { 0%,100% { transform:translateY(0); } 50% { transform:translateY(-20px); } }`}</style>
    </div>
  );
}

function PassResCard({ r, onCancel }: { r: Reservation; onCancel: (id: number) => void }) {
  const [hovered, setHovered] = useState(false);
  const { t } = useLanguage();
  const badge = r.statut === "confirmé"
    ? { color: "#22c55e", bg: "rgba(34,197,94,0.15)", border: "1px solid rgba(34,197,94,0.3)" }
    : { color: "#F59E0B", bg: "rgba(245,158,11,0.15)", border: "1px solid rgba(245,158,11,0.3)" };

  return (
    <div
      onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
      style={{ background: hovered ? "rgba(255,255,255,0.06)" : "rgba(255,255,255,0.03)", backdropFilter: "blur(20px)", borderRadius: 16, padding: 20, marginBottom: 14, border: hovered ? "1px solid rgba(124,58,237,0.35)" : "1px solid rgba(255,255,255,0.07)", boxShadow: hovered ? "0 20px 40px rgba(124,58,237,0.1)" : "0 4px 16px rgba(0,0,0,0.2)", transition: "all 0.3s", position: "relative", overflow: "hidden" }}
    >
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 1, background: hovered ? "linear-gradient(90deg,transparent,#7C3AED,#EC4899,transparent)" : "transparent", transition: "all 0.3s" }} />
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
        <h3 style={{ color: "var(--text-primary)", fontSize: 16, fontWeight: 700, margin: 0 }}>{t("demandes-passager.destination")} : <span style={{ color: "#A78BFA" }}>{r.destination}</span></h3>
        <span style={{ background: badge.bg, color: badge.color, border: badge.border, padding: "3px 12px", borderRadius: 20, fontSize: 12, fontWeight: 700, flexShrink: 0, marginLeft: 8 }}>{r.statut}</span>
      </div>
      <button onClick={() => onCancel(r.id)} style={{ width: "100%", padding: "10px", borderRadius: 10, border: "1px solid rgba(239,68,68,0.3)", background: "rgba(239,68,68,0.08)", color: "#F87171", fontWeight: 700, fontSize: 13, cursor: "pointer", transition: "all 0.3s" }}>
        {t("demandes-passager.cancelBtn")}
      </button>
    </div>
  );
}
