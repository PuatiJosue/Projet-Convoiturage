"use client";

import { useState } from "react";
import { Search as SearchIcon, X } from "lucide-react";
import TripCard from "@/components/passenger/TripCard";
import type { Trip } from "@/lib/passenger/types";
import { useLanguage } from "@/contexts/LanguageContext";
import { useTheme } from "@/contexts/ThemeContext";

interface Props {
  tripsFiltres: Trip[];
  recherche: string;
  onSearch: (val: string) => void;
  prixMax: number | "";
  onPrixMax: (val: number | "") => void;
  onReserve: (id: number) => void;
  message: string;
  messageOk: boolean;
}

export default function TripGrid({ tripsFiltres, recherche, onSearch, prixMax, onPrixMax, onReserve, message, messageOk }: Props) {
  const [searchFocused, setSearchFocused] = useState(false);
  const { t } = useLanguage();
  const { isDark } = useTheme();

  const textPrimary   = isDark ? "white"                  : "#111827";
  const textSecondary = isDark ? "rgba(167,139,250,0.7)"  : "#7C3AED";
  const textMuted     = isDark ? "rgba(255,255,255,0.4)"  : "#6B7280";
  const textMuted2    = isDark ? "rgba(255,255,255,0.25)" : "#9CA3AF";
  const searchBg      = isDark ? "rgba(255,255,255,0.05)" : "rgba(255,255,255,0.9)";
  const searchBorder  = searchFocused
    ? "1px solid rgba(124,58,237,0.6)"
    : isDark ? "1px solid rgba(255,255,255,0.1)" : "1px solid rgba(0,0,0,0.1)";
  const searchColor   = isDark ? "white" : "#111827";
  const iconColor     = searchFocused ? "#A78BFA" : isDark ? "rgba(255,255,255,0.3)" : "#9CA3AF";
  const clearColor    = isDark ? "rgba(255,255,255,0.4)" : "#9CA3AF";
  const emptyBg       = isDark ? "rgba(255,255,255,0.02)" : "#FFFFFF";
  const emptyBorder   = isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.07)";

  return (
    <>
      <div style={{ maxWidth: 640, margin: "0 auto 40px" }}>
        {/* Search bar */}
        <div style={{ position: "relative", marginBottom: 10 }}>
          {isDark && <div style={{ position: "absolute", inset: 0, borderRadius: 16, pointerEvents: "none", background: searchFocused ? "linear-gradient(135deg,rgba(124,58,237,0.3),rgba(236,72,153,0.3))" : "transparent", filter: "blur(20px)", transform: "scale(1.02)", transition: "all 0.5s" }} />}
          <div style={{ display: "flex", alignItems: "center", borderRadius: 16, background: searchBg, backdropFilter: isDark ? "blur(20px)" : "none", border: searchBorder, boxShadow: searchFocused ? "0 0 40px rgba(124,58,237,0.2)" : isDark ? "none" : "0 2px 8px rgba(0,0,0,0.06)", transition: "all 0.3s", position: "relative" }}>
            <span style={{ marginLeft: 20, color: iconColor, display: "flex" }}><SearchIcon size={16} /></span>
            <input
              type="text" value={recherche}
              onChange={e => onSearch(e.target.value)}
              onFocus={() => setSearchFocused(true)} onBlur={() => setSearchFocused(false)}
              placeholder={t("grid.searchPh")}
              style={{ flex: 1, background: "transparent", border: "none", outline: "none", color: searchColor, fontSize: 14, padding: "16px 12px" }}
            />
            {recherche && (
              <button onClick={() => onSearch("")} style={{ marginRight: 12, background: "none", border: "none", color: clearColor, cursor: "pointer", display: "flex", alignItems: "center" }}><X size={16} /></button>
            )}
          </div>
        </div>

        {/* Price filter */}
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 10, padding: "10px 16px", borderRadius: 12, background: searchBg, border: isDark ? "1px solid rgba(255,255,255,0.07)" : "1px solid rgba(0,0,0,0.08)", backdropFilter: isDark ? "blur(20px)" : "none" }}>
            <span style={{ color: isDark ? "#A78BFA" : "#7C3AED", fontSize: 12, fontWeight: 700, whiteSpace: "nowrap" }}>{t("grid.maxPrice")}</span>
            <input
              type="number" min={0} value={prixMax ?? ""}
              onChange={e => onPrixMax(e.target.value === "" ? "" : Number(e.target.value))}
              placeholder={t("grid.maxPricePh")}
              style={{ flex: 1, background: "transparent", border: "none", outline: "none", color: searchColor, fontSize: 14 }}
            />
            {prixMax !== "" && (
              <button onClick={() => onPrixMax("")} style={{ background: "none", border: "none", color: clearColor, cursor: "pointer", display: "flex", alignItems: "center" }}><X size={14} /></button>
            )}
          </div>
          <span style={{ color: isDark ? "rgba(255,255,255,0.35)" : "#9CA3AF", fontSize: 12, whiteSpace: "nowrap" }}>
            {tripsFiltres.length} {tripsFiltres.length > 1 ? t("grid.countN") : t("grid.count1")}
          </span>
        </div>
      </div>

      {message && (
        <div style={{ background: messageOk ? "rgba(34,197,94,0.12)" : "rgba(239,68,68,0.12)", border: `1px solid ${messageOk ? "rgba(34,197,94,0.3)" : "rgba(239,68,68,0.3)"}`, color: isDark ? "white" : "#111827", padding: "12px 20px", borderRadius: 12, textAlign: "center", marginBottom: 24, fontSize: 14, maxWidth: 560, margin: "0 auto 24px" }}>
          {message}
        </div>
      )}

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>
        <div>
          <h2 style={{ color: textPrimary, fontSize: 20, fontWeight: 700, margin: 0 }}>{t("grid.title")}</h2>
          <p style={{ color: textSecondary, fontSize: 13, margin: "4px 0 0" }}>
            {tripsFiltres.length} {tripsFiltres.length > 1 ? t("grid.countN") : t("grid.count1")}
          </p>
        </div>
      </div>

      {tripsFiltres.length === 0 ? (
        <div style={{ textAlign: "center", padding: "80px 0", borderRadius: 16, background: emptyBg, border: `1px solid ${emptyBorder}` }}>
          <p style={{ color: textMuted, fontSize: 16 }}>{t("grid.empty")}</p>
          <p style={{ color: textMuted2, fontSize: 13, marginTop: 8 }}>{t("grid.emptyHint")}</p>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(300px,1fr))", gap: 20 }}>
          {tripsFiltres.map(trip => (
            <TripCard key={trip.id} trip={trip} onReserve={onReserve} />
          ))}
        </div>
      )}
    </>
  );
}
