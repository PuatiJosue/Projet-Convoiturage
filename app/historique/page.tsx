"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut, CreditCard, CheckCircle } from "lucide-react";
import ParticleBackground from "@/components/ParticleBackground";
import { API_URL, authHeaders } from "@/lib/api";
import { useLanguage } from "@/contexts/LanguageContext";

interface HistoriqueTrajet { id: number; lieu_depart: string; destination: string; date_depart: string; conducteur: string; conducteur_id: number; statut: string; }
interface Paiement { id: number; montant: number; statut: string; stripe_session_id: string; created_at: string; lieu_depart: string; destination: string; date_depart: string; }
interface User { id: number; nom: string; role: string; }

export default function Historique() {
  const [historique, setHistorique] = useState<HistoriqueTrajet[]>([]);
  const [paiements, setPaiements] = useState<Paiement[]>([]);
  const [onglet, setOnglet] = useState<"trajets" | "paiements">("trajets");
  const [chargement, setChargement] = useState(true);
  const router = useRouter();
  const { t } = useLanguage();

  useEffect(() => {
    const user: User = JSON.parse(localStorage.getItem("user") || "null");
    if (!user) { router.push("/login"); return; }
    const h = authHeaders();
    Promise.all([
      fetch(`${API_URL}/historique/${user.id}`, { headers: h }).then(r => r.json()),
      fetch(`${API_URL}/paiements/passager/${user.id}`, { headers: h }).then(r => r.json()),
    ]).then(([hist, paie]) => {
      setHistorique(Array.isArray(hist) ? hist : []);
      setPaiements(Array.isArray(paie) ? paie : []);
      setChargement(false);
    }).catch((err) => { console.error(err); setChargement(false); });
  }, [router]);

  const deconnecter = () => { localStorage.removeItem("user"); document.cookie = "mt_role=; path=/; max-age=0; SameSite=Lax"; router.push("/login"); };

  const statutBadge = (statut: string) => {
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
            <a href="/mes-reservations" style={{ color: "var(--text-secondary)", textDecoration: "none", padding: "7px 12px", borderRadius: 8, fontSize: 13 }}>{t("nav.myReservations")}</a>
            <a href="/historique" style={{ color: "#A78BFA", textDecoration: "none", padding: "7px 12px", borderRadius: 8, fontSize: 13, fontWeight: 600, background: "rgba(124,58,237,0.12)" }}>{t("nav.history")}</a>
            <button onClick={deconnecter} style={{ display: "flex", alignItems: "center", gap: 6, color: "#F87171", background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.25)", borderRadius: 8, padding: "7px 14px", cursor: "pointer", fontSize: 13, fontWeight: 600 }}><LogOut size={14} /> {t("nav.logout")}</button>
          </div>
        </div>
      </nav>

      <div style={{ position: "relative", zIndex: 10, padding: "40px 24px", maxWidth: 900, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 40 }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "6px 16px", borderRadius: 20, background: "rgba(124,58,237,0.12)", border: "1px solid rgba(124,58,237,0.3)", color: "#A78BFA", fontSize: 11, fontWeight: 700, letterSpacing: 2, textTransform: "uppercase", marginBottom: 16 }}>
            <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#A78BFA", display: "inline-block" }} />
            {t("history.badge")}
          </div>
          <h2 style={{ color: "var(--text-primary)", fontSize: "1.9rem", fontWeight: 900, margin: "0 0 8px", letterSpacing: "-0.5px" }}>{t("history.title")}</h2>
          <p style={{ color: "rgba(167,139,250,0.6)", fontSize: 14, margin: 0 }}>{t("history.subtitle")}</p>
        </div>

        {/* Onglets */}
        <div style={{ display: "flex", gap: 8, marginBottom: 28 }}>
          {(["trajets", "paiements"] as const).map(o => (
            <button key={o} onClick={() => setOnglet(o)} style={{ padding: "9px 22px", borderRadius: 10, border: onglet === o ? "none" : "1px solid rgba(124,58,237,0.2)", fontWeight: 700, fontSize: 13, cursor: "pointer", transition: "all 0.2s", background: onglet === o ? "linear-gradient(135deg,#7C3AED,#EC4899)" : "transparent", color: onglet === o ? "white" : "#7C3AED" }}>
              {o === "trajets" ? "Mes trajets" : "Paiements"}
            </button>
          ))}
        </div>

        {chargement ? (
          <p style={{ color: "var(--text-tertiary)", textAlign: "center" }}>{t("history.loading")}</p>
        ) : onglet === "trajets" ? (
          historique.length === 0 ? (
            <div style={{ textAlign: "center", padding: "60px 0", borderRadius: 16, background: "rgba(255,255,255,0.02)", border: "1px solid var(--border-card)" }}>
              <p style={{ color: "var(--text-muted)", fontSize: 16 }}>{t("history.noHistory")}</p>
              <a href="/dashboard-passenger" style={{ display: "inline-block", marginTop: 16, padding: "10px 24px", borderRadius: 10, background: "linear-gradient(135deg,#7C3AED,#EC4899)", color: "var(--text-primary)", textDecoration: "none", fontWeight: 700, fontSize: 14 }}>{t("history.searchCta")}</a>
            </div>
          ) : (
            <div className="trip-grid">
              {historique.map((h, i) => {
                const badge = statutBadge(h.statut);
                return <HistCard key={h.id} h={h} badge={badge} delay={i * 0.05} rateLabel={t("history.rate")} driverLabel={t("history.driver")} />;
              })}
            </div>
          )
        ) : (
          paiements.length === 0 ? (
            <div style={{ textAlign: "center", padding: "60px 0", borderRadius: 16, background: "rgba(255,255,255,0.02)", border: "1px solid var(--border-card)" }}>
              <CreditCard size={40} color="rgba(255,255,255,0.2)" style={{ marginBottom: 12 }} />
              <p style={{ color: "var(--text-muted)", fontSize: 16 }}>Aucun paiement enregistré</p>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {paiements.map(p => (
                <div key={p.id} style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 14, padding: "16px 20px", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                    <div style={{ width: 42, height: 42, borderRadius: 12, background: "rgba(34,197,94,0.15)", border: "1px solid rgba(34,197,94,0.3)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <CheckCircle size={20} color="#22c55e" />
                    </div>
                    <div>
                      <p style={{ color: "var(--text-primary)", fontWeight: 700, fontSize: 14, margin: "0 0 3px" }}>
                        {p.lieu_depart} → {p.destination}
                      </p>
                      <p style={{ color: "rgba(255,255,255,0.4)", fontSize: 12, margin: 0 }}>
                        {new Date(p.created_at).toLocaleDateString("fr-CA", { year: "numeric", month: "long", day: "numeric" })}
                        {" · "}Réf: <span style={{ fontFamily: "monospace", fontSize: 11 }}>{p.stripe_session_id.slice(-12)}</span>
                      </p>
                    </div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <p style={{ fontSize: 20, fontWeight: 900, background: "linear-gradient(135deg,#22c55e,#06b6d4)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", margin: "0 0 3px" }}>{p.montant.toFixed(2)} $</p>
                    <span style={{ background: "rgba(34,197,94,0.15)", color: "#22c55e", border: "1px solid rgba(34,197,94,0.3)", fontSize: 10, fontWeight: 700, padding: "2px 8px", borderRadius: 20, textTransform: "uppercase" }}>Payé</span>
                  </div>
                </div>
              ))}
            </div>
          )
        )}
      </div>

      <style>{`@keyframes auroraFloat { 0%,100% { transform:translateY(0); } 50% { transform:translateY(-20px); } }`}</style>
    </div>
  );
}

function HistCard({ h, badge, delay, rateLabel, driverLabel }: { h: HistoriqueTrajet; badge: { color: string; bg: string; border: string }; delay: number; rateLabel: string; driverLabel: string }) {
  const [hovered, setHovered] = useState(false);
  const peutNoter = h.statut === "confirmé";
  return (
    <div
      onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
      style={{ background: hovered ? "rgba(255,255,255,0.07)" : "rgba(255,255,255,0.03)", backdropFilter: "blur(20px)", borderRadius: 16, padding: 20, border: hovered ? "1px solid rgba(124,58,237,0.35)" : "1px solid rgba(255,255,255,0.07)", boxShadow: hovered ? "0 20px 40px rgba(124,58,237,0.1)" : "0 4px 16px rgba(0,0,0,0.2)", transition: "all 0.3s cubic-bezier(0.23,1,0.32,1)", position: "relative", overflow: "hidden", animationDelay: `${delay}s` }}
    >
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 1, background: hovered ? "linear-gradient(90deg,transparent,#7C3AED,#EC4899,transparent)" : "transparent", transition: "all 0.3s" }} />
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
        <p style={{ color: "var(--text-primary)", fontWeight: 600, fontSize: 15, margin: 0 }}>
          <span style={{ color: "#A78BFA" }}>{h.lieu_depart}</span>
          <span style={{ color: "var(--text-muted)", margin: "0 6px" }}>—</span>
          {h.destination}
        </p>
        <span style={{ background: badge.bg, color: badge.color, border: badge.border, fontSize: 11, fontWeight: 700, padding: "3px 10px", borderRadius: 20, textTransform: "uppercase", letterSpacing: 0.5, flexShrink: 0, marginLeft: 8 }}>{h.statut}</span>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px 16px", marginBottom: peutNoter ? 14 : 0 }}>
        <div>
          <p style={{ color: "var(--text-muted)", fontSize: 10, textTransform: "uppercase", letterSpacing: 1, margin: "0 0 2px" }}>{driverLabel}</p>
          <p style={{ color: "var(--text-secondary)", fontSize: 13, fontWeight: 600, margin: 0 }}>{h.conducteur}</p>
        </div>
        <div>
          <p style={{ color: "var(--text-muted)", fontSize: 10, textTransform: "uppercase", letterSpacing: 1, margin: "0 0 2px" }}>Date</p>
          <p style={{ color: "var(--text-secondary)", fontSize: 13, margin: 0 }}>{new Date(h.date_depart).toLocaleDateString("fr-CA", { weekday: "short", year: "numeric", month: "short", day: "numeric" })}</p>
        </div>
      </div>
      {peutNoter && (
        <a
          href={`/noter?reservation_id=${h.id}&conducteur_id=${h.conducteur_id}&conducteur_nom=${encodeURIComponent(h.conducteur)}`}
          style={{ display: "block", width: "100%", padding: "9px 0", borderRadius: 10, border: "1px solid rgba(245,158,11,0.4)", background: "rgba(245,158,11,0.1)", color: "#f59e0b", fontWeight: 700, fontSize: 13, textAlign: "center", textDecoration: "none", transition: "all 0.2s" }}
        >
          {rateLabel}
        </a>
      )}
    </div>
  );
}
