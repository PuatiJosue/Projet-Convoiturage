"use client";

import { useRef, useState } from "react";
import { Users, Car, CalendarCheck, CheckCircle2, type LucideIcon } from "lucide-react";
import { useAdminTheme } from "@/hooks/useAdminTheme";
import AnimatedNumber from "@/components/AnimatedNumber";

export interface KPIStat {
  label: string;
  value: number;
  color: string;
  glow: string;
  gradient: string;
  icon: string;
  sub: string | null;
}

const ICON_MAP: Record<string, LucideIcon> = {
  "👥": Users,
  "🚗": Car,
  "📋": CalendarCheck,
  "✅": CheckCircle2,
};

export default function KPICard({ s }: { s: KPIStat }) {
  const [hovered, setHovered] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const ref = useRef<HTMLDivElement>(null);
  const { isDark, text } = useAdminTheme();

  const cardBg     = isDark ? "rgba(255,255,255,0.04)" : "#FFFFFF";
  const cardBorder = isDark
    ? `rgba(255,255,255,${hovered ? 0.15 : 0.07})`
    : `rgba(0,0,0,${hovered ? 0.12 : 0.07})`;
  const shadow = isDark
    ? (hovered ? `0 25px 60px ${s.glow}, inset 0 1px 0 rgba(255,255,255,0.1)` : "0 8px 32px rgba(0,0,0,0.3)")
    : (hovered ? `0 8px 24px rgba(0,0,0,0.1), 0 1px 3px rgba(0,0,0,0.06)` : "0 1px 3px rgba(0,0,0,0.05), 0 4px 16px rgba(0,0,0,0.04)");

  return (
    <div
      ref={ref}
      style={{ perspective: "1000px" }}
      onMouseEnter={() => setHovered(true)}
      onMouseMove={(e) => {
        if (!ref.current) return;
        const rect = ref.current.getBoundingClientRect();
        setTilt({
          x:  ((e.clientX - rect.left) / rect.width  - 0.5) * 18,
          y: -((e.clientY - rect.top)  / rect.height - 0.5) * 18,
        });
      }}
      onMouseLeave={() => { setHovered(false); setTilt({ x: 0, y: 0 }); }}
    >
      <div style={{
        borderRadius: 16, padding: "22px 20px", position: "relative", cursor: "default",
        transform: `rotateX(${tilt.y}deg) rotateY(${tilt.x}deg) scale(${hovered ? 1.04 : 1})`,
        transformStyle: "preserve-3d",
        background: cardBg,
        backdropFilter: isDark ? "blur(20px)" : "none",
        border: `1px solid ${cardBorder}`,
        boxShadow: shadow,
        transition: "all 0.3s cubic-bezier(0.23,1,0.32,1)",
        overflow: "hidden",
      }}>
        {isDark && <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 1, background: hovered ? `linear-gradient(90deg,transparent,${s.color},transparent)` : "transparent", transition: "all 0.3s" }} />}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
          <p style={{ color: s.color, fontSize: 11, fontWeight: 700, margin: 0, textTransform: "uppercase", letterSpacing: "0.8px" }}>{s.label}</p>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: s.gradient, boxShadow: `0 6px 16px ${s.glow}`, display: "flex", alignItems: "center", justifyContent: "center", color: "white" }}>
            {(() => { const Icon = ICON_MAP[s.icon]; return Icon ? <Icon size={18} strokeWidth={2.5} /> : <span style={{ fontSize: 18 }}>{s.icon}</span>; })()}
          </div>
        </div>
        <div style={{ fontSize: "2.1rem", fontWeight: 900, color: text.primary, lineHeight: 1, textShadow: isDark ? `0 0 30px ${s.glow}` : "none" }}>
          <AnimatedNumber target={s.value} />
        </div>
        {s.sub && <p style={{ color: s.color, fontSize: 12, margin: "8px 0 0", fontWeight: 600 }}>{s.sub}</p>}
        <div style={{ position: "absolute", bottom: 0, left: 20, right: 20, height: 1, background: `linear-gradient(90deg,transparent,${s.glow},transparent)`, opacity: isDark ? 1 : 0.4 }} />
      </div>
    </div>
  );
}
