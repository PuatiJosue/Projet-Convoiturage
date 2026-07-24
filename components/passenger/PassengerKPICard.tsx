"use client";

import { useRef, useState, type ComponentType } from "react";
import AnimatedNumber from "@/components/AnimatedNumber";
import { useLanguage } from "@/contexts/LanguageContext";
import { useTheme } from "@/contexts/ThemeContext";

export interface PassengerKPI {
  value: number;
  labelKey: string;
  icon: ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;
  gradient: string;
  glow: string;
  accent: string;
}

export default function PassengerKPICard({ kpi }: { kpi: PassengerKPI }) {
  const [hovered, setHovered] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const ref = useRef<HTMLDivElement>(null);
  const { t } = useLanguage();
  const { isDark } = useTheme();
  const Icon = kpi.icon;

  return (
    <div
      ref={ref}
      style={{ perspective: "1000px" }}
      onMouseEnter={() => setHovered(true)}
      onMouseMove={(e) => {
        if (!ref.current) return;
        const rect = ref.current.getBoundingClientRect();
        setTilt({ x: ((e.clientX - rect.left) / rect.width - 0.5) * 20, y: -((e.clientY - rect.top) / rect.height - 0.5) * 20 });
      }}
      onMouseLeave={() => { setHovered(false); setTilt({ x: 0, y: 0 }); }}
    >
      <div style={{
        borderRadius: 16, padding: 24, position: "relative", cursor: "default",
        transform: `rotateX(${tilt.y}deg) rotateY(${tilt.x}deg) scale(${hovered ? 1.05 : 1})`,
        transformStyle: "preserve-3d",
        background: isDark ? "rgba(255,255,255,0.04)" : "#FFFFFF",
        backdropFilter: isDark ? "blur(20px)" : "none",
        border: isDark
          ? `1px solid rgba(255,255,255,${hovered ? 0.15 : 0.07})`
          : "1px solid rgba(0,0,0,0.07)",
        boxShadow: isDark
          ? hovered ? `0 25px 60px ${kpi.glow}, inset 0 1px 0 rgba(255,255,255,0.1)` : "0 8px 32px rgba(0,0,0,0.3)"
          : hovered ? "0 8px 24px rgba(0,0,0,0.08)" : "0 1px 3px rgba(0,0,0,0.05),0 4px 20px rgba(0,0,0,0.04)",
        transition: "all 0.3s cubic-bezier(0.23,1,0.32,1)",
      }}>
        <div style={{ width: 48, height: 48, borderRadius: 12, background: kpi.gradient, boxShadow: `0 8px 24px ${kpi.glow}`, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 16 }}>
          <Icon size={22} color="white" strokeWidth={2.5} />
        </div>
        <div style={{ fontSize: 48, fontWeight: 900, color: isDark ? kpi.accent : "#111827", lineHeight: 1 }}>
          <AnimatedNumber target={kpi.value} />
        </div>
        <div style={{ color: isDark ? "rgba(255,255,255,0.5)" : "#6B7280", fontSize: 13, fontWeight: 500, marginTop: 6 }}>
          {t(kpi.labelKey as Parameters<typeof t>[0])}
        </div>
        {isDark && <div style={{ position: "absolute", bottom: 0, left: 24, right: 24, height: 1, background: `linear-gradient(90deg,transparent,${kpi.glow},transparent)` }} />}
        {hovered && isDark && <div style={{ position: "absolute", inset: 0, borderRadius: 16, background: "linear-gradient(135deg,rgba(255,255,255,0.08) 0%,transparent 60%)", pointerEvents: "none" }} />}
      </div>
    </div>
  );
}
