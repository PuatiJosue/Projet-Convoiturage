"use client";

import { Car, Trash2, ArrowRight } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAdminTheme } from "@/hooks/useAdminTheme";
import type { Trip } from "@/lib/admin/types";

interface Props {
  trips: Trip[];
  onDelete: (id: number) => void;
}

export default function TripsTable({ trips, onDelete }: Props) {
  const { t } = useLanguage();
  const { card, text, divider } = useAdminTheme();
  const count = trips.length;

  return (
    <div style={{ animation: "fadeInUp 0.4s ease forwards" }}>
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ color: text.primary, fontSize: "1.3rem", fontWeight: 800, margin: "0 0 4px" }}>{t("admin.manageTrips")}</h2>
        <p style={{ color: text.tertiary, fontSize: 13, margin: 0 }}>
          {count} {count > 1 ? t("admin.tripPlural") : t("admin.tripSingular")}
        </p>
      </div>

      {trips.map(trip => (
        <div key={trip.id} className="data-row" style={{ ...card, borderRadius: 12, padding: "16px 20px", marginBottom: 8, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ width: 42, height: 42, borderRadius: 10, background: "rgba(6,182,212,0.15)", border: "1px solid rgba(6,182,212,0.2)", display: "flex", alignItems: "center", justifyContent: "center", color: "#06b6d4" }}>
              <Car size={20} strokeWidth={2} />
            </div>
            <div>
              <p style={{ color: text.primary, fontWeight: 700, margin: "0 0 3px", fontSize: 14, display: "flex", alignItems: "center", gap: 6 }}>
                {trip.lieu_depart} <ArrowRight size={13} style={{ color: text.tertiary }} /> {trip.destination}
              </p>
              <p style={{ color: text.tertiary, margin: 0, fontSize: 13 }}>
                {trip.conducteur} · {new Date(trip.date_depart).toLocaleDateString("fr-CA")} · {trip.places_disponibles} {t("admin.seats")}
              </p>
            </div>
          </div>
          <button className="btn-del" onClick={() => onDelete(trip.id)}><Trash2 size={15} /></button>
        </div>
      ))}
    </div>
  );
}
