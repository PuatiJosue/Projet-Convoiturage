"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { ClipboardList, CheckCircle, XCircle, Ban, DollarSign, Users } from "lucide-react";
import ParticleBackground from "@/components/ParticleBackground";
import AnimatedNumber from "@/components/AnimatedNumber";
import { API_URL, authHeaders } from "@/lib/api";
import { useLanguage } from "@/contexts/LanguageContext";
import type { ComponentType } from "react";

interface StatsPassager {
  total_reservations: number;
  confirmees: number;
  refusees: number;
  annulees: number;
  total_depenses: number;
  conducteurs_differents: number;
}
interface User { id: number; nom: string; role: string; }

export default function StatsPassager() {
  const [stats, setStats] = useState<StatsPassager | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [chargement, setChargement] = useState(true);
  const router = useRouter();
  const { t, lang } = useLanguage();

  useEffect(() => {
    const u: User = JSON.parse(localStorage.getItem("user") || "null");
    if (!u || u.role !== "passager") { router.push("/login"); return; }
    setUser(u);
    fetch(`${API_URL}/stats/passager/${u.id}`, { headers: authHeaders() })
      .then(res => res.json())
      .then(data => { setStats(data); setChargement(false); })
      .catch(err => { console.error(err); setChargement(false); });
  }, [router]);

  const deconnecter = () => { localStorage.removeItem("user"); localStorage.removeItem("token"); document.cookie = "mt_role=; path=/; max-age=0; SameSite=Lax"; router.push("/login"); };

  const kpis = stats ? [
    {
      label: lang === "en" ? "Total reservations" : "Total réservations",
      value: stats.total_reservations, suffix: "",
      gradient: "linear-gradient(135deg,#a855f7,#7c3aed)", glow: "rgba(168,85,247,0.5)", accent: "#C084FC", icon: ClipboardList,
    },
    {
      label: lang === "en" ? "Confirmed" : "Confirmées",
      value: stats.confirmees, suffix: "",
      gradient: "linear-gradient(135deg,#22c55e,#16a34a)", glow: "rgba(34,197,94,0.5)", accent: "#34D399", icon: CheckCircle,
    },
    {
      label: lang === "en" ? "Refused" : "Refusées",
      value: stats.refusees, suffix: "",
      gradient: "linear-gradient(135deg,#ef4444,#dc2626)", glow: "rgba(239,68,68,0.5)", accent: "#F87171", icon: XCircle,
    },
    {
      label: lang === "en" ? "Cancelled" : "Annulées",
      value: stats.annulees, suffix: "",
      gradient: "linear-gradient(135deg,#f59e0b,#f97316)", glow: "rgba(245,158,11,0.5)", accent: "#FCD34D", icon: Ban,
    },
    {
      label: lang === "en" ? "Total spent" : "Total dépensé",
      value: Math.round(Number(stats.total_depenses || 0)), suffix: " $",
      gradient: "linear-gradient(135deg,#06b6d4,#3b82f6)", glow: "rgba(6,182,212,0.5)", accent: "#67E8F9", icon: DollarSign,
    },
    {
      label: lang === "en" ? "Drivers used" : "Conducteurs différents",
      value: stats.conducteurs_differents, suffix: "",
      gradient: "linear-gradient(135deg,#ec4899,#8b5cf6)", glow: "rgba(236,72,153,0.5)", accent: "#F9A8D4", icon: Users,
    },
  ] : [];

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg-primary)", fontFamily: "'Inter', sans-serif", overflowX: "hidden" }}>
      <ParticleBackground colors={["124,58,237", "236,72,153"]} />
      <div style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none", overflow: "hidden" }}>
        <div style={{ position: "absolute", width: 500, height: 500, top: -150, right: -100, borderRadius: "50%", background: "radial-gradient(circle,#7C3AED 0%,#4F46E5 50%,transparent 70%)", filter: "blur(80px)", opacity: 0.15 }} />
        <div style={{ position: "absolute", width: 400, height: 400, bottom: -100, left: -50, borderRadius: "50%", background: "radial-gradient(circle,#EC4899 0%,#8B5CF6 50%,transparent 70%)", filter: "blur(80px)", opacity: 0.1, animation: "auroraFloat 6s ease-in-out infinite" }} />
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
            <a href="/historique" style={{ color: "var(--text-secondary)", textDecoration: "none", padding: "7px 12px", borderRadius: 8, fontSize: 13 }}>{t("nav.history")}</a>
            <a href="/stats/passager" style={{ color: "#A78BFA", textDecoration: "none", padding: "7px 12px", borderRadius: 8, fontSize: 13, fontWeight: 600, background: "rgba(124,58,237,0.12)" }}>
              {lang === "en" ? "My Stats" : "Mes stats"}
            </a>
            <button onClick={deconnecter} style={{ color: "#F87171", background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.25)", borderRadius: 8, padding: "7px 14px", cursor: "pointer", fontSize: 13, fontWeight: 600 }}>🚪 {t("nav.logout")}</button>
          </div>
        </div>
      </nav>

      <div style={{ position: "relative", zIndex: 10, padding: "40px 24px", maxWidth: 900, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 48 }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "6px 16px", borderRadius: 20, background: "rgba(124,58,237,0.12)", border: "1px solid rgba(124,58,237,0.3)", color: "#A78BFA", fontSize: 11, fontWeight: 700, letterSpacing: 2, textTransform: "uppercase", marginBottom: 16 }}>
            <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#A78BFA", boxShadow: "0 0 6px #A78BFA", display: "inline-block" }} />
            {lang === "en" ? "Passenger" : "Passager"}
          </div>
          <h2 style={{ color: "var(--text-primary)", fontSize: "1.9rem", fontWeight: 900, margin: "0 0 8px", letterSpacing: "-0.5px" }}>
            {lang === "en" ? "My Statistics" : "Mes Statistiques"}
          </h2>
          <p style={{ color: "rgba(167,139,250,0.6)", fontSize: 14, margin: 0 }}>
            {lang === "en" ? `Hello ${user?.nom}, here's your travel overview` : `Bonjour ${user?.nom}, voici votre bilan de voyages`}
          </p>
        </div>

        {chargement ? (
          <p style={{ color: "var(--text-tertiary)", textAlign: "center" }}>
            {lang === "en" ? "Loading..." : "Chargement..."}
          </p>
        ) : (
          <>
            <div className="kpi-grid" style={{ marginBottom: 40 }}>
              {kpis.map((kpi, i) => <KPICard key={i} kpi={kpi} />)}
            </div>

            {stats && stats.total_reservations > 0 && (
              <div style={{ background: "var(--bg-card)", backdropFilter: "blur(20px)", borderRadius: 18, padding: "24px 28px", border: "1px solid rgba(124,58,237,0.15)", marginBottom: 24 }}>
                <p style={{ color: "#A78BFA", fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: 2, marginBottom: 16 }}>
                  {lang === "en" ? "Reservation breakdown" : "Répartition des réservations"}
                </p>
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  {[
                    { label: lang === "en" ? "Confirmed" : "Confirmées", value: stats.confirmees, color: "#22c55e" },
                    { label: lang === "en" ? "Pending" : "En attente", value: stats.total_reservations - stats.confirmees - stats.refusees - stats.annulees, color: "#F59E0B" },
                    { label: lang === "en" ? "Refused" : "Refusées", value: stats.refusees, color: "#ef4444" },
                    { label: lang === "en" ? "Cancelled" : "Annulées", value: stats.annulees, color: "#6b7280" },
                  ].map(row => {
                    const pct = Math.round((row.value / stats.total_reservations) * 100);
                    return (
                      <div key={row.label}>
                        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                          <span style={{ color: "var(--text-tertiary)", fontSize: 13 }}>{row.label}</span>
                          <span style={{ color: row.color, fontSize: 13, fontWeight: 700 }}>{row.value} ({pct}%)</span>
                        </div>
                        <div style={{ height: 6, borderRadius: 4, background: "rgba(255,255,255,0.06)", overflow: "hidden" }}>
                          <div style={{ width: `${pct}%`, height: "100%", borderRadius: 4, background: row.color, transition: "width 1s ease" }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </>
        )}

        <div style={{ textAlign: "center", marginTop: 8 }}>
          <a href="/dashboard-passenger" style={{ color: "var(--text-muted)", fontSize: 13, textDecoration: "none" }}>
            ← {lang === "en" ? "Back to dashboard" : "Retour au tableau de bord"}
          </a>
        </div>
      </div>

      <style>{`@keyframes auroraFloat { 0%,100% { transform:translateY(0); } 50% { transform:translateY(-20px); } }`}</style>
    </div>
  );
}

function KPICard({ kpi }: { kpi: { label: string; value: number; suffix: string; gradient: string; glow: string; accent: string; icon: ComponentType<{ size?: number; color?: string; strokeWidth?: number }> } }) {
  const [hovered, setHovered] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const ref = useRef<HTMLDivElement>(null);

  return (
    <div ref={ref} style={{ perspective: "1000px" }}
      onMouseEnter={() => setHovered(true)}
      onMouseMove={(e) => { if (!ref.current) return; const rect = ref.current.getBoundingClientRect(); setTilt({ x: ((e.clientX - rect.left) / rect.width - 0.5) * 20, y: -((e.clientY - rect.top) / rect.height - 0.5) * 20 }); }}
      onMouseLeave={() => { setHovered(false); setTilt({ x: 0, y: 0 }); }}
    >
      <div style={{ borderRadius: 16, padding: 24, position: "relative", cursor: "default", transform: `rotateX(${tilt.y}deg) rotateY(${tilt.x}deg) scale(${hovered ? 1.05 : 1})`, transformStyle: "preserve-3d", background: "var(--bg-card)", backdropFilter: "blur(20px)", border: `1px solid rgba(255,255,255,${hovered ? 0.15 : 0.07})`, boxShadow: hovered ? `0 25px 60px ${kpi.glow}, inset 0 1px 0 rgba(255,255,255,0.1)` : "0 8px 32px rgba(0,0,0,0.3)", transition: "all 0.3s cubic-bezier(0.23,1,0.32,1)" }}>
        <div style={{ width: 48, height: 48, borderRadius: 12, background: kpi.gradient, boxShadow: `0 4px 16px ${kpi.glow}`, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 16 }}>
          <kpi.icon size={22} color="white" strokeWidth={2} />
        </div>
        <div style={{ fontSize: 44, fontWeight: 900, color: kpi.accent, textShadow: `0 0 30px ${kpi.glow}`, lineHeight: 1 }}>
          <AnimatedNumber target={kpi.value} suffix={kpi.suffix} />
        </div>
        <div style={{ color: "var(--text-tertiary)", fontSize: 13, fontWeight: 500, marginTop: 6 }}>{kpi.label}</div>
        <div style={{ position: "absolute", bottom: 0, left: 24, right: 24, height: 1, background: `linear-gradient(90deg,transparent,${kpi.glow},transparent)` }} />
      </div>
    </div>
  );
}
