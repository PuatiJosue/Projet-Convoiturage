"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import ParticleBackground from "@/components/ParticleBackground";
import StatusBadge from "@/components/StatusBadge";
import { API_URL, authHeaders } from "@/lib/api";
import { useLanguage } from "@/contexts/LanguageContext";

interface Reservation { id: number; passager: string; lieu_depart: string; destination: string; date_depart: string; statut: string; }
interface User { id: number; nom: string; role: string; }

export default function ReservationsPage() {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [chargement, setChargement] = useState(true);
  const [message, setMessage] = useState("");
  const [messageOk, setMessageOk] = useState(true);
  const router = useRouter();
  const { t } = useLanguage();

  useEffect(() => {
    const user: User = JSON.parse(localStorage.getItem("user") || "null");
    if (!user || user.role !== "conducteur") { router.push("/login"); return; }
    chargerReservations(user.id);
  }, [router]);

  const chargerReservations = (conducteurId: number) => {
    fetch(`${API_URL}/reservations/conducteur/${conducteurId}`, { headers: authHeaders() })
      .then((res) => res.json()).then((data) => { setReservations(data); setChargement(false); })
      .catch((err) => { console.error(err); setChargement(false); });
  };

  const changerStatut = async (reservationId: number, nouveauStatut: string) => {
    try {
      const res = await fetch(`${API_URL}/reservations/${reservationId}/statut`, {
        method: "PUT", headers: authHeaders(), body: JSON.stringify({ statut: nouveauStatut }),
      });
      if (res.ok) {
        setMessage(nouveauStatut === "confirmé" ? t("res.accepted") : t("res.refused"));
        setMessageOk(nouveauStatut === "confirmé");
        setTimeout(() => setMessage(""), 3000);
        const user: User = JSON.parse(localStorage.getItem("user") || "null");
        chargerReservations(user.id);
      }
    } catch (err) { console.error(err); }
  };

  const estEnAttente = (statut: string) => statut === "en attente" || statut === "en_attente";
  const deconnecter = () => { localStorage.removeItem("user"); document.cookie = "mt_role=; path=/; max-age=0; SameSite=Lax"; router.push("/login"); };

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg-primary)", fontFamily: "'Inter', sans-serif", overflowX: "hidden" }}>
      <ParticleBackground />
      <div style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none", overflow: "hidden" }}>
        <div style={{ position: "absolute", width: 500, height: 500, top: -150, left: -100, borderRadius: "50%", background: "radial-gradient(circle,#22c55e 0%,#059669 50%,transparent 70%)", filter: "blur(80px)", opacity: 0.15 }} />
        <div style={{ position: "absolute", width: 400, height: 400, bottom: -100, right: -50, borderRadius: "50%", background: "radial-gradient(circle,#06b6d4 0%,#3b82f6 50%,transparent 70%)", filter: "blur(80px)", opacity: 0.1, animation: "auroraFloat 6s ease-in-out infinite" }} />
      </div>
      <div style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none", backgroundImage: "linear-gradient(rgba(34,197,94,0.03) 1px,transparent 1px),linear-gradient(90deg,rgba(34,197,94,0.03) 1px,transparent 1px)", backgroundSize: "60px 60px" }} />

      <nav style={{ position: "sticky", top: 0, zIndex: 50, background: "var(--bg-nav)", backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)", borderBottom: "1px solid rgba(34,197,94,0.15)" }}>
        <div style={{ maxWidth: 900, margin: "0 auto", padding: "0 24px", display: "flex", alignItems: "center", justifyContent: "space-between", height: 64 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: "linear-gradient(135deg,#22c55e,#06b6d4)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, color: "var(--text-primary)", fontSize: 12 }}>MT</div>
            <span style={{ color: "var(--text-primary)", fontWeight: 800, fontSize: 16 }}>Move Together</span>
          </div>
          <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
            <a href="/dashboard-driver" style={{ color: "var(--text-secondary)", textDecoration: "none", padding: "7px 12px", borderRadius: 8, fontSize: 13 }}>{t("nav.dashboard")}</a>
            <a href="/publier" style={{ color: "var(--text-secondary)", textDecoration: "none", padding: "7px 12px", borderRadius: 8, fontSize: 13 }}>{t("nav.publish")}</a>
            <a href="/mes-trajets" style={{ color: "var(--text-secondary)", textDecoration: "none", padding: "7px 12px", borderRadius: 8, fontSize: 13 }}>{t("nav.myTrips")}</a>
            <a href="/reservations" style={{ color: "#22c55e", textDecoration: "none", padding: "7px 12px", borderRadius: 8, fontSize: 13, fontWeight: 600, background: "rgba(34,197,94,0.1)" }}>{t("nav.reservations")}</a>
            <button onClick={deconnecter} style={{ display: "flex", alignItems: "center", gap: 6, color: "#F87171", background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.25)", borderRadius: 8, padding: "7px 14px", cursor: "pointer", fontSize: 13, fontWeight: 600 }}><LogOut size={14} /> {t("nav.logout")}</button>
          </div>
        </div>
      </nav>

      <div style={{ position: "relative", zIndex: 10, padding: "40px 24px", maxWidth: 900, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 36 }}>
          <h2 style={{ color: "var(--text-primary)", fontSize: "1.9rem", fontWeight: 900, margin: "0 0 8px", letterSpacing: "-0.5px" }}>{t("driver.recentRes")}</h2>
          <p style={{ color: "rgba(34,197,94,0.6)", fontSize: 14, margin: 0 }}>
            {reservations.length} {reservations.length > 1 ? t("driver.resCountN") : t("driver.resCount1")}
          </p>
        </div>

        {message && (
          <div style={{ background: messageOk ? "rgba(34,197,94,0.1)" : "rgba(239,68,68,0.1)", border: `1px solid ${messageOk ? "rgba(34,197,94,0.3)" : "rgba(239,68,68,0.3)"}`, color: "var(--text-primary)", padding: "12px 20px", borderRadius: 12, textAlign: "center", marginBottom: 24, fontSize: 14 }}>
            {message}
          </div>
        )}

        {chargement ? (
          <p style={{ color: "var(--text-tertiary)", textAlign: "center" }}>{t("res.loading")}</p>
        ) : reservations.length === 0 ? (
          <div style={{ textAlign: "center", padding: "60px 0", borderRadius: 16, background: "rgba(255,255,255,0.02)", border: "1px solid var(--border-card)" }}>
            <p style={{ color: "var(--text-muted)", fontSize: 15 }}>{t("driver.noRes")}</p>
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(380px,1fr))", gap: 16 }}>
            {reservations.map((r) => <ResCard key={r.id} r={r} onAction={changerStatut} isEnAttente={estEnAttente(r.statut)} />)}
          </div>
        )}
      </div>

      <style>{`@keyframes auroraFloat { 0%,100% { transform:translateY(0); } 50% { transform:translateY(-20px); } }`}</style>
    </div>
  );
}

function ResCard({ r, onAction, isEnAttente }: { r: Reservation; onAction: (id: number, statut: string) => void; isEnAttente: boolean }) {
  const [hovered, setHovered] = useState(false);
  const { t } = useLanguage();
  const badge = r.statut === "confirmé"
    ? { color: "#22c55e", bg: "rgba(34,197,94,0.15)", border: "1px solid rgba(34,197,94,0.3)" }
    : r.statut === "refusé"
    ? { color: "#EF4444", bg: "rgba(239,68,68,0.15)", border: "1px solid rgba(239,68,68,0.3)" }
    : { color: "#F59E0B", bg: "rgba(245,158,11,0.15)", border: "1px solid rgba(245,158,11,0.3)" };

  return (
    <div
      onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
      style={{ background: hovered ? "rgba(255,255,255,0.06)" : "rgba(255,255,255,0.03)", backdropFilter: "blur(20px)", borderRadius: 16, padding: 20, border: hovered ? "1px solid rgba(34,197,94,0.35)" : "1px solid rgba(255,255,255,0.07)", boxShadow: hovered ? "0 20px 40px rgba(34,197,94,0.1)" : "0 4px 16px rgba(0,0,0,0.2)", transition: "all 0.3s cubic-bezier(0.23,1,0.32,1)", position: "relative", overflow: "hidden" }}
    >
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 1, background: hovered ? "linear-gradient(90deg,transparent,#22c55e,#06b6d4,transparent)" : "transparent", transition: "all 0.3s" }} />
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 36, height: 36, borderRadius: "50%", background: "linear-gradient(135deg,#22c55e,#06b6d4)", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--text-primary)", fontWeight: 700, fontSize: 14 }}>{r.passager.charAt(0).toUpperCase()}</div>
          <p style={{ color: "var(--text-primary)", fontWeight: 700, margin: 0, fontSize: 15 }}>{r.passager}</p>
        </div>
        <span style={{ background: badge.bg, color: badge.color, border: badge.border, padding: "3px 12px", borderRadius: 20, fontSize: 12, fontWeight: 700 }}>{r.statut}</span>
      </div>
      <p style={{ color: "#22c55e", fontSize: 14, fontWeight: 600, margin: "0 0 4px" }}>{r.lieu_depart} → {r.destination}</p>
      <p style={{ color: "var(--text-tertiary)", fontSize: 13, margin: "0 0 14px" }}>Date : {new Date(r.date_depart).toLocaleDateString("fr-CA")}</p>
      {isEnAttente && (
        <div style={{ display: "flex", gap: 10 }}>
          <button onClick={() => onAction(r.id, "confirmé")} style={{ flex: 1, background: "linear-gradient(135deg,#22c55e,#16a34a)", color: "var(--text-primary)", padding: "10px", borderRadius: 10, border: "none", cursor: "pointer", fontWeight: 700, fontSize: 13, boxShadow: hovered ? "0 4px 16px rgba(34,197,94,0.3)" : "none", transition: "all 0.3s" }}>{t("res.accept")}</button>
          <button onClick={() => onAction(r.id, "refusé")} style={{ flex: 1, background: "rgba(239,68,68,0.12)", color: "#F87171", padding: "10px", borderRadius: 10, border: "1px solid rgba(239,68,68,0.3)", cursor: "pointer", fontWeight: 700, fontSize: 13, transition: "all 0.3s" }}>{t("res.refuse")}</button>
        </div>
      )}
    </div>
  );
}
