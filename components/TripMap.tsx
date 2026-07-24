"use client";

import dynamic from "next/dynamic";

const TripMapInner = dynamic(() => import("./TripMapInner"), {
  ssr: false,
  loading: () => (
    <div style={{ height: 200, display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 10, background: "rgba(255,255,255,0.03)", color: "rgba(255,255,255,0.35)", fontSize: 13 }}>
      📍 Chargement de la carte…
    </div>
  ),
});

interface Props { ville: string; label?: string; height?: number; }

export default function TripMap({ ville, label, height }: Props) {
  return <TripMapInner ville={ville} label={label} height={height} />;
}
