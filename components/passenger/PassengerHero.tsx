"use client";

import { useLanguage } from "@/contexts/LanguageContext";
import { useTheme } from "@/contexts/ThemeContext";

interface Props {
  heroVisible: boolean;
  userName: string | undefined;
}

export default function PassengerHero({ heroVisible, userName }: Props) {
  const { t } = useLanguage();
  const { isDark } = useTheme();

  return (
    <div style={{ textAlign: "center", padding: "60px 24px 48px", transition: "all 1s", opacity: heroVisible ? 1 : 0, transform: heroVisible ? "translateY(0)" : "translateY(30px)" }}>
      <div style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "6px 16px", borderRadius: 20, background: isDark ? "rgba(124,58,237,0.15)" : "rgba(124,58,237,0.08)", border: "1px solid rgba(124,58,237,0.3)", color: "#7C3AED", fontSize: 11, fontWeight: 700, letterSpacing: 2, textTransform: "uppercase", marginBottom: 24 }}>
        <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#7C3AED", display: "inline-block" }} />
        {t("passenger.badge")}
      </div>

      <h1 style={{ color: isDark ? "white" : "#111827", fontSize: "clamp(2rem,5vw,3.5rem)", fontWeight: 900, margin: "0 0 8px", letterSpacing: "-1px" }}>
        {t("passenger.welcome")}{" "}
        <span style={{ background: "linear-gradient(135deg,#7C3AED 0%,#EC4899 50%,#F59E0B 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>
          {userName || "..."}
        </span>
      </h1>

      <p style={{ color: isDark ? "rgba(167,139,250,0.6)" : "#6B7280", fontSize: 14, letterSpacing: 3, textTransform: "uppercase", fontWeight: 400, margin: "0 0 40px" }}>
        {t("passenger.subtitle")}
      </p>

      <div style={{ display: "flex", justifyContent: "center" }}>
        <div style={{ height: 1, width: 200, background: "linear-gradient(90deg,transparent,rgba(124,58,237,0.8),rgba(236,72,153,0.8),transparent)" }} />
      </div>
    </div>
  );
}
