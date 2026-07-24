"use client";

import { Bar, CartesianGrid, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { MoreVertical, Car, ArrowRight, UserX, UserCheck, Trash2 } from "lucide-react";
import { MONTHLY_DATA, MONTHLY_DATA_EN } from "@/lib/admin/constants";
import { BadgeRole, BadgeStatut } from "@/lib/admin/badges";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAdminTheme } from "@/hooks/useAdminTheme";
import { useState, useEffect, useRef } from "react";
import KPICard, { type KPIStat } from "@/components/admin/KPICard";
import type { Reservation, Trip, User } from "@/lib/admin/types";

interface Props {
  stats: KPIStat[];
  users: User[];
  trips: Trip[];
  reservations: Reservation[];
  onSeeAllUsers: () => void;
  onSeeAllTrips: () => void;
  onSeeAllReservations: () => void;
  onSeeAllStats: () => void;
  onDeleteUser: (id: number) => void;
  onToggleUser: (id: number, actif: boolean) => void;
}

export default function DashboardOverview({ stats, users, trips, reservations, onSeeAllUsers, onSeeAllTrips, onSeeAllReservations, onSeeAllStats, onDeleteUser, onToggleUser }: Props) {
  const { t, lang } = useLanguage();
  const { isDark, card, text, border, divider } = useAdminTheme();
  const [openMenu, setOpenMenu] = useState<number | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const data = lang === "en" ? MONTHLY_DATA_EN : MONTHLY_DATA;
  const tickColor  = isDark ? "rgba(255,255,255,0.4)" : "#9CA3AF";
  const gridColor  = isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.06)";

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setOpenMenu(null);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const accentLine = (color: string) => isDark
    ? <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 1, background: `linear-gradient(90deg,transparent,${color},transparent)` }} />
    : null;

  return (
    <div style={{ animation: "fadeInUp 0.4s ease forwards" }}>
      <div className="stats-grid" style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16, marginBottom: 28 }}>
        {stats.map((s, i) => <KPICard key={i} s={s} />)}
      </div>

      <div className="content-cols" style={{ display: "flex", gap: 20 }}>
        {/* Left column */}
        <div style={{ flex: "1 1 55%" }}>

          {/* Recent users */}
          <div style={{ ...card, borderRadius: 16, padding: "20px", marginBottom: 20, position: "relative", overflow: "hidden" }}>
            {accentLine("rgba(34,197,94,0.4)")}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
              <h2 style={{ color: text.primary, fontSize: 16, fontWeight: 700, margin: 0 }}>{t("admin.recentUsers")}</h2>
              <button onClick={onSeeAllUsers} style={{ background: "linear-gradient(135deg,#22c55e,#16a34a)", color: "white", border: "none", borderRadius: 8, padding: "6px 14px", fontSize: 13, fontWeight: 700, cursor: "pointer" }}>{t("nav.seeAll")}</button>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr auto", gap: "10px 16px", alignItems: "center", paddingBottom: 10, borderBottom: divider, marginBottom: 10 }}>
              {[t("admin.col.name"), t("admin.col.email"), t("admin.col.role"), ""].map((h, i) => (
                <p key={i} style={{ color: text.muted, fontSize: 11, fontWeight: 700, margin: 0, textTransform: "uppercase", letterSpacing: "0.8px" }}>{h}</p>
              ))}
            </div>
            {users.slice(0, 5).map(u => (
              <div key={u.id} className="data-row" style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr auto", gap: "10px 16px", alignItems: "center", padding: "10px 6px", borderRadius: 8, borderBottom: divider }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <div style={{ width: 32, height: 32, borderRadius: "50%", background: "linear-gradient(135deg,#22c55e,#06b6d4)", display: "flex", alignItems: "center", justifyContent: "center", color: "white", fontWeight: 700, fontSize: 13, flexShrink: 0, overflow: "hidden" }}>
                    {u.photo_url
                      ? <img src={u.photo_url} alt={u.nom} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                      : u.nom.charAt(0).toUpperCase()}
                  </div>
                  <p style={{ color: text.primary, fontSize: 13, fontWeight: 600, margin: 0 }}>{u.nom}</p>
                </div>
                <p style={{ color: text.tertiary, fontSize: 12, margin: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{u.email}</p>
                <div><BadgeRole role={u.role} /></div>
                {u.role !== "admin" ? (
                  <div style={{ position: "relative" }} ref={openMenu === u.id ? menuRef : null}>
                    <button className="btn-more" title="Actions" onClick={() => setOpenMenu(openMenu === u.id ? null : u.id)}>
                      <MoreVertical size={16} />
                    </button>
                    {openMenu === u.id && (
                      <div style={{ position: "absolute", right: 0, top: "calc(100% + 6px)", zIndex: 200, background: isDark ? "rgba(15,17,35,0.98)" : "#FFFFFF", border: `1px solid ${isDark ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.1)"}`, borderRadius: 10, padding: "6px", minWidth: 170, boxShadow: isDark ? "0 12px 40px rgba(0,0,0,0.5)" : "0 8px 24px rgba(0,0,0,0.12)", backdropFilter: isDark ? "blur(20px)" : "none" }}>
                        <button
                          onClick={() => { onToggleUser(u.id, u.actif); setOpenMenu(null); }}
                          style={{ display: "flex", alignItems: "center", gap: 8, width: "100%", padding: "8px 12px", borderRadius: 7, border: "none", background: "none", cursor: "pointer", fontSize: 13, fontWeight: 600, color: u.actif ? "#f59e0b" : "#22c55e", textAlign: "left" }}
                          onMouseEnter={e => (e.currentTarget.style.background = isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.04)")}
                          onMouseLeave={e => (e.currentTarget.style.background = "none")}
                        >
                          {u.actif ? <UserX size={14} /> : <UserCheck size={14} />}
                          {u.actif ? t("admin.disableBtn") : t("admin.enableBtn")}
                        </button>
                        <div style={{ height: 1, background: isDark ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.07)", margin: "4px 0" }} />
                        <button
                          onClick={() => { onDeleteUser(u.id); setOpenMenu(null); }}
                          style={{ display: "flex", alignItems: "center", gap: 8, width: "100%", padding: "8px 12px", borderRadius: 7, border: "none", background: "none", cursor: "pointer", fontSize: 13, fontWeight: 600, color: "#f87171", textAlign: "left" }}
                          onMouseEnter={e => (e.currentTarget.style.background = "rgba(239,68,68,0.1)")}
                          onMouseLeave={e => (e.currentTarget.style.background = "none")}
                        >
                          <Trash2 size={14} />
                          {t("admin.deleteUser")}
                        </button>
                      </div>
                    )}
                  </div>
                ) : <span />}
              </div>
            ))}
          </div>

          {/* Recent reservations */}
          <div style={{ ...card, borderRadius: 16, padding: "20px", position: "relative", overflow: "hidden" }}>
            {accentLine("rgba(168,85,247,0.4)")}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <h2 style={{ color: text.primary, fontSize: 16, fontWeight: 700, margin: 0 }}>{t("admin.recentReservations")}</h2>
              <button onClick={onSeeAllReservations} style={{ background: "none", color: "#a855f7", border: "none", fontSize: 13, fontWeight: 700, cursor: "pointer" }}>{t("nav.seeAll")} →</button>
            </div>
            {reservations.slice(0, 4).map(r => (
              <div key={r.id} className="data-row" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 8px", borderRadius: 8, borderBottom: divider }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <div style={{ width: 32, height: 32, borderRadius: "50%", background: "rgba(168,85,247,0.2)", display: "flex", alignItems: "center", justifyContent: "center", color: "#a855f7", fontWeight: 700, fontSize: 13 }}>
                    {r.passager.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p style={{ color: text.primary, fontSize: 13, fontWeight: 600, margin: 0 }}>{r.passager}</p>
                    <p style={{ color: text.tertiary, fontSize: 12, margin: 0 }}>→ {r.destination}</p>
                  </div>
                </div>
                <BadgeStatut statut={r.statut} />
              </div>
            ))}
          </div>
        </div>

        {/* Right column */}
        <div style={{ flex: "1 1 42%" }}>

          {/* Recent trips */}
          <div style={{ ...card, borderRadius: 16, padding: "20px", marginBottom: 20, position: "relative", overflow: "hidden" }}>
            {accentLine("rgba(6,182,212,0.4)")}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <h2 style={{ color: text.primary, fontSize: 16, fontWeight: 700, margin: 0 }}>{t("admin.recentTrips")}</h2>
              <button onClick={onSeeAllTrips} style={{ background: "none", color: "#06b6d4", border: "none", fontSize: 13, fontWeight: 700, cursor: "pointer" }}>{t("nav.seeAll")} →</button>
            </div>
            {trips.slice(0, 5).map(trip => (
              <div key={trip.id} className="data-row" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "11px 8px", borderRadius: 8, borderBottom: divider }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <div style={{ width: 32, height: 32, borderRadius: 8, background: "rgba(6,182,212,0.15)", display: "flex", alignItems: "center", justifyContent: "center", color: "#06b6d4" }}><Car size={16} strokeWidth={2} /></div>
                  <p style={{ color: text.primary, fontSize: 13, fontWeight: 600, margin: 0, display: "flex", alignItems: "center", gap: 6 }}>
                    {trip.lieu_depart} <ArrowRight size={13} style={{ color: text.tertiary, flexShrink: 0 }} /> {trip.destination}
                  </p>
                </div>
                <span style={{ background: "rgba(6,182,212,0.12)", color: "#06b6d4", border: "1px solid rgba(6,182,212,0.25)", borderRadius: 20, padding: "2px 10px", fontSize: 12, fontWeight: 700, flexShrink: 0 }}>
                  {trip.places_disponibles} {t("admin.seats")}
                </span>
              </div>
            ))}
          </div>

          {/* Mini chart */}
          <div style={{ ...card, borderRadius: 16, padding: "20px", position: "relative", overflow: "hidden" }}>
            {accentLine("rgba(245,158,11,0.4)")}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
              <h2 style={{ color: text.primary, fontSize: 16, fontWeight: 700, margin: 0 }}>{t("admin.monthlyStats")}</h2>
              <button onClick={onSeeAllStats} style={{ background: "none", color: "#F59E0B", border: "none", fontSize: 13, fontWeight: 700, cursor: "pointer" }}>{t("nav.seeAll")} →</button>
            </div>
            <p style={{ color: "#22c55e", fontSize: 13, fontWeight: 700, margin: "0 0 14px" }}>{reservations.length} {t("admin.resTotal")}</p>
            <ResponsiveContainer width="100%" height={160}>
              <ComposedChart data={data} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                <XAxis dataKey="mois" tick={{ fill: tickColor, fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: tickColor, fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: isDark ? "rgba(7,9,26,0.95)" : "#FFFFFF", border: `1px solid ${isDark ? "rgba(124,58,237,0.3)" : "rgba(0,0,0,0.1)"}`, borderRadius: 10, color: text.primary, fontSize: 12 }} />
                <Bar dataKey="reservations" fill="rgba(124,58,237,0.6)" radius={[4, 4, 0, 0]} />
                <Line type="monotone" dataKey="line" stroke="#F59E0B" strokeWidth={2.5} dot={{ fill: "#F59E0B", r: 3 }} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
