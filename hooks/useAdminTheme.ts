"use client";

import { useTheme } from "@/contexts/ThemeContext";
import type { CSSProperties } from "react";

export function useAdminTheme() {
  const { isDark } = useTheme();

  const card: CSSProperties = isDark
    ? { background: "rgba(255,255,255,0.03)", backdropFilter: "blur(20px)", border: "1px solid rgba(255,255,255,0.07)" }
    : { background: "#FFFFFF", border: "1px solid rgba(0,0,0,0.07)", boxShadow: "0 1px 3px rgba(0,0,0,0.05), 0 4px 20px rgba(0,0,0,0.04)" };

  const text = {
    primary:   isDark ? "#FFFFFF"               : "#111827",
    secondary: isDark ? "rgba(255,255,255,0.6)" : "#374151",
    tertiary:  isDark ? "rgba(255,255,255,0.4)" : "#6B7280",
    muted:     isDark ? "rgba(255,255,255,0.3)" : "#9CA3AF",
  };

  const border  = isDark ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.07)";
  const divider = isDark ? "1px solid rgba(255,255,255,0.05)" : "1px solid rgba(0,0,0,0.06)";

  return { isDark, card, text, border, divider };
}
