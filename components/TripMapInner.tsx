"use client";

import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const markerIcon = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

interface Props { ville: string; label?: string; height?: number; }

export default function TripMapInner({ ville, label, height = 200 }: Props) {
  const [coords, setCoords] = useState<[number, number] | null>(null);
  const [erreur, setErreur] = useState(false);

  useEffect(() => {
    if (!ville) return;
    fetch(
      `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(ville + ", Canada")}&format=json&limit=1`,
      { headers: { "Accept-Language": "fr" } }
    )
      .then(r => r.json())
      .then(data => {
        if (data[0]) setCoords([parseFloat(data[0].lat), parseFloat(data[0].lon)]);
        else setErreur(true);
      })
      .catch(() => setErreur(true));
  }, [ville]);

  if (erreur) {
    return (
      <div style={{ height, display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 10, background: "rgba(255,255,255,0.03)", color: "rgba(255,255,255,0.3)", fontSize: 13 }}>
        📍 Ville introuvable
      </div>
    );
  }

  if (!coords) {
    return (
      <div style={{ height, display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 10, background: "rgba(255,255,255,0.03)", color: "rgba(255,255,255,0.35)", fontSize: 13 }}>
        📍 Localisation en cours…
      </div>
    );
  }

  return (
    <div style={{ borderRadius: 10, overflow: "hidden", height }}>
      <MapContainer center={coords} zoom={13} style={{ height: "100%", width: "100%" }} scrollWheelZoom={false} zoomControl={true}>
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://openstreetmap.org">OpenStreetMap</a>'
        />
        <Marker position={coords} icon={markerIcon}>
          <Popup>{label || ville}</Popup>
        </Marker>
      </MapContainer>
    </div>
  );
}
