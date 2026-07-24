"use client";

import { useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useTheme } from "@/contexts/ThemeContext";
import ParticleBackground from "@/components/ParticleBackground";
import AdminSidebar from "@/components/admin/AdminSidebar";
import MobileSidebar from "@/components/admin/MobileSidebar";
import AdminHeader from "@/components/admin/AdminHeader";
import DashboardOverview from "@/components/admin/DashboardOverview";
import UsersTable from "@/components/admin/UsersTable";
import TripsTable from "@/components/admin/TripsTable";
import ReservationsList from "@/components/admin/ReservationsList";
import StatsChart from "@/components/admin/StatsChart";
import VerificationsTable from "@/components/admin/VerificationsTable";
import PaymentsTable from "@/components/admin/PaymentsTable";
import AdminNotifications from "@/components/admin/AdminNotifications";
import SupportTable from "@/components/admin/SupportTable";
import { useAdminData } from "@/hooks/useAdminData";

const GLOBAL_STYLES = `
  @keyframes fadeInUp    { from { opacity:0; transform:translateY(14px); } to { opacity:1; transform:translateY(0); } }
  @keyframes auroraFloat { 0%,100% { transform:translateY(0); } 50% { transform:translateY(-30px); } }
  .sidebar-item { display:flex; align-items:center; gap:12px; padding:11px 16px; border-radius:10px; cursor:pointer; font-size:14px; font-weight:600; transition:all 0.2s ease; color:rgba(255,255,255,0.5); border:1px solid transparent; background:none; width:100%; text-align:left; }
  .sidebar-item:hover  { background:rgba(255,255,255,0.06); color:rgba(255,255,255,0.85); }
  .sidebar-item.active { background:rgba(245,158,11,0.12); color:#FBBF24; border-color:rgba(245,158,11,0.25); }
  .data-row { transition:all 0.15s; }
  .data-row:hover { background:rgba(255,255,255,0.05) !important; border-color:rgba(255,255,255,0.12) !important; }
  .btn-del    { background:rgba(239,68,68,0.1); color:#ef4444; border:1px solid rgba(239,68,68,0.25); border-radius:8px; padding:6px 10px; cursor:pointer; font-size:16px; transition:all 0.15s; }
  .btn-del:hover { background:rgba(239,68,68,0.2); }
  .btn-toggle { border-radius:8px; padding:6px 14px; cursor:pointer; font-size:12px; font-weight:700; border:1px solid transparent; transition:all 0.15s; }
  .main-content { flex:1; display:flex; flex-direction:column; overflow:hidden; }
  @media (max-width:900px) {
    .sidebar-desktop { display:none !important; }
    .mobile-nav-btn  { display:flex !important; }
    .stats-grid      { grid-template-columns:1fr 1fr !important; }
    .content-cols    { flex-direction:column !important; }
  }
  @media (max-width:500px) { .stats-grid { grid-template-columns:1fr !important; } }

  [data-theme="light"] .sidebar-item { color: #6B7280; }
  [data-theme="light"] .sidebar-item:hover { background: rgba(0,0,0,0.04) !important; color: #374151; }
  [data-theme="light"] .sidebar-item.active { background: rgba(59,130,246,0.08) !important; color: #2563EB; border-color: rgba(59,130,246,0.2) !important; }
  [data-theme="light"] .data-row:hover { background: rgba(0,0,0,0.025) !important; border-color: rgba(0,0,0,0.1) !important; }
  [data-theme="light"] .btn-more { border-color: rgba(0,0,0,0.1) !important; background: rgba(0,0,0,0.03) !important; color: #9CA3AF !important; }
  [data-theme="light"] .btn-more:hover { background: rgba(0,0,0,0.07) !important; color: #374151 !important; }
`;

export default function DashboardAdmin() {
  const [onglet, setOnglet] = useState("stats");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { t } = useLanguage();
  const { isDark } = useTheme();

  const {
    users,
    trips,
    reservations,
    message,
    supprimerUser,
    supprimerTrip,
    toggleActif,
    toggleVerification,
    deconnecter,
    monthlyStats,
    paiements,
    adminNotifs,
    tickets,
    chargerDonnees,
  } = useAdminData();

  const STATS = [
    { label: t("admin.kpi.users"),        value: users.length,                                             color: "#22c55e", glow: "rgba(34,197,94,0.4)",   gradient: "linear-gradient(135deg,#22c55e,#16a34a)", icon: "👥", sub: t("admin.kpi.sub.users") },
    { label: t("admin.kpi.trips"),        value: trips.length,                                             color: "#06b6d4", glow: "rgba(6,182,212,0.4)",    gradient: "linear-gradient(135deg,#06b6d4,#3b82f6)", icon: "🚗", sub: null },
    { label: t("admin.kpi.reservations"), value: reservations.length,                                      color: "#a855f7", glow: "rgba(168,85,247,0.4)",   gradient: "linear-gradient(135deg,#a855f7,#7c3aed)", icon: "📋", sub: t("admin.kpi.sub.res") },
    { label: t("admin.kpi.confirmed"),    value: reservations.filter(r => r.statut === "confirmé").length, color: "#f97316", glow: "rgba(249,115,22,0.4)",   gradient: "linear-gradient(135deg,#f59e0b,#f97316)", icon: "✅", sub: null },
  ];

  return (
    <div style={{ minHeight: "100vh", background: isDark ? "#07091A" : "#F3F4F6", display: "flex", fontFamily: "'Inter', sans-serif", overflowX: "hidden" }}>
      <style>{GLOBAL_STYLES}</style>

      {isDark && <ParticleBackground count={70} colors={["124,58,237", "245,158,11"]} />}

      {isDark && (
        <div style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none", overflow: "hidden" }}>
          <div style={{ position: "absolute", width: 600, height: 600, top: -200, left: -150, borderRadius: "50%", background: "radial-gradient(circle,#7C3AED 0%,#4F46E5 50%,transparent 70%)", filter: "blur(100px)", opacity: 0.12 }} />
          <div style={{ position: "absolute", width: 500, height: 500, bottom: -150, right: -100, borderRadius: "50%", background: "radial-gradient(circle,#F59E0B 0%,#f97316 50%,transparent 70%)", filter: "blur(100px)", opacity: 0.08, animation: "auroraFloat 8s ease-in-out infinite" }} />
          <div style={{ position: "absolute", width: 350, height: 350, top: "40%", right: "20%", borderRadius: "50%", background: "radial-gradient(circle,#06b6d4 0%,transparent 70%)", filter: "blur(80px)", opacity: 0.06, animation: "auroraFloat 10s ease-in-out infinite reverse" }} />
        </div>
      )}
      {isDark && <div style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none", backgroundImage: "linear-gradient(rgba(124,58,237,0.03) 1px,transparent 1px),linear-gradient(90deg,rgba(124,58,237,0.03) 1px,transparent 1px)", backgroundSize: "60px 60px" }} />}

      <AdminSidebar onglet={onglet} setOnglet={setOnglet} onDeconnecter={deconnecter} notifCount={adminNotifs.length} />

      {sidebarOpen && (
        <MobileSidebar
          onglet={onglet}
          onNavigate={(id) => { setOnglet(id); setSidebarOpen(false); }}
          onDeconnecter={deconnecter}
          onClose={() => setSidebarOpen(false)}
          notifCount={adminNotifs.length}
        />
      )}

      <div className="main-content" style={{ position: "relative", zIndex: 10 }}>
        <AdminHeader onToggleMobileSidebar={() => setSidebarOpen(prev => !prev)} />

        <div style={{ flex: 1, overflowY: "auto", padding: "28px" }}>
          {message && (
            <div style={{ background: isDark ? "rgba(34,197,94,0.1)" : "rgba(34,197,94,0.08)", border: "1px solid rgba(34,197,94,0.3)", color: isDark ? "#86efac" : "#15803d", padding: "12px 20px", borderRadius: 12, marginBottom: 22, fontSize: 14, textAlign: "center" }}>
              {message}
            </div>
          )}

          {onglet === "stats"         && <DashboardOverview stats={STATS} users={users} trips={trips} reservations={reservations} onSeeAllUsers={() => setOnglet("users")} onSeeAllTrips={() => setOnglet("trips")} onSeeAllReservations={() => setOnglet("reservations")} onSeeAllStats={() => setOnglet("statistiques")} onDeleteUser={supprimerUser} onToggleUser={toggleActif} />}
          {onglet === "users"         && <UsersTable users={users} onDelete={supprimerUser} onToggle={toggleActif} />}
          {onglet === "verifications" && <VerificationsTable users={users} onSetStatut={toggleVerification} />}
          {onglet === "trips"         && <TripsTable trips={trips} onDelete={supprimerTrip} />}
          {onglet === "reservations"  && <ReservationsList reservations={reservations} />}
          {onglet === "statistiques"  && <StatsChart stats={STATS} totalReservations={reservations.length} monthlyStats={monthlyStats} />}
          {onglet === "paiements"     && <PaymentsTable paiements={paiements} />}
          {onglet === "notifications" && <AdminNotifications notifs={adminNotifs} />}
          {onglet === "support"       && <SupportTable tickets={tickets} onRefresh={chargerDonnees} />}
        </div>
      </div>
    </div>
  );
}
