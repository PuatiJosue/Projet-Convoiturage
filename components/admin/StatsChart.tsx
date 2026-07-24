"use client";

import { Bar, CartesianGrid, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAdminTheme } from "@/hooks/useAdminTheme";
import KPICard, { type KPIStat } from "@/components/admin/KPICard";

interface Props {
  stats: KPIStat[];
  totalReservations: number;
  monthlyStats: { mois: string; reservations: number }[];
}

export default function StatsChart({ stats, totalReservations, monthlyStats }: Props) {
  const { t } = useLanguage();
  const { isDark, card, text } = useAdminTheme();
  void totalReservations;
  const data = monthlyStats.map((d, i, arr) => ({
    mois: d.mois,
    reservations: d.reservations,
    line: Math.round(arr.slice(0, i + 1).reduce((s, x) => s + x.reservations, 0) / (i + 1)),
  }));
  const tickColor = isDark ? "rgba(255,255,255,0.45)" : "#9CA3AF";
  const gridColor = isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.06)";

  return (
    <div style={{ animation: "fadeInUp 0.4s ease forwards" }}>
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ color: text.primary, fontSize: "1.3rem", fontWeight: 800, margin: "0 0 4px" }}>{t("admin.monthlyStats")}</h2>
        <p style={{ color: text.tertiary, fontSize: 13, margin: 0 }}>{t("admin.statsSubtitle")}</p>
      </div>

      <div className="stats-grid" style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16, marginBottom: 28 }}>
        {stats.map((s, i) => <KPICard key={i} s={s} />)}
      </div>

      <div style={{ ...card, borderRadius: 16, padding: "24px", position: "relative", overflow: "hidden" }}>
        {isDark && <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 1, background: "linear-gradient(90deg,transparent,rgba(245,158,11,0.5),transparent)" }} />}
        <h3 style={{ color: text.primary, fontSize: 16, fontWeight: 700, margin: "0 0 4px" }}>{t("admin.resEvolution")}</h3>
        <p style={{ color: text.tertiary, fontSize: 13, margin: "0 0 20px" }}>{t("admin.statsLast7")}</p>
        <ResponsiveContainer width="100%" height={280}>
          <ComposedChart data={data} margin={{ top: 4, right: 16, left: -16, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
            <XAxis dataKey="mois" tick={{ fill: tickColor, fontSize: 12 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: tickColor, fontSize: 12 }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ background: isDark ? "rgba(7,9,26,0.95)" : "#FFFFFF", border: `1px solid ${isDark ? "rgba(124,58,237,0.3)" : "rgba(0,0,0,0.1)"}`, borderRadius: 10, color: text.primary, fontSize: 12 }} />
            <Bar dataKey="reservations" fill="rgba(124,58,237,0.6)" radius={[5, 5, 0, 0]} name={t("admin.nav.reservations")} />
            <Line type="monotone" dataKey="line" stroke="#F59E0B" strokeWidth={3} dot={{ fill: "#F59E0B", r: 4 }} name={t("admin.trend")} />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
