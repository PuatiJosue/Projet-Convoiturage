"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import ParticleBackground from "@/components/ParticleBackground";
import { API_URL, authHeaders } from "@/lib/api";
import { useLanguage } from "@/contexts/LanguageContext";

interface Reservation { id: number; passager: string; lieu_depart: string; destination: string; date_depart: string; statut: string; conducteur: string; }
interface User { id: number; nom: string; role: string; }

export default function MesReservations() {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [chargement, setChargement] = useState(true);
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
      .then((res) => res.json()).then((data) => { setReservations(data); setChargement(false); })
      .catch((err) => { console.error(err); setChargement(false); });
  };

  const contacterConducteur = (nom: string) => router.push(`/chat?with=${nom}`);

  const annuler = async (id: number) => {
    try {
      const res = await fetch(`${API_URL}/reservations/${id}`, { method: "DELETE", headers: authHeaders() });
      if (res.ok) {
        setMessage(t("myres.cancelOk")); setMessageOk(true);
        setTimeout(() => setMessage(""), 3000);
        const user: User = JSON.parse(localStorage.getItem("user") || "null");
        chargerReservations(user.id);
      }
    } catch (err) { console.error(err); }
  };

  const deconnecter = () => { localStorage.removeItem("user"); document.cookie = "mt_role=; path=/; max-age=0; SameSite=Lax"; router.push("/login"); };

  const badgeStatut = (statut: string) => {
    if (statut === "confirmé") return { color: "#22c55e", bg: "rgba(34,197,94,0.15)", border: "1px solid rgba(34,197,94,0.3)" };
    if (statut === "refusé") return { color: "#EF4444", bg: "rgba(239,68,68,0.15)", border: "1px solid rgba(239,68,68,0.3)" };
    return { color: "#F59E0B", bg: "rgba(245,158,11,0.15)", border: "1px solid rgba(245,158,11,0.3)" };
  };

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg-primary)", fontFamily: "'Inter', sans-serif", overflowX: "hidden" }}>
      <ParticleBackground />
      <div style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none", overflow: "hidden" }}>
        <div style={{ position: "absolute", width: 500, height: 500, top: -150, left: -100, borderRadius: "50%", background: "radial-gradient(circle,#7C3AED 0%,#4F46E5 50%,transparent 70%)", filter: "blur(80px)", opacity: 0.15 }} />
        <div style={{ position: "absolute", width: 400, height: 400, bottom: -100, right: -50, borderRadius: "50%", background: "radial-gradient(circle,#EC4899 0%,#8B5CF6 50%,transparent 70%)", filter: "blur(80px)", opacity: 0.1, animation: "auroraFloat 6s ease-in-out infinite" }} />
      </div>
      <div style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none", backgroundImage: "linear-gradient(rgba(124,58,237,0.03) 1px,transparent 1px),linear-gradient(90deg,rgba(124,58,237,0.03) 1px,transparent 1px)", backgroundSize: "60px 60px" }} />

      <nav style={{ position: "sticky", top: 0, zIndex: 50, background: "var(--bg-nav)", backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)", borderBottom: "1px solid rgba(124,58,237,0.15)" }}>
        <div style={{ maxWidth: 900, margin: "0 auto", padding: "0 24px", display: "flex", alignItems: "center", justifyContent: "space-between", height: 64 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: "linear-gradient(135deg,#7C3AED,#EC4899)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, color: "var(--text-primary)", fontSize: 12 }}>MT</div>
            <span style={{ color: "var(--text-primary)", fontWeight: 800, fontSize: 16 }}>Move Together</span>
          </div>
          <div className="page-nav-links">
            <a href="/dashboard-passenger" style={{ color: "var(--text-secondary)", textDecoration: "none", padding: "7px 12px", borderRadius: 8, fontSize: 13 }}>{t("nav.dashboard")}</a>
            <a href="/mes-reservations" style={{ color: "#A78BFA", textDecoration: "none", padding: "7px 12px", borderRadius: 8, fontSize: 13, fontWeight: 600, background: "rgba(124,58,237,0.12)" }}>{t("nav.myReservations")}</a>
            <a href="/historique" style={{ color: "var(--text-secondary)", textDecoration: "none", padding: "7px 12px", borderRadius: 8, fontSize: 13 }}>{t("nav.history")}</a>
            <button onClick={deconnecter} style={{ display: "flex", alignItems: "center", gap: 6, color: "#F87171", background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.25)", borderRadius: 8, padding: "7px 14px", cursor: "pointer", fontSize: 13, fontWeight: 600 }}><LogOut size={14} /> {t("nav.logout")}</button>
          </div>
        </div>
      </nav>

      <div style={{ position: "relative", zIndex: 10, padding: "40px 24px", maxWidth: 700, margin: "0 auto" }}>

        <div style={{ textAlign: "center", marginBottom: 36 }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "6px 16px", borderRadius: 20, background: "rgba(124,58,237,0.12)", border: "1px solid rgba(124,58,237,0.3)", color: "#A78BFA", fontSize: 11, fontWeight: 700, letterSpacing: 2, textTransform: "uppercase", marginBottom: 16 }}>
            <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#A78BFA", display: "inline-block" }} />
            {t("history.badge")}
          </div>
          <h2 style={{ color: "var(--text-primary)", fontSize: "2rem", fontWeight: 900, margin: "0 0 8px", letterSpacing: "-0.5px" }}>{t("myres.title")}</h2>
          <p style={{ color: "rgba(167,139,250,0.6)", fontSize: 14, margin: 0 }}>
            {reservations.length} {reservations.length > 1 ? t("driver.resCountN") : t("driver.resCount1")}
          </p>
        </div>

        {message && (
          <div style={{ background: messageOk ? "rgba(34,197,94,0.1)" : "rgba(239,68,68,0.1)", border: `1px solid ${messageOk ? "rgba(34,197,94,0.3)" : "rgba(239,68,68,0.3)"}`, color: "var(--text-primary)", padding: "12px 20px", borderRadius: 12, textAlign: "center", marginBottom: 24, fontSize: 14 }}>
            {message}
          </div>
        )}

        {chargement ? (
          <p style={{ color: "var(--text-tertiary)", textAlign: "center", fontSize: 14 }}>{t("myres.loading")}</p>
        ) : reservations.length === 0 ? (
          <div style={{ textAlign: "center", padding: "60px 0", borderRadius: 16, background: "rgba(255,255,255,0.02)", border: "1px solid var(--border-card)" }}>
            <p style={{ color: "var(--text-muted)", fontSize: 15 }}>{t("myres.noRes")}</p>
            <a href="/dashboard-passenger" style={{ display: "inline-block", marginTop: 16, padding: "10px 24px", borderRadius: 10, background: "linear-gradient(135deg,#7C3AED,#EC4899)", color: "var(--text-primary)", textDecoration: "none", fontWeight: 700, fontSize: 14 }}>{t("myres.searchCta")}</a>
          </div>
        ) : (
          reservations.map((r) => {
            const badge = badgeStatut(r.statut);
            return (
              <ReservCard
                key={r.id} r={r} badge={badge}
                onContact={contacterConducteur} onCancel={annuler}
                driverLabel={t("myres.driver")}
                contactLabel={t("myres.contact")}
                cancelLabel={t("myres.cancel")}
              />
            );
          })
        )}
      </div>

      <style>{`
        @keyframes auroraFloat { 0%,100% { transform:translateY(0); } 50% { transform:translateY(-20px); } }
      `}</style>
    </div>
  );
}

function ReservCard({ r, badge, onContact, onCancel, driverLabel, contactLabel, cancelLabel }: {
  r: Reservation;
  badge: { color: string; bg: string; border: string };
  onContact: (n: string) => void;
  onCancel: (id: number) => void;
  driverLabel: string;
  contactLabel: string;
  cancelLabel: string;
}) {
  const [hovered, setHovered] = useState(false);
  return (
    <div
      onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
      style={{ background: hovered ? "rgba(255,255,255,0.06)" : "rgba(255,255,255,0.03)", backdropFilter: "blur(20px)", borderRadius: 16, padding: 24, marginBottom: 16, border: hovered ? "1px solid rgba(124,58,237,0.35)" : "1px solid rgba(255,255,255,0.07)", boxShadow: hovered ? "0 20px 40px rgba(124,58,237,0.1)" : "0 4px 20px rgba(0,0,0,0.2)", transition: "all 0.3s cubic-bezier(0.23,1,0.32,1)", position: "relative", overflow: "hidden" }}
    >
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 1, background: hovered ? "linear-gradient(90deg,transparent,#7C3AED,#EC4899,transparent)" : "transparent", transition: "all 0.3s" }} />
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
        <div>
          <p style={{ color: "#A78BFA", fontWeight: 700, fontSize: 16, margin: "0 0 4px" }}>{r.lieu_depart} <span style={{ color: "var(--text-muted)" }}>→</span> <span style={{ color: "var(--text-primary)" }}>{r.destination}</span></p>
          <p style={{ color: "var(--text-tertiary)", fontSize: 13, margin: 0 }}>{driverLabel} : <span style={{ color: "var(--text-primary)", fontWeight: 600 }}>{r.conducteur}</span></p>
          <p style={{ color: "var(--text-tertiary)", fontSize: 13, margin: "4px 0 0" }}>Date : {r.date_depart ? new Date(r.date_depart).toLocaleDateString("fr-CA") : "—"}</p>
        </div>
        <span style={{ background: badge.bg, color: badge.color, border: badge.border, padding: "4px 14px", borderRadius: 20, fontSize: 12, fontWeight: 700, flexShrink: 0 }}>{r.statut}</span>
      </div>
      <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
        <button onClick={() => onContact(r.conducteur)} style={{ flex: 1, padding: "10px", borderRadius: 10, border: "1px solid rgba(124,58,237,0.4)", background: hovered ? "linear-gradient(135deg,#7C3AED,#EC4899)" : "rgba(124,58,237,0.15)", color: "var(--text-primary)", fontWeight: 700, fontSize: 13, cursor: "pointer", transition: "all 0.3s" }}>
          {contactLabel}
        </button>
        <button onClick={() => onCancel(r.id)} style={{ flex: 1, padding: "10px", borderRadius: 10, border: "1px solid rgba(239,68,68,0.3)", background: "rgba(239,68,68,0.08)", color: "#F87171", fontWeight: 700, fontSize: 13, cursor: "pointer", transition: "all 0.3s" }}>
          {cancelLabel}
        </button>
      </div>
    </div>
  );
}
