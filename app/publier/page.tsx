"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Car, Pencil, Trash2, Camera } from "lucide-react";
import ParticleBackground from "@/components/ParticleBackground";
import { API_URL, authHeaders } from "@/lib/api";
import { compressImage } from "@/lib/compressImage";
import { useLanguage } from "@/contexts/LanguageContext";

export default function Publier() {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const fieldRefs = useRef<Record<string, HTMLInputElement | null>>({});
  const [depart, setDepart] = useState("");
  const [arrivee, setArrivee] = useState("");
  const [date, setDate] = useState("");
  const [places, setPlaces] = useState("");
  const [prix, setPrix] = useState("");
  const [duree, setDuree] = useState("");
  const [distance, setDistance] = useState("");
  const [photoTrajet, setPhotoTrajet] = useState("");
  const [chargement, setChargement] = useState(false);
  const [calcLoading, setCalcLoading] = useState(false);
  const [visible, setVisible] = useState(false);
  const [focusField, setFocusField] = useState("");
  const [message, setMessage] = useState("");
  const [messageOk, setMessageOk] = useState(true);
  const { t, lang } = useLanguage();

  useEffect(() => { setTimeout(() => setVisible(true), 100); }, []);

  const setFieldValue = (field: string, value: string, setter: (v: string) => void) => {
    setter(value);
    if (fieldRefs.current[field]) fieldRefs.current[field]!.value = value;
  };

  const geocode = async (ville: string) => {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(ville + ", Canada")}&format=json&limit=1`,
      { headers: { "Accept-Language": "fr" } }
    );
    const data = await res.json();
    if (!data[0]) throw new Error("introuvable");
    return { lat: parseFloat(data[0].lat), lon: parseFloat(data[0].lon) };
  };

  const calcRouteAuto = async (dep: string, arr: string) => {
    if (!dep.trim() || !arr.trim()) return;
    setCalcLoading(true);
    try {
      const [c1, c2] = await Promise.all([geocode(dep), geocode(arr)]);
      const res = await fetch(
        `https://router.project-osrm.org/route/v1/driving/${c1.lon},${c1.lat};${c2.lon},${c2.lat}?overview=false`
      );
      const data = await res.json();
      if (data.routes?.[0]) {
        const distKm = Math.round(data.routes[0].distance / 1000);
        const totalMin = Math.round(data.routes[0].duration / 60);
        const h = Math.floor(totalMin / 60);
        const min = totalMin % 60;
        setFieldValue("distance", `${distKm} km`, setDistance);
        setFieldValue("duree", h > 0 ? `${h}h ${min}min` : `${min}min`, setDuree);
        const tauxKm = distKm < 100 ? 0.12 : distKm < 300 ? 0.14 : 0.15;
        setFieldValue("prix", String(Math.round(distKm * tauxKm)), setPrix);
      }
    } catch { /* villes non trouvées, l'utilisateur remplit manuellement */ }
    setCalcLoading(false);
  };

  useEffect(() => {
    if (!depart.trim() || !arrivee.trim()) return;
    const timer = setTimeout(() => calcRouteAuto(depart, arrivee), 900);
    return () => clearTimeout(timer);
  }, [depart, arrivee]);

  const handlePhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImage(file, 1200, 0.75);
      setPhotoTrajet(compressed);
    } catch {
      setMessage(lang === "en" ? "Could not load photo." : "Impossible de charger la photo.");
      setMessageOk(false);
    }
  };

  const publier = async () => {
    const user = JSON.parse(localStorage.getItem("user") || "null");
    if (!user) { router.push("/login"); return; }
    const get = (f: string) => fieldRefs.current[f]?.value?.trim() || "";
    const dV = get("depart") || depart.trim();
    const aV = get("arrivee") || arrivee.trim();
    const dteV = get("date") || date;
    const pV = get("places") || places;
    const prV = get("prix") || prix;
    const duV = get("duree") || duree;
    const diV = get("distance") || distance;
    if (!dV || !aV || !dteV || !pV) {
      setMessage(t("publish.err.empty")); setMessageOk(false); return;
    }
    setChargement(true);
    try {
      const res = await fetch(`${API_URL}/trips`, {
        method: "POST", headers: authHeaders(),
        body: JSON.stringify({
          conducteur_id: user.id,
          lieu_depart: dV,
          destination: aV,
          date_depart: dteV,
          places_disponibles: parseInt(pV),
          prix: parseFloat(prV) || 0,
          photo_trajet: photoTrajet || null,
          duree: duV || null,
          distance: diV || null,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setMessage(t("publish.ok")); setMessageOk(true);
        setTimeout(() => router.push("/mes-trajets"), 1500);
      } else {
        setMessage("Erreur : " + data.message); setMessageOk(false);
      }
    } catch { setMessage(t("common.error")); setMessageOk(false); }
    setChargement(false);
  };

  const fieldStyle = (field: string): React.CSSProperties => ({
    width: "100%", padding: "14px 16px", borderRadius: 12,
    border: focusField === field ? "1px solid rgba(34,197,94,0.6)" : "1px solid var(--border-card)",
    background: "var(--bg-input)", color: "var(--text-primary)", fontSize: 15,
    boxSizing: "border-box", outline: "none",
    boxShadow: focusField === field ? "0 0 16px rgba(34,197,94,0.15)" : "none", transition: "all 0.3s",
  });

  const fields = [
    { label: t("publish.from"),  placeholder: t("publish.fromPh"),  type: "text",           setter: setDepart,  field: "depart"  },
    { label: t("publish.to"),    placeholder: t("publish.toPh"),    type: "text",           setter: setArrivee, field: "arrivee" },
    { label: t("publish.date"),  placeholder: "",                   type: "datetime-local", setter: setDate,    field: "date"    },
    { label: t("publish.seats"), placeholder: t("publish.seatsPh"), type: "number",         setter: setPlaces,  field: "places"  },
    { label: t("publish.price"),    placeholder: t("publish.pricePh"),    type: "number", setter: setPrix,     field: "prix"     },
    { label: t("publish.duration"), placeholder: t("publish.durationPh"), type: "text",   setter: setDuree,    field: "duree"    },
    { label: t("publish.distance"), placeholder: t("publish.distancePh"), type: "text",   setter: setDistance, field: "distance" },
  ];

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg-primary)", fontFamily: "'Inter', sans-serif", overflowX: "hidden", display: "flex", justifyContent: "center", alignItems: "center", padding: "24px" }}>
      <ParticleBackground />
      <div style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none", overflow: "hidden" }}>
        <div style={{ position: "absolute", width: 500, height: 500, top: -150, left: -100, borderRadius: "50%", background: "radial-gradient(circle,#22c55e 0%,#059669 50%,transparent 70%)", filter: "blur(80px)", opacity: 0.15 }} />
        <div style={{ position: "absolute", width: 400, height: 400, bottom: -100, right: -50, borderRadius: "50%", background: "radial-gradient(circle,#06b6d4 0%,#3b82f6 50%,transparent 70%)", filter: "blur(80px)", opacity: 0.1, animation: "auroraFloat 6s ease-in-out infinite" }} />
      </div>
      <div style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none", backgroundImage: "linear-gradient(rgba(34,197,94,0.03) 1px,transparent 1px),linear-gradient(90deg,rgba(34,197,94,0.03) 1px,transparent 1px)", backgroundSize: "60px 60px" }} />

      <div style={{ position: "relative", zIndex: 10, width: "100%", maxWidth: 520, opacity: visible ? 1 : 0, transform: visible ? "translateY(0)" : "translateY(30px)", transition: "all 0.8s cubic-bezier(0.23,1,0.32,1)" }}>
        <div style={{ background: "var(--bg-card)", backdropFilter: "blur(24px)", WebkitBackdropFilter: "blur(24px)", border: "1px solid rgba(34,197,94,0.2)", borderRadius: 24, padding: "44px 40px", boxShadow: "0 30px 80px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.05)", position: "relative" }}>
          <div style={{ position: "absolute", top: 0, left: 40, right: 40, height: 1, background: "linear-gradient(90deg,transparent,#22c55e,#06b6d4,transparent)" }} />

          <div style={{ textAlign: "center", marginBottom: 32 }}>
            <div style={{ width: 60, height: 60, background: "linear-gradient(135deg,#22c55e,#06b6d4)", borderRadius: 16, margin: "0 auto 16px", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 8px 24px rgba(34,197,94,0.4)" }}><Car size={26} color="white" strokeWidth={2.5} /></div>
            <h1 style={{ color: "var(--text-primary)", fontSize: "1.7rem", fontWeight: 900, margin: "0 0 6px", letterSpacing: "-0.5px" }}>{t("publish.title")}</h1>
            <p style={{ color: "rgba(34,197,94,0.6)", fontSize: "0.85rem", margin: 0 }}>{t("publish.subtitle")}</p>
          </div>

          {message && (
            <div style={{ background: messageOk ? "rgba(34,197,94,0.1)" : "rgba(239,68,68,0.1)", border: `1px solid ${messageOk ? "rgba(34,197,94,0.3)" : "rgba(239,68,68,0.3)"}`, color: "var(--text-primary)", padding: "12px 16px", borderRadius: 12, marginBottom: 20, fontSize: 14, textAlign: "center" }}>
              {message}
            </div>
          )}

          {fields.map(({ label, placeholder, type, setter, field }) => {
            const isAutoField = ["duree", "distance", "prix"].includes(field);
            return (
              <div key={field} style={{ marginBottom: 16 }}>
                <label style={{ color: "var(--text-tertiary)", fontSize: 11, fontWeight: 700, textTransform: "uppercase" as const, letterSpacing: 1, display: "flex", alignItems: "center", gap: 6, marginBottom: 8 }}>
                  {label}
                  {isAutoField && calcLoading && (
                    <span style={{ color: "rgba(34,197,94,0.7)", fontSize: 10, fontWeight: 600, fontStyle: "italic", textTransform: "none", letterSpacing: 0 }}>
                      ⟳ calcul en cours…
                    </span>
                  )}
                  {isAutoField && !calcLoading && (depart && arrivee) && (
                    <span style={{ color: "rgba(34,197,94,0.5)", fontSize: 10, fontWeight: 600, textTransform: "none", letterSpacing: 0 }}>
                      ✓ auto · modifiable
                    </span>
                  )}
                </label>
                <input ref={(el) => { fieldRefs.current[field] = el; }} type={type} placeholder={placeholder} onChange={(e) => setter(e.target.value)} onFocus={() => setFocusField(field)} onBlur={() => setFocusField("")} style={fieldStyle(field)} />
              </div>
            );
          })}

          {/* Upload photo voiture */}
          <div style={{ marginBottom: 20, marginTop: 4 }}>
            <label style={{ color: "var(--text-tertiary)", fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, display: "block", marginBottom: 8 }}>
              {lang === "en" ? "Car photo (optional)" : "Photo de la voiture (optionnel)"}
            </label>

            {photoTrajet ? (
              <div style={{ position: "relative", borderRadius: 12, overflow: "hidden", border: "1px solid rgba(34,197,94,0.3)" }}>
                <img src={photoTrajet} alt="voiture" style={{ width: "100%", height: 160, objectFit: "cover", display: "block" }} />
                <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.4)", display: "flex", gap: 10, alignItems: "center", justifyContent: "center", opacity: 0, transition: "opacity 0.2s" }}
                  onMouseEnter={e => (e.currentTarget.style.opacity = "1")}
                  onMouseLeave={e => (e.currentTarget.style.opacity = "0")}
                >
                  <button onClick={() => fileRef.current?.click()} style={{ display: "flex", alignItems: "center", gap: 6, background: "rgba(34,197,94,0.85)", color: "#fff", border: "none", borderRadius: 8, padding: "8px 16px", cursor: "pointer", fontWeight: 700, fontSize: 13 }}>
                    <Pencil size={13} /> {lang === "en" ? "Change" : "Changer"}
                  </button>
                  <button onClick={() => setPhotoTrajet("")} style={{ display: "flex", alignItems: "center", gap: 6, background: "rgba(239,68,68,0.85)", color: "#fff", border: "none", borderRadius: 8, padding: "8px 16px", cursor: "pointer", fontWeight: 700, fontSize: 13 }}>
                    <Trash2 size={13} /> {lang === "en" ? "Remove" : "Supprimer"}
                  </button>
                </div>
              </div>
            ) : (
              <div
                onClick={() => fileRef.current?.click()}
                style={{ border: "2px dashed rgba(34,197,94,0.25)", borderRadius: 12, padding: "28px 0", textAlign: "center", cursor: "pointer", transition: "all 0.3s", background: "rgba(34,197,94,0.03)" }}
                onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.borderColor = "rgba(34,197,94,0.5)"; (e.currentTarget as HTMLDivElement).style.background = "rgba(34,197,94,0.06)"; }}
                onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.borderColor = "rgba(34,197,94,0.25)"; (e.currentTarget as HTMLDivElement).style.background = "rgba(34,197,94,0.03)"; }}
              >
                <div style={{ marginBottom: 8, display: "flex", justifyContent: "center" }}><Camera size={28} color="rgba(34,197,94,0.6)" strokeWidth={1.5} /></div>
                <p style={{ color: "var(--text-tertiary)", fontSize: 13, margin: 0 }}>
                  {lang === "en" ? "Click to add a photo of your car" : "Cliquer pour ajouter une photo de votre voiture"}
                </p>
                <p style={{ color: "var(--text-muted)", fontSize: 11, margin: "4px 0 0" }}>JPG, PNG — max 3 Mo</p>
              </div>
            )}

            <input ref={fileRef} type="file" accept="image/*" onChange={handlePhoto} style={{ display: "none" }} />
          </div>

          <div style={{ height: 4 }} />

          <button onClick={publier} disabled={chargement} style={{ width: "100%", padding: "14px", borderRadius: 12, border: "none", background: chargement ? "rgba(34,197,94,0.4)" : "linear-gradient(135deg,#22c55e,#16a34a)", color: "var(--text-primary)", fontSize: 16, fontWeight: 700, cursor: chargement ? "not-allowed" : "pointer", boxShadow: chargement ? "none" : "0 8px 24px rgba(34,197,94,0.35)", transition: "all 0.3s" }}>
            {chargement ? t("publish.loading") : t("publish.submit")}
          </button>

          <p style={{ textAlign: "center", marginTop: 18 }}>
            <a href="/dashboard-driver" style={{ color: "var(--text-muted)", fontSize: 13, textDecoration: "none" }}>{t("nav.dashboard")}</a>
          </p>
        </div>
      </div>

      <style>{`@keyframes auroraFloat { 0%,100% { transform:translateY(0); } 50% { transform:translateY(-20px); } } `}</style>
    </div>
  );
}
