"use client";

import { useState } from "react";
import { Car, CalendarCheck, CheckCircle2, TrendingUp, Star } from "lucide-react";
import AnimatedNumber from "@/components/AnimatedNumber";

export const KPI_CONFIG = [
  { key: "trips",        icon: Car,         gradient: "linear-gradient(135deg,#22c55e,#10b981)", lightBg: "linear-gradient(135deg,#e8fff5,#d1fae5)", darkBg: "rgba(34,197,94,0.08)",   accent: "#22c55e", border: "rgba(34,197,94,0.15)" },
  { key: "reservations", icon: CalendarCheck, gradient: "linear-gradient(135deg,#3b82f6,#06b6d4)", lightBg: "linear-gradient(135deg,#eff6ff,#dbeafe)", darkBg: "rgba(59,130,246,0.08)", accent: "#3b82f6", border: "rgba(59,130,246,0.15)" },
  { key: "confirmed",    icon: CheckCircle2, gradient: "linear-gradient(135deg,#a855f7,#7c3aed)", lightBg: "linear-gradient(135deg,#faf5ff,#ede9fe)", darkBg: "rgba(168,85,247,0.08)",  accent: "#a855f7", border: "rgba(168,85,247,0.15)" },
  { key: "rate",         icon: TrendingUp,   gradient: "linear-gradient(135deg,#f97316,#f59e0b)", lightBg: "linear-gradient(135deg,#fff7ed,#fef3c7)", darkBg: "rgba(249,115,22,0.08)", accent: "#f97316", border: "rgba(249,115,22,0.15)" },
];

export function DriverKPICard({ config, value, label, sub, isDark }: {
  config: typeof KPI_CONFIG[0];
  value: number | string;
  label: string;
  sub: string;
  isDark: boolean;
}) {
  const [hovered, setHovered] = useState(false);
  const Icon = config.icon;

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: isDark ? config.darkBg : "#FFFFFF",
        border: isDark ? `1px solid ${config.border}` : "1px solid rgba(0,0,0,0.07)",
        borderRadius: 20, padding: "28px 24px",
        backdropFilter: isDark ? "blur(20px)" : "none",
        boxShadow: isDark
          ? hovered ? `0 16px 40px ${config.accent}30` : "0 4px 20px rgba(0,0,0,0.2)"
          : hovered ? "0 8px 24px rgba(0,0,0,0.08)" : "0 1px 3px rgba(0,0,0,0.05),0 4px 20px rgba(0,0,0,0.04)",
        transform: `scale(${hovered ? 1.02 : 1})`,
        transition: "all 0.3s cubic-bezier(0.23,1,0.32,1)",
        cursor: "default",
      }}
    >
      <div style={{ width: 60, height: 60, borderRadius: 16, background: config.gradient, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 20, boxShadow: `0 8px 20px ${config.accent}40` }}>
        <Icon size={28} color="white" strokeWidth={2.5} />
      </div>
      <div style={{ fontSize: "2.4rem", fontWeight: 900, color: isDark ? "white" : "#111827", lineHeight: 1, marginBottom: 8 }}>
        {typeof value === "number" ? <AnimatedNumber target={value} /> : value}
      </div>
      <div style={{ fontSize: 15, fontWeight: 700, color: isDark ? "rgba(255,255,255,0.85)" : "#111827", marginBottom: 8 }}>{label}</div>
      <div style={{ display: "flex", alignItems: "center", gap: 5, color: config.accent, fontSize: 13, fontWeight: 600 }}>
        <Star size={13} fill={config.accent} strokeWidth={0} />
        {sub}
      </div>
    </div>
  );
}
