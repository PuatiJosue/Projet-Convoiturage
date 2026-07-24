"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { LogOut, Star, MapPin } from "lucide-react";
import ParticleBackground from "@/components/ParticleBackground";
import TripMap from "@/components/TripMap";
import { API_URL, authHeaders } from "@/lib/api";
import { useLanguage } from "@/contexts/LanguageContext";

interface Trajet { id: number; lieu_depart: string; destination: string; conducteur: string; date_depart: string; places_disponibles: number; prix: number; note_moyenne: number | null; nb_avis: number; photo_trajet?: string | null; }
interface User { id: number; nom: string; role: string; }

export default function Search() {
  const [depart, setDepart] = useState("");
  const [destination, setDestination] = useState("");
  const [date, setDate] = useState("");
  const [resultats, setResultats] = useState<Trajet[]>([]);
  const [chargement, setChargement] = useState(false);
  const [rechercheEffectuee, setRechercheEffectuee] = useState(false);
  const [message, setMessage] = useState("");
  const [messageOk, setMessageOk] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [focusField, setFocusField] = useState("");
  const router = useRouter();
  const { t } = useLanguage();

  useEffect(() => {
    const u: User = JSON.parse(localStorage.getItem("user") || "null");
    if (!u) { router.push("/login"); return; }
    setUser(u);
  }, [router]);

  const rechercher = async () => {
    setChargement(true); setRechercheEffectuee(true);
    try {
      const params = new URLSearchParams();
      if (depart) params.append("depart", depart);
      if (destination) params.append("destination", destination);
      if (date) params.append("date", date);
      const res = await fetch(`${API_URL}/trips/search?${params.toString()}`);
      const data = await res.json();
      setResultats(data);
    } catch (err) { console.error(err); }
    setChargement(false);
  };

  const reserver = async (tripId: number) => {
    if (!user) { router.push("/login"); return; }
    const trip = resultats.find((t) => t.id === tripId);
    try {
      // Trajet payant → paiement Stripe (même logique que le tableau de bord passager)
      if (trip && trip.prix && trip.prix > 0) {
        const res = await fetch(`${API_URL}/create-checkout-session`, {
          method: "POST", headers: authHeaders(),
          body: JSON.stringify({
            trip_id: tripId, passager_id: user.id,
            success_url: `${window.location.origin}/paiement-succes`,
            cancel_url: `${window.location.origin}/search`,
          }),
        });
        const data = await res.json();
        if (res.ok && data.url) { window.location.href = data.url; return; }
        setMessage("Erreur : " + data.message); setMessageOk(false); setTimeout(() => setMessage(""), 3000);
        return;
      }
      // Trajet gratuit → réservation directe
      const res = await fetch(`${API_URL}/reservations`, {
        method: "POST", headers: authHeaders(),
        body: JSON.stringify({ trip_id: tripId, passager_id: user.id }),
      });
      const data = await res.json();
      if (res.ok) { setMessage(t("search.msgOk")); setMessageOk(true); setTimeout(() => setMessage(""), 4000); rechercher(); }
      else { setMessage("Erreur : " + data.message); setMessageOk(false); setTimeout(() => setMessage(""), 3000); }
    } catch (err) { console.error(err); }
  };

  const deconnecter = () => { localStorage.removeItem("user"); localStorage.removeItem("token"); document.cookie = "mt_role=; path=/; max-age=0; SameSite=Lax"; router.push("/login"); };

  const inputStyle = (field: string): React.CSSProperties => ({
    width: "100%", padding: "13px 14px", borderRadius: 12, border: focusField === field ? "1px solid rgba(124,58,237,0.6)" : "1px solid var(--border-card)", background: "var(--bg-input)", color: "var(--text-primary)", fontSize: 14, boxSizing: "border-box", outline: "none", boxShadow: focusField === field ? "0 0 16px rgba(124,58,237,0.15)" : "none", transition: "all 0.3s",
  });

  const fields = [
    { label: t("search.from"), placeholder: t("search.fromPh"), type: "text", setter: setDepart, field: "depart" },
    { label: t("search.to"), placeholder: t("search.toPh"), type: "text", setter: setDestination, field: "dest" },
    { label: t("search.date"), placeholder: "", type: "date", setter: setDate, field: "date" },
  ];

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg-primary)", fontFamily: "'Inter', sans-serif", overflowX: "hidden" }}>
      <ParticleBackground />
      <div style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none", overflow: "hidden" }}>
        <div style={{ position: "absolute", width: 500, height: 500, top: -150, left: -100, borderRadius: "50%", background: "radial-gradient(circle,#7C3AED 0%,#4F46E5 50%,transparent 70%)", filter: "blur(80px)", opacity: 0.15 }} />
        <div style={{ position: "absolute", width: 400, height: 400, bottom: -100, right: -50, borderRadius: "50%", background: "radial-gradient(circle,#EC4899 0%,#8B5CF6 50%,transparent 70%)", filter: "blur(80px)", opacity: 0.1, animation: "auroraFloat 6s ease-in-out infinite" }} />
      </div>
      <div style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none", backgroundImage: "linear-gradient(rgba(124,58,237,0.03) 1px,transparent 1px),linear-gradient(90deg,rgba(124,58,237,0.03) 1px,transparent 1px)", backgroundSize: "60px 60px" }} />

      <nav style={{ position: "sticky", top: 0, zIndex: 50, background: "var(--bg-nav)", backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)", borderBottom: "1px solid rgba(124,58,237,0.15)" }}>
        <div style={{ maxWidth: 900, margin: "0 auto", padding: "0 24px", display: "flex", alignItems: "center", justifyContent: "space-between", height: 64 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: "linear-gradient(135deg,#7C3AED,#EC4899)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, color: "var(--text-primary)", fontSize: 12 }}>MT</div>
            <span style={{ color: "var(--text-primary)", fontWeight: 800, fontSize: 16 }}>Move Together</span>
          </div>
          <div className="page-nav-links">
            <a href="/dashboard-passenger" style={{ color: "var(--text-secondary)", textDecoration: "none", padding: "7px 12px", borderRadius: 8, fontSize: 13 }}>{t("nav.dashboard")}</a>
            <a href="/mes-reservations" style={{ color: "var(--text-secondary)", textDecoration: "none", padding: "7px 12px", borderRadius: 8, fontSize: 13 }}>{t("nav.myReservations")}</a>
            <a href="/historique" style={{ color: "var(--text-secondary)", textDecoration: "none", padding: "7px 12px", borderRadius: 8, fontSize: 13 }}>{t("nav.history")}</a>
            <button onClick={deconnecter} style={{ display: "flex", alignItems: "center", gap: 6, color: "#F87171", background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.25)", borderRadius: 8, padding: "7px 14px", cursor: "pointer", fontSize: 13, fontWeight: 600 }}><LogOut size={14} /> {t("nav.logout")}</button>
          </div>
        </div>
      </nav>

      <div style={{ position: "relative", zIndex: 10, padding: "40px 24px", maxWidth: 900, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 36 }}>
          <h2 style={{ color: "var(--text-primary)", fontSize: "1.9rem", fontWeight: 900, margin: "0 0 8px", letterSpacing: "-0.5px" }}>{t("search.title")}</h2>
          <p style={{ color: "rgba(167,139,250,0.6)", fontSize: 14, margin: 0 }}>{t("search.subtitle")}</p>
        </div>

        <div style={{ background: "var(--bg-card)", backdropFilter: "blur(20px)", borderRadius: 18, padding: 28, border: "1px solid rgba(124,58,237,0.15)", marginBottom: 32, boxShadow: "inset 0 1px 0 rgba(255,255,255,0.05)" }}>
          <div className="search-fields">
            {fields.map(({ label, placeholder, type, setter, field }) => (
              <div key={field}>
                <label style={{ color: "var(--text-tertiary)", fontSize: 11, fontWeight: 700, textTransform: "uppercase" as const, letterSpacing: 1, display: "block", marginBottom: 8 }}>{label}</label>
                <input type={type} placeholder={placeholder} value={field === "depart" ? depart : field === "dest" ? destination : date} onChange={(e) => setter(e.target.value)} onFocus={() => setFocusField(field)} onBlur={() => setFocusField("")} style={inputStyle(field)} />
              </div>
            ))}
          </div>
          <button onClick={rechercher} disabled={chargement} style={{ width: "100%", padding: "14px", borderRadius: 12, border: "none", background: chargement ? "rgba(124,58,237,0.4)" : "linear-gradient(135deg,#7C3AED,#EC4899)", color: "var(--text-primary)", fontSize: 15, fontWeight: 700, cursor: chargement ? "not-allowed" : "pointer", boxShadow: chargement ? "none" : "0 8px 24px rgba(124,58,237,0.3)", transition: "all 0.3s" }}>
            {chargement ? t("search.loading") : t("search.btn")}
          </button>
        </div>

        {message && (
          <div style={{ background: messageOk ? "rgba(34,197,94,0.1)" : "rgba(239,68,68,0.1)", border: `1px solid ${messageOk ? "rgba(34,197,94,0.3)" : "rgba(239,68,68,0.3)"}`, color: "var(--text-primary)", padding: "12px 20px", borderRadius: 12, textAlign: "center", marginBottom: 24, fontSize: 14 }}>{message}</div>
        )}

        {rechercheEffectuee && resultats.length === 0 && !chargement && (
          <div style={{ textAlign: "center", padding: "60px 0", borderRadius: 16, background: "rgba(255,255,255,0.02)", border: "1px solid var(--border-card)" }}>
            <p style={{ color: "var(--text-muted)", fontSize: 15 }}>{t("search.noResult")}</p>
            <p style={{ color: "var(--text-muted)", fontSize: 13, marginTop: 8 }}>{t("search.noResultHint")}</p>
          </div>
        )}

        {resultats.length > 0 && (
          <>
            <p style={{ color: "rgba(167,139,250,0.6)", fontSize: 13, marginBottom: 16 }}>
              {resultats.length} {resultats.length > 1 ? t("grid.countN") : t("grid.count1")}
            </p>
            <div className="trip-grid">
              {resultats.map((trip) => <SearchCard key={trip.id} trip={trip} onReserve={reserver} onChat={() => router.push(`/chat?with=${trip.conducteur}`)} t={t as (k: string) => string} />)}
            </div>
          </>
        )}
      </div>

      <style>{`@keyframes auroraFloat { 0%,100% { transform:translateY(0); } 50% { transform:translateY(-20px); } } `}</style>
    </div>
  );
}

function SearchCard({ trip, onReserve, onChat, t }: { trip: Trajet; onReserve: (id: number) => void; onChat: () => void; t: (k: string) => string }) {
  const [hovered, setHovered] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [carteOuverte, setCarteOuverte] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const seats = trip.places_disponibles;
  const seatColor = seats <= 1 ? "#F87171" : seats <= 2 ? "#FBBF24" : "#34D399";

  return (
    <div ref={ref} style={{ perspective: "1000px" }}
      onMouseEnter={() => setHovered(true)}
      onMouseMove={(e) => { if (!ref.current) return; const rect = ref.current.getBoundingClientRect(); setTilt({ x: ((e.clientX - rect.left) / rect.width - 0.5) * 12, y: -((e.clientY - rect.top) / rect.height - 0.5) * 12 }); }}
      onMouseLeave={() => { setHovered(false); setTilt({ x: 0, y: 0 }); }}
    >
      <div style={{ transform: `rotateX(${tilt.y}deg) rotateY(${tilt.x}deg)`, transformStyle: "preserve-3d", background: hovered ? "rgba(255,255,255,0.07)" : "rgba(255,255,255,0.03)", backdropFilter: "blur(20px)", border: hovered ? "1px solid rgba(124,58,237,0.45)" : "1px solid rgba(255,255,255,0.07)", borderRadius: 16, overflow: "hidden", boxShadow: hovered ? "0 25px 50px rgba(124,58,237,0.15)" : "0 4px 20px rgba(0,0,0,0.2)", transition: "all 0.3s cubic-bezier(0.23,1,0.32,1)", position: "relative" }}>

        {/* Ligne de lumière haut */}
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 1, background: hovered ? "linear-gradient(90deg,transparent,#7C3AED,#EC4899,transparent)" : "transparent", transition: "all 0.3s", zIndex: 2 }} />

        {/* Photo voiture (si disponible) */}
        {trip.photo_trajet && (
          <div style={{ position: "relative", height: 140, overflow: "hidden" }}>
            <img src={trip.photo_trajet} alt="voiture" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
            <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to bottom, transparent 50%, rgba(7,9,26,0.8) 100%)" }} />
          </div>
        )}

        <div style={{ padding: 20 }}>
          <h3 style={{ color: "var(--text-primary)", fontWeight: 700, fontSize: 15, margin: "0 0 12px" }}>
            <span style={{ color: "#A78BFA" }}>{trip.lieu_depart}</span> <span style={{ color: "var(--text-muted)" }}>—</span> {trip.destination}
          </h3>

          <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 16 }}>
            <p style={{ color: "var(--text-tertiary)", fontSize: 13, margin: 0 }}>
              <span style={{ color: "var(--text-muted)", fontSize: 10, textTransform: "uppercase", letterSpacing: 1 }}>{t("search.driver")}</span><br />
              <span style={{ color: "var(--text-primary)", fontWeight: 600 }}>{trip.conducteur}</span>
            </p>
            <p style={{ color: "var(--text-tertiary)", fontSize: 13, margin: 0 }}>
              <span style={{ color: "var(--text-muted)", fontSize: 10, textTransform: "uppercase", letterSpacing: 1 }}>{t("search.date2")}</span><br />
              {new Date(trip.date_depart).toLocaleDateString("fr-CA", { weekday: "long", year: "numeric", month: "long", day: "numeric" })} {new Date(trip.date_depart).toLocaleTimeString("fr-CA", { hour: "2-digit", minute: "2-digit" })}
            </p>
            <div style={{ display: "flex", gap: 16, flexWrap: "wrap" as const }}>
              <p style={{ margin: 0 }}>
                <span style={{ color: "var(--text-muted)", fontSize: 10, textTransform: "uppercase", letterSpacing: 1 }}>{t("search.seats")}</span><br />
                <span style={{ color: seatColor, fontWeight: 700, fontSize: 16 }}>{seats} {t("trip.available")}{seats > 1 ? "s" : ""}</span>
              </p>
              <p style={{ margin: 0 }}>
                <span style={{ color: "var(--text-muted)", fontSize: 10, textTransform: "uppercase", letterSpacing: 1 }}>{t("search.price")}</span><br />
                <span style={{ color: "#34D399", fontWeight: 700, fontSize: 16 }}>{trip.prix > 0 ? `${trip.prix} $` : t("search.free")}</span>
              </p>
              <p style={{ margin: 0 }}>
                <span style={{ color: "var(--text-muted)", fontSize: 10, textTransform: "uppercase", letterSpacing: 1 }}>Rating</span><br />
                {trip.note_moyenne != null
                  ? <span style={{ color: "#FBBF24", fontWeight: 700, fontSize: 15, display: "flex", alignItems: "center", gap: 4 }}><Star size={13} fill="#FBBF24" strokeWidth={0} /> {Number(trip.note_moyenne).toFixed(1)} <span style={{ color: "var(--text-muted)", fontSize: 12, fontWeight: 400 }}>({trip.nb_avis})</span></span>
                  : <span style={{ color: "var(--text-muted)", fontSize: 13 }}>—</span>
                }
              </p>
            </div>
          </div>

          {/* Carte dépliable */}
          <button
            onClick={() => setCarteOuverte(v => !v)}
            style={{ width: "100%", marginBottom: 10, padding: "8px", borderRadius: 10, border: "1px solid rgba(6,182,212,0.25)", background: carteOuverte ? "rgba(6,182,212,0.12)" : "rgba(6,182,212,0.06)", color: "#67E8F9", fontWeight: 600, fontSize: 12, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 6, transition: "all 0.3s" }}
          >
            <MapPin size={13} /> {carteOuverte ? "Masquer la carte" : `Voir le départ — ${trip.lieu_depart}`}
            <span style={{ transform: carteOuverte ? "rotate(180deg)" : "rotate(0deg)", transition: "transform 0.3s", fontSize: 10 }}>▼</span>
          </button>

          {carteOuverte && (
            <div style={{ marginBottom: 12 }}>
              <TripMap ville={trip.lieu_depart} label={`Départ : ${trip.lieu_depart}`} height={190} />
            </div>
          )}

          <div style={{ display: "flex", gap: 8 }}>
            <button onClick={() => onReserve(trip.id)} style={{ flex: 1, background: hovered ? "linear-gradient(135deg,#7C3AED,#EC4899)" : "rgba(124,58,237,0.2)", color: "var(--text-primary)", padding: "10px", borderRadius: 10, border: "1px solid rgba(124,58,237,0.4)", cursor: "pointer", fontWeight: 700, fontSize: 13, boxShadow: hovered ? "0 8px 20px rgba(124,58,237,0.3)" : "none", transition: "all 0.3s" }}>{t("search.reserve")}</button>
            <button onClick={onChat} style={{ flex: 1, background: "rgba(59,130,246,0.12)", color: "#60A5FA", padding: "10px", borderRadius: 10, border: "1px solid rgba(59,130,246,0.25)", cursor: "pointer", fontWeight: 700, fontSize: 13, transition: "all 0.3s" }}>{t("nav.chat")}</button>
          </div>
        </div>
      </div>
    </div>
  );
}
