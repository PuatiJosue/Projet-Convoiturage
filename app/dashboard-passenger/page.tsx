"use client";

/**
 * PassengerDashboard — Page principale du tableau de bord passager
 *
 * Comme pour l'admin, ce fichier est un orchestrateur léger (~80 lignes).
 * Il gère uniquement l'état visuel (scroll, hero visible, notifications ouvertes)
 * et délègue toute la logique métier au hook usePassengerData.
 */

import { useEffect, useState } from "react";
import ParticleBackground from "@/components/ParticleBackground";
import { useTheme } from "@/contexts/ThemeContext";
import PassengerNav from "@/components/passenger/PassengerNav";
import ReportModal from "@/components/ReportModal";
import PassengerHero from "@/components/passenger/PassengerHero";
import PassengerKPICard from "@/components/passenger/PassengerKPICard";
import TripGrid from "@/components/passenger/TripGrid";
import NotificationPanel from "@/components/passenger/NotificationPanel";
import { usePassengerData } from "@/hooks/usePassengerData";

export default function PassengerDashboard() {
  const [notifOuvert, setNotifOuvert] = useState(false);
  const [mobileOpen, setMobileOpen]   = useState(false);
  const [scrolled, setScrolled]       = useState(false);
  const [heroVisible, setHeroVisible] = useState(false);
  const [activeNav, setActiveNav]     = useState("/dashboard-passenger");
  const [reportOpen, setReportOpen]   = useState(false);
  const { isDark } = useTheme();

  // Toutes les données et actions métier viennent du hook
  const { user, tripsFiltres, recherche, rechercherTrajets, prixMax, changerPrixMax, message, messageOk, notifications, nonLues, kpis, reserver, marquerLues, deconnecter } = usePassengerData();

  useEffect(() => {
    // Délai de 100ms avant d'afficher le hero pour laisser le DOM se monter (flicker prevention)
    setTimeout(() => setHeroVisible(true), 100);
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    // Nettoyage de l'écouteur à la destruction du composant pour éviter les fuites mémoire
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Ouvre/ferme le panneau de notifications et marque les non-lues à l'ouverture
  const handleToggleNotif = () => {
    setNotifOuvert(v => !v);
    if (!notifOuvert) marquerLues();
  };

  return (
    <div style={{ minHeight: "100vh", background: isDark ? "var(--bg-primary)" : "#F3F4F6", overflowX: "hidden", fontFamily: "'Inter', sans-serif" }}>
      {reportOpen && <ReportModal onClose={() => setReportOpen(false)} />}
      {isDark && <ParticleBackground count={70} />}

      {isDark && (
        <div style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none", overflow: "hidden" }}>
          <div style={{ position: "absolute", width: 600, height: 600, top: -200, left: -100, borderRadius: "50%", background: "radial-gradient(circle,#7C3AED 0%,#4F46E5 50%,transparent 70%)", filter: "blur(80px)", opacity: 0.2 }} />
          <div style={{ position: "absolute", width: 500, height: 500, top: "10%", right: -100, borderRadius: "50%", background: "radial-gradient(circle,#EC4899 0%,#8B5CF6 50%,transparent 70%)", filter: "blur(80px)", opacity: 0.15, animation: "auroraFloat 6s ease-in-out infinite" }} />
          <div style={{ position: "absolute", width: 700, height: 400, bottom: "10%", left: "20%", borderRadius: "50%", background: "radial-gradient(circle,#06B6D4 0%,#3B82F6 50%,transparent 70%)", filter: "blur(80px)", opacity: 0.1, animation: "auroraFloat 8s ease-in-out infinite reverse" }} />
        </div>
      )}
      {isDark && <div style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none", backgroundImage: "linear-gradient(rgba(124,58,237,0.04) 1px,transparent 1px),linear-gradient(90deg,rgba(124,58,237,0.04) 1px,transparent 1px)", backgroundSize: "60px 60px" }} />}

      {/* Contenu principal au-dessus de l'arrière-plan (zIndex:10) */}
      <div style={{ position: "relative", zIndex: 10 }}>
        {/* Barre de navigation : change d'apparence selon scrolled, affiche le badge nonLues */}
        <PassengerNav
          scrolled={scrolled}
          mobileOpen={mobileOpen}
          activeNav={activeNav}
          nonLues={nonLues}
          onToggleNotif={handleToggleNotif}
          onDeconnecter={deconnecter}
          onToggleMobile={() => setMobileOpen(v => !v)}
          onNavClick={setActiveNav}
          onReport={() => setReportOpen(true)}
        />

        {/* Panneau de notifications en dropdown fixe — affiché conditionnellement */}
        {notifOuvert && <NotificationPanel notifications={notifications} />}

        {/* Section hero avec message de bienvenue — s'anime à l'entrée via heroVisible */}
        <PassengerHero heroVisible={heroVisible} userName={user?.nom} />

        <main style={{ maxWidth: 1280, margin: "0 auto", padding: "0 24px 80px" }}>
          {/* Grille de KPIs responsive (auto-fit) : s'adapte automatiquement au nombre de colonnes */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: 20, marginBottom: 48 }}>
            {kpis.map((kpi, i) => <PassengerKPICard key={i} kpi={kpi} />)}
          </div>

          {/* Barre de recherche + liste des trajets disponibles avec bouton de réservation */}
          <TripGrid
            tripsFiltres={tripsFiltres}
            recherche={recherche}
            onSearch={rechercherTrajets}
            prixMax={prixMax}
            onPrixMax={changerPrixMax}
            onReserve={reserver}
            message={message}
            messageOk={messageOk}
          />
        </main>
      </div>

      <style>{`
        @keyframes auroraFloat { 0%,100% { transform:translateY(0) scale(1); } 50% { transform:translateY(-30px) scale(1.05); } }
        input::placeholder { color:rgba(255,255,255,0.3); }
        @media (max-width:768px) {
          .nav-desktop   { display:none !important; }
          .hamburger-btn { display:flex !important; }
        }
      `}</style>
    </div>
  );
}