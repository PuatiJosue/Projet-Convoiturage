"use client";

import { useRef } from "react";
import { Pencil, Camera, Info, X } from "lucide-react";
import { compressImage } from "@/lib/compressImage";

export function DriverSection({ typeVoiture, setTypeVoiture, plaque, setPlaque, numPermis, setNumPermis, photoPermis, setPhotoPermis, lang, onMessage, inputStyle, labelStyle, setFocusField }: {
  typeVoiture: string; setTypeVoiture: (v: string) => void;
  plaque: string; setPlaque: (v: string) => void;
  numPermis: string; setNumPermis: (v: string) => void;
  photoPermis: string; setPhotoPermis: (v: string) => void;
  lang: string;
  onMessage: (msg: string, ok: boolean) => void;
  inputStyle: (field: string) => React.CSSProperties;
  labelStyle: React.CSSProperties;
  setFocusField: (f: string) => void;
}) {
  const permisRef = useRef<HTMLInputElement>(null);

  const handlePermis = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try { setPhotoPermis(await compressImage(file, 1200, 0.8)); }
    catch { onMessage(lang === "en" ? "Could not load photo." : "Impossible de charger la photo.", false); }
  };

  return (
    <>
      <div style={{ margin: "24px 0 16px", padding: "1px 0", borderTop: "1px solid rgba(124,58,237,0.2)" }} />
      <p style={{ color: "#A78BFA", fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: 2, marginBottom: 16 }}>Informations conducteur</p>

      <div className="driver-fields-grid">
        <div>
          <label style={labelStyle}>Type de véhicule</label>
          <input type="text" value={typeVoiture} placeholder="ex : Toyota Corolla 2020" onChange={e => setTypeVoiture(e.target.value)} onFocus={() => setFocusField("voiture")} onBlur={() => setFocusField("")} style={inputStyle("voiture")} />
        </div>
        <div>
          <label style={labelStyle}>Plaque d&apos;immatriculation</label>
          <input type="text" value={plaque} placeholder="ex : ABC-1234" onChange={e => setPlaque(e.target.value.toUpperCase())} onFocus={() => setFocusField("plaque")} onBlur={() => setFocusField("")} style={inputStyle("plaque")} />
        </div>
      </div>

      <div style={{ marginBottom: 16 }}>
        <label style={labelStyle}>Numéro de permis de conduire</label>
        <input type="text" value={numPermis} placeholder="ex : A1234-56789-00000" onChange={e => setNumPermis(e.target.value)} onFocus={() => setFocusField("permis")} onBlur={() => setFocusField("")} style={inputStyle("permis")} />
      </div>

      <div style={{ marginBottom: 16 }}>
        <label style={labelStyle}>Photo du permis de conduire</label>
        {photoPermis ? (
          <div style={{ position: "relative", borderRadius: 12, overflow: "hidden", border: "1px solid rgba(34,197,94,0.3)", marginBottom: 8 }}>
            <img src={photoPermis} alt="permis" style={{ width: "100%", maxHeight: 180, objectFit: "contain", background: "rgba(0,0,0,0.4)", display: "block" }} />
            <div
              style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.5)", display: "flex", gap: 10, alignItems: "center", justifyContent: "center", opacity: 0, transition: "opacity 0.2s" }}
              onMouseEnter={e => (e.currentTarget.style.opacity = "1")}
              onMouseLeave={e => (e.currentTarget.style.opacity = "0")}
            >
              <button onClick={() => permisRef.current?.click()} style={{ display: "flex", alignItems: "center", gap: 6, background: "rgba(34,197,94,0.85)", color: "#fff", border: "none", borderRadius: 8, padding: "8px 14px", cursor: "pointer", fontWeight: 700, fontSize: 13 }}>
                <Pencil size={12} /> Changer
              </button>
              <button onClick={() => setPhotoPermis("")} style={{ display: "flex", alignItems: "center", gap: 6, background: "rgba(239,68,68,0.85)", color: "#fff", border: "none", borderRadius: 8, padding: "8px 14px", cursor: "pointer", fontWeight: 700, fontSize: 13 }}>
                <X size={12} /> Supprimer
              </button>
            </div>
          </div>
        ) : (
          <div
            onClick={() => permisRef.current?.click()}
            style={{ border: "2px dashed rgba(34,197,94,0.25)", borderRadius: 12, padding: "24px 0", textAlign: "center", cursor: "pointer", transition: "all 0.3s", background: "rgba(34,197,94,0.03)" }}
            onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.borderColor = "rgba(34,197,94,0.5)"; (e.currentTarget as HTMLDivElement).style.background = "rgba(34,197,94,0.06)"; }}
            onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.borderColor = "rgba(34,197,94,0.25)"; (e.currentTarget as HTMLDivElement).style.background = "rgba(34,197,94,0.03)"; }}
          >
            <div style={{ marginBottom: 8, display: "flex", justifyContent: "center" }}><Camera size={26} color="rgba(34,197,94,0.6)" strokeWidth={1.5} /></div>
            <p style={{ color: "var(--text-tertiary)", fontSize: 13, margin: 0 }}>Cliquer pour uploader votre permis de conduire</p>
            <p style={{ color: "var(--text-muted)", fontSize: 11, margin: "4px 0 0" }}>JPG, PNG — max 5 Mo</p>
          </div>
        )}
        <input ref={permisRef} type="file" accept="image/*" onChange={handlePermis} style={{ display: "none" }} />
      </div>

      <div style={{ background: "rgba(245,158,11,0.06)", border: "1px solid rgba(245,158,11,0.2)", borderRadius: 12, padding: "12px 16px", marginBottom: 16, fontSize: 13, color: "var(--text-tertiary)", lineHeight: 1.5 }}>
        <Info size={13} style={{ display: "inline", verticalAlign: "middle", marginRight: 6 }} /> Votre identité sera vérifiée par l&apos;équipe Move Together après soumission de vos informations.
      </div>
    </>
  );
}
