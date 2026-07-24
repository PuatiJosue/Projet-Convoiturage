"use client";

import { useRef, useState } from "react";
import { Star, Clock, MapPin, Users, ShieldCheck } from "lucide-react";
import type { Trip } from "@/lib/passenger/types";
import { useLanguage } from "@/contexts/LanguageContext";
import { useTheme } from "@/contexts/ThemeContext";

interface Props { trip: Trip; onReserve: (id: number) => void; }

export default function TripCard({ trip, onReserve }: Props) {
  const [hovered, setHovered] = useState(false);
  const [tilt, setTilt]       = useState({ x: 0, y: 0 });
  const [clicked, setClicked] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const { t } = useLanguage();
  const { isDark } = useTheme();

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    setTilt({ x: ((e.clientX - rect.left) / rect.width - 0.5) * 12, y: -((e.clientY - rect.top) / rect.height - 0.5) * 12 });
  };

  const seats     = trip.places_disponibles;
  const isFull    = seats === 0;
  const seatColor = isFull ? "#ef4444" : seats <= 1 ? "#ef4444" : seats <= 2 ? "#f59e0b" : "#22c55e";
  const isVerified = trip.statut_verification === "valide";
  const rating    = trip.note_moyenne ?? 0;
  const nbAvis    = trip.nb_avis ?? 0;
  const dateObj   = new Date(trip.date_depart);
  const dateStr   = dateObj.toLocaleDateString("fr-CA", { day: "numeric", month: "short", year: "numeric" });
  const timeStr   = dateObj.toLocaleTimeString("fr-CA", { hour: "2-digit", minute: "2-digit" });

  // Theme tokens
  const cardBg     = isDark ? (hovered ? "rgba(255,255,255,0.07)" : "rgba(255,255,255,0.03)") : (hovered ? "#F9FAFB" : "#FFFFFF");
  const cardBorder = isDark ? (hovered ? "rgba(124,58,237,0.5)" : "rgba(255,255,255,0.07)") : (hovered ? "rgba(124,58,237,0.4)" : "rgba(0,0,0,0.08)");
  const cardShadow = isDark
    ? hovered ? "0 30px 60px rgba(0,0,0,0.4),0 0 40px rgba(124,58,237,0.15)" : "0 8px 24px rgba(0,0,0,0.2)"
    : hovered ? "0 12px 32px rgba(0,0,0,0.1)" : "0 2px 8px rgba(0,0,0,0.06)";
  const textPrimary   = isDark ? "white"               : "#111827";
  const textSecondary = isDark ? "rgba(255,255,255,0.5)" : "#6B7280";
  const textMuted     = isDark ? "rgba(255,255,255,0.25)" : "#9CA3AF";
  const rowBg         = isDark ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.03)";
  const rowBorder     = isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.07)";
  const statLabel     = isDark ? "rgba(255,255,255,0.35)" : "#9CA3AF";
  const arrowColor    = isDark ? "rgba(255,255,255,0.3)" : "#D1D5DB";
  const lineTrack     = isDark ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.08)";
  const starEmpty     = isDark ? "rgba(255,255,255,0.2)" : "#D1D5DB";
  const photoBg       = isDark ? "linear-gradient(to bottom,transparent 40%,rgba(7,9,26,0.9) 100%)" : "linear-gradient(to bottom,transparent 40%,rgba(255,255,255,0.7) 100%)";

  return (
    <div ref={cardRef} style={{ perspective: "1000px" }}
      onMouseEnter={() => setHovered(true)}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => { setHovered(false); setTilt({ x: 0, y: 0 }); }}
    >
      <div style={{
        transform: `rotateX(${tilt.y}deg) rotateY(${tilt.x}deg) translateZ(${hovered ? "10px" : "0"}) scale(${hovered ? 1.02 : 1})`,
        transformStyle: "preserve-3d",
        background: cardBg,
        backdropFilter: isDark ? "blur(20px)" : "none",
        border: `1px solid ${cardBorder}`,
        boxShadow: cardShadow,
        borderRadius: 16, overflow: "hidden", transition: "all 0.35s cubic-bezier(0.23,1,0.32,1)", position: "relative",
      }}>
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 1, background: hovered ? "linear-gradient(90deg,transparent,#7C3AED,#EC4899,transparent)" : "linear-gradient(90deg,transparent,rgba(124,58,237,0.3),transparent)", transition: "all 0.3s", zIndex: 1 }} />

        {/* Car photo */}
        {trip.photo_trajet && (
          <div style={{ width: "100%", height: 130, overflow: "hidden", position: "relative" }}>
            <img src={trip.photo_trajet} alt="Voiture" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block", transition: "transform 0.4s ease", transform: hovered ? "scale(1.06)" : "scale(1)", filter: isFull ? "grayscale(60%)" : "none" }} />
            <div style={{ position: "absolute", inset: 0, background: photoBg }} />
            {isFull && (
              <div style={{ position: "absolute", top: 10, right: 10, background: "rgba(239,68,68,0.9)", backdropFilter: "blur(8px)", color: "white", fontWeight: 800, fontSize: 11, letterSpacing: 1, textTransform: "uppercase", padding: "4px 10px", borderRadius: 20, border: "1px solid rgba(255,255,255,0.2)" }}>
                Complet
              </div>
            )}
          </div>
        )}

        <div style={{ padding: 18 }}>

          {/* Route */}
          <div style={{ marginBottom: 14 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 10 }}>
              <span style={{ color: "#7C3AED", fontWeight: 700, fontSize: 16 }}>{trip.lieu_depart}</span>
              <span style={{ color: arrowColor, fontSize: 13 }}>→</span>
              <span style={{ color: textPrimary, fontWeight: 700, fontSize: 16 }}>{trip.destination}</span>
            </div>
            <div style={{ display: "flex", alignItems: "center" }}>
              <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#7C3AED", boxShadow: isDark ? "0 0 6px #7C3AED" : "none", flexShrink: 0 }} />
              <div style={{ flex: 1, height: 1, margin: "0 6px", background: lineTrack, position: "relative", overflow: "hidden" }}>
                {hovered && <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg,#7C3AED,#EC4899)", animation: "slideRight 0.5s ease-out forwards" }} />}
              </div>
              <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#EC4899", boxShadow: isDark ? "0 0 6px #EC4899" : "none", flexShrink: 0 }} />
            </div>
          </div>

          {/* Driver row */}
          <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", borderRadius: 10, background: rowBg, border: `1px solid ${rowBorder}`, marginBottom: 12 }}>
            <div style={{ width: 36, height: 36, borderRadius: "50%", flexShrink: 0, overflow: "hidden", border: `2px solid ${isVerified ? "#10b981" : (isDark ? "rgba(255,255,255,0.15)" : "rgba(0,0,0,0.1)")}`, background: "linear-gradient(135deg,#7C3AED,#EC4899)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, color: "white", fontSize: 14 }}>
              {trip.conducteur_photo
                ? <img src={trip.conducteur_photo} alt={trip.conducteur} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                : trip.conducteur.charAt(0).toUpperCase()}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <span style={{ color: textPrimary, fontWeight: 700, fontSize: 13, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{trip.conducteur}</span>
                {isVerified && (
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 3, background: "rgba(16,185,129,0.15)", border: "1px solid rgba(16,185,129,0.4)", color: "#10b981", borderRadius: 20, padding: "1px 7px", fontSize: 10, fontWeight: 700, flexShrink: 0 }}>
                    <ShieldCheck size={9} /> Vérifié
                  </span>
                )}
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 4, marginTop: 2 }}>
                {[1,2,3,4,5].map(s => (
                  <Star key={s} size={10} fill={s <= Math.round(rating) ? "#FBBF24" : "none"} color={s <= Math.round(rating) ? "#FBBF24" : starEmpty} strokeWidth={1.5} />
                ))}
                <span style={{ color: textSecondary, fontSize: 10, marginLeft: 2 }}>
                  {rating > 0 ? `${rating} (${nbAvis})` : t("trip.noRating")}
                </span>
              </div>
            </div>
          </div>

          {/* Stats row */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 6, marginBottom: 12 }}>
            <div style={{ background: rowBg, borderRadius: 8, padding: "8px 6px", textAlign: "center" }}>
              <div style={{ color: statLabel, fontSize: 10, textTransform: "uppercase", letterSpacing: 0.8, marginBottom: 3 }}>{t("trip.date")}</div>
              <div style={{ color: textPrimary, fontSize: 11, fontWeight: 600 }}>{dateStr}</div>
              <div style={{ color: "#7C3AED", fontSize: 11, fontWeight: 700, marginTop: 2 }}>{timeStr}</div>
            </div>
            <div style={{ background: rowBg, borderRadius: 8, padding: "8px 6px", textAlign: "center" }}>
              <div style={{ display: "flex", justifyContent: "center", marginBottom: 3 }}><Clock size={11} color={statLabel} /></div>
              <div style={{ color: trip.duree ? textPrimary : textMuted, fontSize: 11, fontWeight: 600 }}>{trip.duree || "—"}</div>
            </div>
            <div style={{ background: rowBg, borderRadius: 8, padding: "8px 6px", textAlign: "center" }}>
              <div style={{ display: "flex", justifyContent: "center", marginBottom: 3 }}><MapPin size={11} color={statLabel} /></div>
              <div style={{ color: trip.distance ? textPrimary : textMuted, fontSize: 11, fontWeight: 600 }}>{trip.distance || "—"}</div>
            </div>
          </div>

          {/* Seats + Price */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 14px", borderRadius: 10, background: isFull ? (isDark ? "rgba(239,68,68,0.08)" : "rgba(239,68,68,0.06)") : (isDark ? "rgba(124,58,237,0.08)" : "rgba(124,58,237,0.06)"), border: `1px solid ${isFull ? "rgba(239,68,68,0.25)" : "rgba(124,58,237,0.18)"}`, marginBottom: 14 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
              <Users size={13} color={seatColor} />
              <span style={{ color: seatColor, fontSize: 13, fontWeight: 700 }}>
                {isFull ? t("trip.full") : `${seats} ${seats > 1 ? t("trip.availables") : t("trip.available")}`}
              </span>
            </div>
            <span style={{ fontSize: 22, fontWeight: 900, background: isFull ? "none" : "linear-gradient(135deg,#7C3AED,#EC4899)", WebkitBackgroundClip: isFull ? "unset" : "text", WebkitTextFillColor: isFull ? (isDark ? "rgba(255,255,255,0.3)" : "#9CA3AF") : "transparent", backgroundClip: isFull ? "unset" : "text", color: isFull ? (isDark ? "rgba(255,255,255,0.3)" : "#9CA3AF") : "inherit" }}>
              {trip.prix ? `${trip.prix} $` : t("trip.free")}
            </span>
          </div>

          <button
            disabled={isFull}
            onClick={() => { if (isFull) return; setClicked(true); setTimeout(() => setClicked(false), 600); onReserve(trip.id); }}
            style={{
              width: "100%", padding: "12px 0", borderRadius: 12,
              border: isFull ? "1px solid rgba(239,68,68,0.2)" : isDark ? "1px solid rgba(124,58,237,0.4)" : "none",
              background: isFull ? (isDark ? "rgba(239,68,68,0.08)" : "rgba(239,68,68,0.05)") : hovered ? "linear-gradient(135deg,#7C3AED,#EC4899)" : isDark ? "rgba(124,58,237,0.2)" : "linear-gradient(135deg,#7C3AED,#EC4899)",
              color: isFull ? "#ef4444" : "white", fontWeight: 700, fontSize: 14, cursor: isFull ? "not-allowed" : "pointer",
              boxShadow: isFull ? "none" : hovered ? "0 8px 30px rgba(124,58,237,0.4)" : isDark ? "none" : "0 4px 16px rgba(124,58,237,0.3)",
              transform: clicked ? "scale(0.97)" : "scale(1)",
              transition: "all 0.3s cubic-bezier(0.23,1,0.32,1)",
              display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
            }}
          >
            {isFull ? t("trip.full") : t("trip.reserve")}
            {!isFull && <span style={{ transform: hovered ? "translateX(4px)" : "translateX(0)", transition: "transform 0.3s", display: "inline-block" }}>→</span>}
          </button>
        </div>
      </div>
      <style>{`@keyframes slideRight { from { width:0; } to { width:100%; } }`}</style>
    </div>
  );
}
