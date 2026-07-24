"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import ParticleBackground from "@/components/ParticleBackground";
import { API_URL, authHeaders } from "@/lib/api";
import { useLanguage } from "@/contexts/LanguageContext";

type Trajet = { id: number; lieu_depart: string; destination: string; date_depart: string; places_disponibles: number; duree?: string | null; distance?: string | null; };

export default function MesTrajets() {
  const router = useRouter();
  const [trajets, setTrajets] = useState<Trajet[]>([]);
  const [modifierIdActif, setModifierIdActif] = useState<number | null>(null);
  const [nouveauDepart, setNouveauDepart] = useState("");
  const [nouvelleDestination, setNouvelleDestination] = useState("");
  const [nouvelleDate, setNouvelleDate] = useState("");
  const [nouvellePlaces, setNouvellePlaces] = useState("");
  const [nouvelleDuree, setNouvelleDuree] = useState("");
  const [nouvelleDistance, setNouvelleDistance] = useState("");
  const [visible, setVisible] = useState(false);
  const { t } = useLanguage();

  useEffect(() => {
    setTimeout(() => setVisible(true), 100);
    const user = JSON.parse(localStorage.getItem("user") || "null");
    if (!user) { router.push("/login"); return; }
    fetch(`${API_URL}/trips/conducteur/${user.id}`)
      .then((res) => res.json()).then((data) => setTrajets(data)).catch(console.error);
  }, [router]);

  const supprimer = async (id: number) => {
    try { await fetch(`${API_URL}/trips/${id}/annuler`, { method: "DELETE", headers: authHeaders() }); setTrajets((prev) => prev.filter((t) => t.id !== id)); }
    catch (error) { console.error(error); }
  };

  const ouvrirModifier = (t: Trajet) => {
    setModifierIdActif(t.id); setNouveauDepart(t.lieu_depart); setNouvelleDestination(t.destination);
    setNouvelleDate(t.date_depart.slice(0, 16)); setNouvellePlaces(String(t.places_disponibles));
    setNouvelleDuree(t.duree || ""); setNouvelleDistance(t.distance || "");
  };

  const modifier = async (id: number) => {
    try {
      const res = await fetch(`${API_URL}/trips/${id}`, {
        method: "PUT", headers: authHeaders(),
        body: JSON.stringify({ lieu_depart: nouveauDepart, destination: nouvelleDestination, date_depart: nouvelleDate, places_disponibles: parseInt(nouvellePlaces), duree: nouvelleDuree || null, distance: nouvelleDistance || null }),
      });
      if (res.ok) {
        setTrajets((prev) => prev.map((t) => t.id === id ? { ...t, lieu_depart: nouveauDepart, destination: nouvelleDestination, date_depart: nouvelleDate, places_disponibles: parseInt(nouvellePlaces) } : t));
        setModifierIdActif(null);
      }
    } catch (error) { console.error(error); }
  };

  const inputModStyle: React.CSSProperties = { width: "100%", padding: "10px 14px", borderRadius: 10, border: "1px solid rgba(34,197,94,0.3)", background: "rgba(34,197,94,0.05)", color: "var(--text-primary)", fontSize: 14, boxSizing: "border-box", outline: "none", marginBottom: 10, transition: "all 0.2s" };

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg-primary)", fontFamily: "'Inter', sans-serif", overflowX: "hidden" }}>
      <ParticleBackground colors={["34,197,94", "6,182,212"]} connectionColor="34,197,94" />
      <div style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none", overflow: "hidden" }}>
        <div style={{ position: "absolute", width: 500, height: 500, top: -150, left: -100, borderRadius: "50%", background: "radial-gradient(circle,#22c55e 0%,#059669 50%,transparent 70%)", filter: "blur(80px)", opacity: 0.15 }} />
        <div style={{ position: "absolute", width: 400, height: 400, bottom: -100, right: -50, borderRadius: "50%", background: "radial-gradient(circle,#06b6d4 0%,#3b82f6 50%,transparent 70%)", filter: "blur(80px)", opacity: 0.1, animation: "auroraFloat 6s ease-in-out infinite" }} />
      </div>
      <div style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none", backgroundImage: "linear-gradient(rgba(34,197,94,0.03) 1px,transparent 1px),linear-gradient(90deg,rgba(34,197,94,0.03) 1px,transparent 1px)", backgroundSize: "60px 60px" }} />

      <nav style={{ position: "sticky", top: 0, zIndex: 50, background: "var(--bg-nav)", backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)", borderBottom: "1px solid rgba(34,197,94,0.15)" }}>
        <div style={{ maxWidth: 900, margin: "0 auto", padding: "0 24px", display: "flex", alignItems: "center", justifyContent: "space-between", height: 64 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: "linear-gradient(135deg,#22c55e,#06b6d4)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, color: "var(--text-primary)", fontSize: 12 }}>MT</div>
            <span style={{ color: "var(--text-primary)", fontWeight: 800, fontSize: 16 }}>Move Together</span>
          </div>
          <div className="page-nav-links">
            <a href="/dashboard-driver" style={{ color: "var(--text-secondary)", textDecoration: "none", padding: "7px 12px", borderRadius: 8, fontSize: 13 }}>{t("nav.dashboard")}</a>
            <a href="/mes-trajets" style={{ color: "#22c55e", textDecoration: "none", padding: "7px 12px", borderRadius: 8, fontSize: 13, fontWeight: 600, background: "rgba(34,197,94,0.1)" }}>{t("nav.myTrips")}</a>
            <a href="/publier" style={{ color: "var(--text-secondary)", textDecoration: "none", padding: "7px 12px", borderRadius: 8, fontSize: 13 }}>{t("nav.publish")}</a>
            <button onClick={() => { localStorage.removeItem("user"); document.cookie = "mt_role=; path=/; max-age=0; SameSite=Lax"; router.push("/login"); }} style={{ display: "flex", alignItems: "center", gap: 6, color: "#F87171", background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.25)", borderRadius: 8, padding: "7px 14px", cursor: "pointer", fontSize: 13, fontWeight: 600 }}><LogOut size={14} /> {t("nav.logout")}</button>
          </div>
        </div>
      </nav>

      <div style={{ position: "relative", zIndex: 10, padding: "40px 24px", maxWidth: 700, margin: "0 auto", opacity: visible ? 1 : 0, transform: visible ? "translateY(0)" : "translateY(20px)", transition: "all 0.7s" }}>
        <div style={{ textAlign: "center", marginBottom: 36 }}>
          <h2 style={{ color: "var(--text-primary)", fontSize: "1.9rem", fontWeight: 900, margin: "0 0 8px", letterSpacing: "-0.5px" }}>{t("mytrips.title")}</h2>
          <p style={{ color: "rgba(34,197,94,0.6)", fontSize: 14, margin: 0 }}>{t("mytrips.subtitle")}</p>
        </div>

        {trajets.length === 0 ? (
          <div style={{ textAlign: "center", padding: "60px 0", borderRadius: 16, background: "rgba(255,255,255,0.02)", border: "1px solid var(--border-card)" }}>
            <p style={{ color: "var(--text-muted)", fontSize: 15 }}>{t("mytrips.noTrips")}</p>
            <a href="/publier" style={{ display: "inline-block", marginTop: 16, padding: "10px 24px", borderRadius: 10, background: "linear-gradient(135deg,#22c55e,#16a34a)", color: "var(--text-primary)", textDecoration: "none", fontWeight: 700, fontSize: 14 }}>{t("mytrips.publishCta")}</a>
          </div>
        ) : (
          trajets.map((t) => (
            <TrajetCard key={t.id} t={t} isEditing={modifierIdActif === t.id}
              editState={{ nouveauDepart, nouvelleDestination, nouvelleDate, nouvellePlaces, nouvelleDuree, nouvelleDistance }}
              onEdit={ouvrirModifier} onSave={modifier} onCancel={() => setModifierIdActif(null)} onDelete={supprimer}
              setters={{ setNouveauDepart, setNouvelleDestination, setNouvelleDate, setNouvellePlaces, setNouvelleDuree, setNouvelleDistance }}
              inputModStyle={inputModStyle}
            />
          ))
        )}
      </div>

      <style>{`@keyframes auroraFloat { 0%,100% { transform:translateY(0); } 50% { transform:translateY(-20px); } } `}</style>
    </div>
  );
}

function TrajetCard({ t, isEditing, editState, onEdit, onSave, onCancel, onDelete, setters, inputModStyle }: {
  t: Trajet; isEditing: boolean;
  editState: { nouveauDepart: string; nouvelleDestination: string; nouvelleDate: string; nouvellePlaces: string; nouvelleDuree: string; nouvelleDistance: string };
  onEdit: (t: Trajet) => void; onSave: (id: number) => void; onCancel: () => void; onDelete: (id: number) => void;
  setters: { setNouveauDepart: (v: string) => void; setNouvelleDestination: (v: string) => void; setNouvelleDate: (v: string) => void; setNouvellePlaces: (v: string) => void; setNouvelleDuree: (v: string) => void; setNouvelleDistance: (v: string) => void; };
  inputModStyle: React.CSSProperties;
}) {
  const [hovered, setHovered] = useState(false);
  const { t: translate } = useLanguage();
  return (
    <div
      onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
      style={{ background: hovered ? "rgba(255,255,255,0.06)" : "rgba(255,255,255,0.03)", backdropFilter: "blur(20px)", borderRadius: 16, padding: 20, marginBottom: 14, border: hovered ? "1px solid rgba(34,197,94,0.35)" : "1px solid rgba(255,255,255,0.07)", boxShadow: hovered ? "0 20px 40px rgba(34,197,94,0.1)" : "0 4px 16px rgba(0,0,0,0.2)", transition: "all 0.3s cubic-bezier(0.23,1,0.32,1)", position: "relative", overflow: "hidden" }}
    >
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 1, background: hovered ? "linear-gradient(90deg,transparent,#22c55e,#06b6d4,transparent)" : "transparent", transition: "all 0.3s" }} />
      <p style={{ color: "#22c55e", fontWeight: 700, fontSize: 16, margin: "0 0 6px" }}>
        {t.lieu_depart} <span style={{ color: "var(--text-muted)" }}>→</span> <span style={{ color: "var(--text-primary)" }}>{t.destination}</span>
      </p>
      <p style={{ color: "var(--text-tertiary)", fontSize: 13, margin: "0 0 4px" }}>Date : {new Date(t.date_depart).toLocaleDateString("fr-CA")} à {new Date(t.date_depart).toLocaleTimeString("fr-CA", { hour: "2-digit", minute: "2-digit" })}</p>
      <p style={{ color: "var(--text-tertiary)", fontSize: 13, margin: 0 }}>{translate("mytrips.availSeats")} : <span style={{ color: "#22c55e", fontWeight: 700 }}>{t.places_disponibles}</span></p>
      {(t.duree || t.distance) && (
        <p style={{ color: "var(--text-tertiary)", fontSize: 13, margin: "4px 0 0" }}>
          {t.duree && <span>⏱ {t.duree}</span>}
          {t.duree && t.distance && <span style={{ margin: "0 8px", opacity: 0.3 }}>·</span>}
          {t.distance && <span>📍 {t.distance}</span>}
        </p>
      )}

      {isEditing && (
        <div style={{ marginTop: 16, padding: 16, background: "rgba(34,197,94,0.05)", borderRadius: 12, border: "1px solid rgba(34,197,94,0.2)" }}>
          <p style={{ color: "#22c55e", fontWeight: 700, marginBottom: 12, fontSize: 13 }}>{translate("mytrips.editTitle")}</p>
          <input value={editState.nouveauDepart} onChange={(e) => setters.setNouveauDepart(e.target.value)} placeholder={translate("publish.from")} style={inputModStyle} />
          <input value={editState.nouvelleDestination} onChange={(e) => setters.setNouvelleDestination(e.target.value)} placeholder={translate("publish.to")} style={inputModStyle} />
          <input type="datetime-local" value={editState.nouvelleDate} onChange={(e) => setters.setNouvelleDate(e.target.value)} style={inputModStyle} />
          <input type="number" value={editState.nouvellePlaces} onChange={(e) => setters.setNouvellePlaces(e.target.value)} placeholder={translate("publish.seats")} style={inputModStyle} />
          <input value={editState.nouvelleDuree} onChange={(e) => setters.setNouvelleDuree(e.target.value)} placeholder={translate("publish.durationPh")} style={inputModStyle} />
          <input value={editState.nouvelleDistance} onChange={(e) => setters.setNouvelleDistance(e.target.value)} placeholder={translate("publish.distancePh")} style={inputModStyle} />
          <div style={{ display: "flex", gap: 8, marginTop: 4 }}>
            <button onClick={() => onSave(t.id)} style={{ flex: 1, background: "linear-gradient(135deg,#22c55e,#16a34a)", color: "var(--text-primary)", padding: "10px", borderRadius: 8, border: "none", cursor: "pointer", fontWeight: 700, fontSize: 13 }}>{translate("mytrips.confirm")}</button>
            <button onClick={onCancel} style={{ flex: 1, background: "rgba(107,114,128,0.2)", color: "var(--text-secondary)", padding: "10px", borderRadius: 8, border: "1px solid var(--border-card)", cursor: "pointer", fontWeight: 600, fontSize: 13 }}>{translate("mytrips.cancel")}</button>
          </div>
        </div>
      )}

      <div style={{ display: "flex", gap: 10, marginTop: 14 }}>
        <button onClick={() => onEdit(t)} style={{ flex: 1, background: "rgba(59,130,246,0.15)", color: "#60A5FA", padding: "9px", borderRadius: 8, border: "1px solid rgba(59,130,246,0.3)", cursor: "pointer", fontWeight: 700, fontSize: 13, transition: "all 0.2s" }}>{translate("mytrips.edit")}</button>
        <button onClick={() => onDelete(t.id)} style={{ flex: 1, background: "rgba(239,68,68,0.1)", color: "#F87171", padding: "9px", borderRadius: 8, border: "1px solid rgba(239,68,68,0.25)", cursor: "pointer", fontWeight: 700, fontSize: 13, transition: "all 0.2s" }}>{translate("mytrips.delete")}</button>
      </div>
    </div>
  );
}
