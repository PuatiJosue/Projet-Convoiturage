"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import ParticleBackground from "@/components/ParticleBackground";
import { useLanguage } from "@/contexts/LanguageContext";

type Demande = { passager: string; chauffeur: string; depart: string; prix: string; message: string; };

export default function Demandes() {
  const router = useRouter();
  const [demandes, setDemandes] = useState<Demande[]>([]);
  const { t } = useLanguage();

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user") || "null");
    if (!user) { router.push("/login"); return; }
    const all: Demande[] = JSON.parse(localStorage.getItem("demandes") || "[]");
    setDemandes(all.filter((d) => d.chauffeur === user?.nom));
  }, [router]);

  const ouvrirChat = (passager: string) => { router.push(`/chat?with=${passager}`); };

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg-primary)", fontFamily: "'Inter', sans-serif", overflowX: "hidden" }}>
      <ParticleBackground />
      <div style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none", overflow: "hidden" }}>
        <div style={{ position: "absolute", width: 500, height: 500, top: -150, left: -100, borderRadius: "50%", background: "radial-gradient(circle,#22c55e 0%,#059669 50%,transparent 70%)", filter: "blur(80px)", opacity: 0.15 }} />
        <div style={{ position: "absolute", width: 400, height: 400, bottom: -100, right: -50, borderRadius: "50%", background: "radial-gradient(circle,#06b6d4 0%,#3b82f6 50%,transparent 70%)", filter: "blur(80px)", opacity: 0.1, animation: "auroraFloat 6s ease-in-out infinite" }} />
      </div>
      <div style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none", backgroundImage: "linear-gradient(rgba(34,197,94,0.03) 1px,transparent 1px),linear-gradient(90deg,rgba(34,197,94,0.03) 1px,transparent 1px)", backgroundSize: "60px 60px" }} />

      <nav style={{ position: "sticky", top: 0, zIndex: 50, background: "var(--bg-nav)", backdropFilter: "blur(20px)", borderBottom: "1px solid rgba(34,197,94,0.15)" }}>
        <div style={{ maxWidth: 900, margin: "0 auto", padding: "0 24px", display: "flex", alignItems: "center", justifyContent: "space-between", height: 64 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: "linear-gradient(135deg,#22c55e,#06b6d4)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, color: "var(--text-primary)", fontSize: 12 }}>MT</div>
            <span style={{ color: "var(--text-primary)", fontWeight: 800, fontSize: 16 }}>Move Together</span>
          </div>
          <a href="/dashboard-driver" style={{ color: "var(--text-secondary)", textDecoration: "none", padding: "7px 12px", borderRadius: 8, fontSize: 13 }}>{t("demandes.back")}</a>
        </div>
      </nav>

      <div style={{ position: "relative", zIndex: 10, padding: "40px 24px", maxWidth: 700, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 36 }}>
          <h2 style={{ color: "var(--text-primary)", fontSize: "1.9rem", fontWeight: 900, margin: "0 0 8px", letterSpacing: "-0.5px" }}>{t("demandes.title")}</h2>
          <p style={{ color: "rgba(34,197,94,0.6)", fontSize: 14, margin: 0 }}>{demandes.length}</p>
        </div>

        {demandes.length === 0 ? (
          <div style={{ textAlign: "center", padding: "60px 0", borderRadius: 16, background: "rgba(255,255,255,0.02)", border: "1px solid var(--border-card)" }}>
            <p style={{ color: "var(--text-muted)", fontSize: 15 }}>{t("demandes.empty")}</p>
          </div>
        ) : (
          demandes.map((d, i) => <DemandeCard key={i} d={d} onChat={ouvrirChat} />)
        )}
      </div>

      <style>{`@keyframes auroraFloat { 0%,100% { transform:translateY(0); } 50% { transform:translateY(-20px); } }`}</style>
    </div>
  );
}

function DemandeCard({ d, onChat }: { d: Demande; onChat: (p: string) => void }) {
  const [hovered, setHovered] = useState(false);
  const { t } = useLanguage();
  return (
    <div
      onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
      style={{ background: hovered ? "rgba(255,255,255,0.06)" : "rgba(255,255,255,0.03)", backdropFilter: "blur(20px)", borderRadius: 16, padding: 20, marginBottom: 14, border: hovered ? "1px solid rgba(34,197,94,0.35)" : "1px solid rgba(255,255,255,0.07)", boxShadow: hovered ? "0 20px 40px rgba(34,197,94,0.1)" : "0 4px 16px rgba(0,0,0,0.2)", transition: "all 0.3s", position: "relative", overflow: "hidden" }}
    >
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 1, background: hovered ? "linear-gradient(90deg,transparent,#22c55e,#06b6d4,transparent)" : "transparent", transition: "all 0.3s" }} />
      <p style={{ color: "var(--text-primary)", fontWeight: 700, fontSize: 15, margin: "0 0 8px" }}>{t("demandes.passenger")} : <span style={{ color: "#22c55e" }}>{d.passager}</span></p>
      {d.depart && <p style={{ color: "var(--text-tertiary)", fontSize: 13, margin: "0 0 4px" }}>{t("demandes.depart")} : {d.depart}</p>}
      {d.prix && <p style={{ color: "var(--text-tertiary)", fontSize: 13, margin: "0 0 14px" }}>{t("demandes.price")} : <span style={{ color: "#FCD34D", fontWeight: 700 }}>{d.prix} $</span></p>}
      <button onClick={() => onChat(d.passager)} style={{ width: "100%", padding: "10px", borderRadius: 10, border: "1px solid rgba(34,197,94,0.4)", background: hovered ? "linear-gradient(135deg,#22c55e,#16a34a)" : "rgba(34,197,94,0.12)", color: "var(--text-primary)", fontWeight: 700, fontSize: 13, cursor: "pointer", transition: "all 0.3s" }}>
        {t("driver.contact")} {d.passager} →
      </button>
    </div>
  );
}
