"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Activity, LogOut, Menu, X, Trophy, AlertTriangle } from "lucide-react";
import ParticleBackground from "@/components/ParticleBackground";
import ReportModal from "@/components/ReportModal";
import { KPI_CONFIG, DriverKPICard } from "@/components/driver/DriverKPICard";
import { DriverReservationCard, type Reservation } from "@/components/driver/DriverReservationCard";
import { API_URL, authHeaders } from "@/lib/api";
import { useLanguage } from "@/contexts/LanguageContext";
import { useTheme } from "@/contexts/ThemeContext";

interface User { id: number; nom: string; role: string; }

export default function DriverDashboard() {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [user, setUser]   = useState<User | null>(null);
  const [tripCount, setTripCount] = useState(0);
  const [menuOuvert, setMenuOuvert]   = useState(false);
  const [scrolled, setScrolled]       = useState(false);
  const [reportOpen, setReportOpen]   = useState(false);
  const router = useRouter();
  const { t, lang } = useLanguage();
  const { isDark } = useTheme();

  const NAV_LINKS = [
    { href: "/dashboard-driver", label: lang === "en" ? "Home" : "Accueil" },
    { href: "/mes-trajets",      label: lang === "en" ? "Trips" : "Trajets" },
    { href: "/profil",           label: lang === "en" ? "Settings" : "Paramètres" },
    { href: "/stats",            label: lang === "en" ? "More" : "Plus" },
  ];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (!stored) { router.push("/login"); return; }
    const u: User = JSON.parse(stored);
    if (u.role !== "conducteur") { router.push("/login"); return; }
    setUser(u);

    const h = authHeaders();
    fetch(`${API_URL}/reservations/conducteur/${u.id}`, { headers: authHeaders() })
      .then(r => r.json()).then(d => setReservations(Array.isArray(d) ? d : [])).catch(console.error);

    fetch(`${API_URL}/trips`, { headers: h })
      .then(r => r.json())
      .then(d => { if (Array.isArray(d)) setTripCount(d.filter((t: any) => t.conducteur_id === u.id).length); })
      .catch(() => {});
  }, [router]);

  const contacterPassager = (nom: string) => router.push(`/chat?with=${nom}`);
  const deconnecter = () => { localStorage.removeItem("user"); document.cookie = "mt_role=; path=/; max-age=0; SameSite=Lax"; router.push("/login"); };

  const confirmed = reservations.filter(r => r.statut === "confirmé").length;
  const pending   = reservations.filter(r => r.statut === "en attente").length;
  const rate      = reservations.length > 0 ? Math.round((confirmed / reservations.length) * 100) : 0;

  const KPI_DATA = [
    { value: tripCount,            label: lang === "en" ? "Active trips" : "Trajets actifs",  sub: lang === "en" ? `+${Math.min(tripCount,3)} this week` : `+${Math.min(tripCount,3)} cette semaine` },
    { value: reservations.length,  label: lang === "en" ? "Reservations" : "Réservations",    sub: lang === "en" ? `${pending} pending` : `${pending} en attente` },
    { value: confirmed,            label: lang === "en" ? "Confirmed" : "Confirmées",          sub: lang === "en" ? "Top 5% drivers" : "Top 5% conducteurs" },
    { value: `${rate}%`,           label: lang === "en" ? "Success rate" : "Taux de succès",  sub: `${confirmed}/${reservations.length} ${lang === "en" ? "completed" : "complétées"}` },
  ];

  const pageBg = isDark ? "var(--bg-primary)" : "#F3F4F6";

  const navBg = isDark
    ? scrolled ? "rgba(7,9,26,0.9)" : "rgba(7,9,26,0.4)"
    : scrolled ? "rgba(255,255,255,0.95)" : "rgba(255,255,255,0.7)";

  const navBorder = isDark
    ? scrolled ? "1px solid rgba(34,197,94,0.3)" : "1px solid rgba(34,197,94,0.1)"
    : scrolled ? "1px solid rgba(0,0,0,0.08)" : "1px solid rgba(0,0,0,0.04)";

  const navShadow = scrolled
    ? isDark ? "0 4px 30px rgba(34,197,94,0.1)" : "0 2px 12px rgba(0,0,0,0.06)"
    : "none";

  const pathActive = "/dashboard-driver";

  return (
    <div style={{ minHeight: "100vh", background: pageBg, overflowX: "hidden", fontFamily: "'Inter', sans-serif" }}>
      {reportOpen && <ReportModal onClose={() => setReportOpen(false)} />}
      {isDark && <ParticleBackground colors={["34,197,94", "6,182,212"]} connectionColor="34,197,94" />}

      {isDark && (
        <div style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none", overflow: "hidden" }}>
          <div style={{ position: "absolute", width: 600, height: 600, top: -200, left: -100, borderRadius: "50%", background: "radial-gradient(circle,#22c55e 0%,#059669 50%,transparent 70%)", filter: "blur(80px)", opacity: 0.15 }} />
          <div style={{ position: "absolute", width: 500, height: 500, top: "10%", right: -100, borderRadius: "50%", background: "radial-gradient(circle,#06b6d4 0%,#3b82f6 50%,transparent 70%)", filter: "blur(80px)", opacity: 0.12, animation: "auroraFloat 6s ease-in-out infinite" }} />
        </div>
      )}

      <div style={{ position: "relative", zIndex: 10 }}>
        {/* NAV */}
        <nav style={{ position: "sticky", top: 0, zIndex: 50, background: navBg, backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)", borderBottom: navBorder, boxShadow: navShadow, transition: "all 0.4s" }}>
          <div style={{ maxWidth: 1000, margin: "0 auto", padding: "0 24px", display: "flex", alignItems: "center", justifyContent: "space-between", height: 64 }}>
            {/* Logo */}
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: "linear-gradient(135deg,#7C3AED,#06b6d4)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, color: "white", fontSize: 12 }}>MT</div>
              <span style={{ color: isDark ? "white" : "#111827", fontWeight: 900, fontSize: 18, letterSpacing: "-0.5px" }}>
                Move <span style={{ color: "#7C3AED" }}>Together</span>
              </span>
            </div>

            {/* Links */}
            <div className="nav-desktop" style={{ display: "flex", gap: 0, alignItems: "center" }}>
              {NAV_LINKS.map(l => {
                const isActive = l.href === pathActive;
                return (
                  <a key={l.href} href={l.href} style={{
                    padding: "8px 16px", color: isDark ? (isActive ? "#22c55e" : "rgba(255,255,255,0.88)") : (isActive ? "#7C3AED" : "#6B7280"),
                    fontSize: 14, fontWeight: isActive ? 700 : 500, textDecoration: "none", transition: "color 0.2s",
                    borderBottom: isActive ? `2px solid ${isDark ? "#22c55e" : "#7C3AED"}` : "2px solid transparent",
                    paddingBottom: "6px",
                  }}>
                    {l.label}
                  </a>
                );
              })}
            </div>

            {/* Right actions */}
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <button onClick={() => setReportOpen(true)} style={{ display: "flex", alignItems: "center", gap: 6, padding: "7px 14px", borderRadius: 10, background: isDark ? "rgba(245,158,11,0.1)" : "rgba(245,158,11,0.08)", border: "1px solid rgba(245,158,11,0.25)", color: "#f59e0b", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
                <AlertTriangle size={14} /> {lang === "en" ? "Report" : "Signaler"}
              </button>
              <button onClick={deconnecter} style={{ display: "flex", alignItems: "center", gap: 6, padding: "7px 14px", borderRadius: 10, background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.25)", color: "#ef4444", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
                <LogOut size={14} /> {t("nav.logout")}
              </button>
              <button onClick={() => setMenuOuvert(v => !v)} className="hamburger-btn" style={{ display: "none", width: 36, height: 36, borderRadius: 10, background: isDark ? "rgba(34,197,94,0.12)" : "rgba(124,58,237,0.08)", border: `1px solid ${isDark ? "rgba(34,197,94,0.3)" : "rgba(124,58,237,0.2)"}`, cursor: "pointer", color: isDark ? "#22c55e" : "#7C3AED", alignItems: "center", justifyContent: "center" }}>
                {menuOuvert ? <X size={18} /> : <Menu size={18} />}
              </button>
            </div>
          </div>

          {menuOuvert && (
            <div style={{ borderTop: `1px solid ${isDark ? "rgba(34,197,94,0.1)" : "rgba(0,0,0,0.06)"}`, padding: "12px 24px", display: "flex", flexDirection: "column", gap: 4, background: isDark ? "rgba(7,9,26,0.95)" : "rgba(255,255,255,0.98)" }}>
              {NAV_LINKS.map(l => <a key={l.href} href={l.href} style={{ color: isDark ? "rgba(255,255,255,0.88)" : "#374151", padding: "10px 0", borderBottom: `1px solid ${isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.05)"}`, fontSize: 15, textDecoration: "none", fontWeight: 500 }}>{l.label}</a>)}
            </div>
          )}
        </nav>

        {/* HERO */}
        <div style={{ maxWidth: 1000, margin: "0 auto", padding: "48px 24px 32px" }}>
          {/* Badges */}
          <div style={{ display: "flex", gap: 10, marginBottom: 28, flexWrap: "wrap" }}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "7px 16px", borderRadius: 24, background: isDark ? "rgba(34,197,94,0.15)" : "linear-gradient(135deg,#22c55e,#10b981)", color: isDark ? "#22c55e" : "white", fontSize: 12, fontWeight: 800, letterSpacing: 1.5, textTransform: "uppercase", boxShadow: "0 4px 14px rgba(34,197,94,0.3)" }}>
              ✦ {t("driver.badge")}
            </span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "7px 16px", borderRadius: 24, background: isDark ? "rgba(245,158,11,0.12)" : "#FFFBEB", border: "1px solid rgba(245,158,11,0.3)", color: "#d97706", fontSize: 12, fontWeight: 700 }}>
              <Trophy size={12} /> {lang === "en" ? "Premium Status" : "Statut Premium"}
            </span>
          </div>

          {/* Greeting */}
          <h1 style={{ fontSize: "clamp(2.4rem,5vw,3.6rem)", fontWeight: 900, margin: "0 0 12px", letterSpacing: "-1.5px", lineHeight: 1.1, color: isDark ? "white" : "#111827" }}>
            {lang === "en" ? "Hello, " : "Bonjour, "}
            <span style={{ background: "linear-gradient(135deg,#7C3AED,#a855f7)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>
              {user?.nom?.split(" ")[0] || "..."}
            </span>
          </h1>
          <p style={{ color: isDark ? "rgba(255,255,255,0.5)" : "#6B7280", fontSize: 16, margin: "0 0 40px", display: "flex", alignItems: "center", gap: 8 }}>
            <Activity size={16} color={isDark ? "#22c55e" : "#7C3AED"} />
            {lang === "en" ? "Manage your trips with performance and style" : "Gérez vos trajets avec performance et élégance"}
          </p>

          {/* KPI Grid */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: 16, marginBottom: 48 }}>
            {KPI_CONFIG.map((config, i) => (
              <DriverKPICard
                key={i}
                config={config}
                value={KPI_DATA[i].value}
                label={KPI_DATA[i].label}
                sub={KPI_DATA[i].sub}
                isDark={isDark}
              />
            ))}
          </div>

          {/* Reservations */}
          <div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
              <div>
                <h2 style={{ color: isDark ? "white" : "#111827", fontSize: 20, fontWeight: 800, margin: 0 }}>{t("driver.recentRes")}</h2>
                <p style={{ color: isDark ? "rgba(255,255,255,0.4)" : "#6B7280", fontSize: 13, margin: "4px 0 0" }}>
                  {reservations.length} {reservations.length > 1 ? t("driver.resCountN") : t("driver.resCount1")}
                </p>
              </div>
              <a href="/reservations" style={{ padding: "8px 16px", borderRadius: 10, background: isDark ? "rgba(34,197,94,0.12)" : "rgba(124,58,237,0.08)", border: `1px solid ${isDark ? "rgba(34,197,94,0.3)" : "rgba(124,58,237,0.2)"}`, color: isDark ? "#22c55e" : "#7C3AED", fontSize: 13, fontWeight: 600, textDecoration: "none" }}>
                {t("nav.seeAll")} →
              </a>
            </div>

            {reservations.length === 0 ? (
              <div style={{ textAlign: "center", padding: "60px 0", borderRadius: 20, background: isDark ? "rgba(255,255,255,0.02)" : "#FFFFFF", border: `1px solid ${isDark ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.07)"}`, boxShadow: isDark ? "none" : "0 2px 8px rgba(0,0,0,0.04)" }}>
                <p style={{ color: isDark ? "rgba(255,255,255,0.3)" : "#9CA3AF", fontSize: 15 }}>{t("driver.noRes")}</p>
                <a href="/publier" style={{ display: "inline-block", marginTop: 16, padding: "10px 24px", borderRadius: 12, background: "linear-gradient(135deg,#22c55e,#16a34a)", color: "white", textDecoration: "none", fontWeight: 700, fontSize: 14 }}>
                  {t("driver.publishCta")}
                </a>
              </div>
            ) : (
              reservations.map(r => <DriverReservationCard key={r.id} r={r} onContact={contacterPassager} isDark={isDark} />)
            )}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes auroraFloat { 0%,100% { transform:translateY(0) scale(1); } 50% { transform:translateY(-30px) scale(1.05); } }
        @media (max-width:768px) {
          .nav-desktop { display:none !important; }
          .hamburger-btn { display:flex !important; }
        }
      `}</style>
    </div>
  );
}
