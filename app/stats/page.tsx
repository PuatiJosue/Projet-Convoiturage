"use client";

import { useEffect, useState, useRef, type ComponentType } from "react";
import { useRouter } from "next/navigation";
import { LogOut, Car, CalendarCheck, Users, DollarSign } from "lucide-react";
import ParticleBackground from "@/components/ParticleBackground";
import AnimatedNumber from "@/components/AnimatedNumber";
import { API_URL, authHeaders } from "@/lib/api";
import { useLanguage } from "@/contexts/LanguageContext";

interface Stats { total_trajets: number; revenus_totaux: number; total_reservations: number; total_passagers: number; }
interface User { id: number; nom: string; role: string; }

export default function StatsConducteur() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [chargement, setChargement] = useState(true);
  const router = useRouter();
  const { t } = useLanguage();

  useEffect(() => {
    const u: User = JSON.parse(localStorage.getItem("user") || "null");
    if (!u || u.role !== "conducteur") { router.push("/login"); return; }
    setUser(u);
    fetch(`${API_URL}/stats/conducteur/${u.id}`, { headers: authHeaders() })
      .then((res) => res.json()).then((data) => { setStats(data); setChargement(false); })
      .catch((err) => { console.error(err); setChargement(false); });
  }, [router]);

  const deconnecter = () => { localStorage.removeItem("user"); document.cookie = "mt_role=; path=/; max-age=0; SameSite=Lax"; router.push("/login"); };

  const kpis = stats ? [
    { label: t("stats.kpi.trips"),        value: stats.total_trajets,                               suffix: "", gradient: "linear-gradient(135deg,#22c55e,#16a34a)", glow: "rgba(34,197,94,0.5)",   accent: "#34D399", icon: Car },
    { label: t("stats.kpi.reservations"), value: stats.total_reservations,                          suffix: "", gradient: "linear-gradient(135deg,#a855f7,#7c3aed)", glow: "rgba(168,85,247,0.5)", accent: "#C084FC", icon: CalendarCheck },
    { label: t("stats.kpi.passengers"),   value: stats.total_passagers,                             suffix: "", gradient: "linear-gradient(135deg,#06b6d4,#3b82f6)", glow: "rgba(6,182,212,0.5)",  accent: "#67E8F9", icon: Users },
    { label: t("stats.kpi.revenue"),      value: Math.round(Number(stats.revenus_totaux || 0)),     suffix: " $", gradient: "linear-gradient(135deg,#f59e0b,#f97316)", glow: "rgba(245,158,11,0.5)", accent: "#FCD34D", icon: DollarSign },
  ] : [];

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg-primary)", fontFamily: "'Inter', sans-serif", overflowX: "hidden" }}>
      <ParticleBackground colors={["34,197,94", "6,182,212"]} connectionColor="34,197,94" />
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
          <div className="page-nav-links">
            {[
              { href: "/dashboard-driver", label: t("nav.dashboard") },
              { href: "/publier", label: t("nav.publish") },
              { href: "/mes-trajets", label: t("nav.myTrips") },
            ].map(l => (
              <a key={l.href} href={l.href} style={{ color: "var(--text-secondary)", textDecoration: "none", padding: "7px 12px", borderRadius: 8, fontSize: 13 }}>{l.label}</a>
            ))}
            <a href="/stats" style={{ color: "#22c55e", textDecoration: "none", padding: "7px 12px", borderRadius: 8, fontSize: 13, fontWeight: 600, background: "rgba(34,197,94,0.1)" }}>{t("nav.stats")}</a>
            <button onClick={deconnecter} style={{ display: "flex", alignItems: "center", gap: 6, color: "#F87171", background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.25)", borderRadius: 8, padding: "7px 14px", cursor: "pointer", fontSize: 13, fontWeight: 600 }}><LogOut size={14} /> {t("nav.logout")}</button>
          </div>
        </div>
      </nav>

      <div style={{ position: "relative", zIndex: 10, padding: "40px 24px", maxWidth: 900, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 48 }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "6px 16px", borderRadius: 20, background: "rgba(34,197,94,0.12)", border: "1px solid rgba(34,197,94,0.3)", color: "#22c55e", fontSize: 11, fontWeight: 700, letterSpacing: 2, textTransform: "uppercase", marginBottom: 16 }}>
            <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#22c55e", boxShadow: "0 0 6px #22c55e", display: "inline-block" }} />
            {t("driver.badge")}
          </div>
          <h2 style={{ color: "var(--text-primary)", fontSize: "1.9rem", fontWeight: 900, margin: "0 0 8px", letterSpacing: "-0.5px" }}>{t("stats.title")}</h2>
          <p style={{ color: "rgba(34,197,94,0.6)", fontSize: 14, margin: 0 }}>{t("stats.hello")} {user?.nom} {t("stats.subtitleSuffix")}</p>
        </div>

        {chargement ? (
          <p style={{ color: "var(--text-tertiary)", textAlign: "center" }}>{t("stats.loading")}</p>
        ) : (
          <div className="kpi-grid" style={{ marginBottom: 40 }}>
            {kpis.map((kpi, i) => <KPICard key={i} kpi={kpi} />)}
          </div>
        )}

        <div style={{ background: "rgba(245,158,11,0.05)", border: "1px solid rgba(245,158,11,0.2)", borderRadius: 14, padding: "16px 20px", textAlign: "center" }}>
          <p style={{ color: "var(--text-tertiary)", fontSize: 13, margin: 0 }}>{t("stats.revenueNote")}</p>
        </div>
      </div>

      <style>{`@keyframes auroraFloat { 0%,100% { transform:translateY(0) scale(1); } 50% { transform:translateY(-30px) scale(1.05); } }`}</style>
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
        <div style={{ width: 48, height: 48, borderRadius: 12, background: kpi.gradient, boxShadow: `0 8px 24px ${kpi.glow}`, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 16 }}><kpi.icon size={22} color="white" strokeWidth={2.5} /></div>
        <div style={{ fontSize: 44, fontWeight: 900, color: kpi.accent, textShadow: `0 0 30px ${kpi.glow}`, lineHeight: 1 }}>
          <AnimatedNumber target={kpi.value} suffix={kpi.suffix} />
        </div>
        <div style={{ color: "var(--text-tertiary)", fontSize: 13, fontWeight: 500, marginTop: 6 }}>{kpi.label}</div>
        <div style={{ position: "absolute", bottom: 0, left: 24, right: 24, height: 1, background: `linear-gradient(90deg,transparent,${kpi.glow},transparent)` }} />
      </div>
    </div>
  );
}
