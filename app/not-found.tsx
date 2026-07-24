"use client";

import { useEffect, useState } from "react";
import ParticleBackground from "@/components/ParticleBackground";

export default function NotFound() {
  const [visible, setVisible] = useState(false);
  useEffect(() => { setTimeout(() => setVisible(true), 80); }, []);

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg-primary)", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", fontFamily: "'Inter', sans-serif", padding: 24, overflowX: "hidden" }}>
      <ParticleBackground count={40} />

      <div style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none", overflow: "hidden" }}>
        <div style={{ position: "absolute", width: 500, height: 500, top: -150, left: -100, borderRadius: "50%", background: "radial-gradient(circle,#7C3AED 0%,#4F46E5 50%,transparent 70%)", filter: "blur(80px)", opacity: 0.15 }} />
        <div style={{ position: "absolute", width: 400, height: 400, bottom: -100, right: -50, borderRadius: "50%", background: "radial-gradient(circle,#EC4899 0%,#8B5CF6 50%,transparent 70%)", filter: "blur(80px)", opacity: 0.1, animation: "auroraFloat 6s ease-in-out infinite" }} />
      </div>
      <div style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none", backgroundImage: "linear-gradient(rgba(124,58,237,0.03) 1px,transparent 1px),linear-gradient(90deg,rgba(124,58,237,0.03) 1px,transparent 1px)", backgroundSize: "60px 60px" }} />

      <div style={{ position: "relative", zIndex: 10, textAlign: "center", maxWidth: 480, opacity: visible ? 1 : 0, transform: visible ? "translateY(0)" : "translateY(24px)", transition: "all 0.7s cubic-bezier(0.23,1,0.32,1)" }}>

        <div style={{ fontSize: 96, marginBottom: 8, lineHeight: 1 }}>🚗</div>

        <div style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "5px 16px", borderRadius: 20, background: "rgba(239,68,68,0.12)", border: "1px solid rgba(239,68,68,0.3)", color: "#F87171", fontSize: 11, fontWeight: 700, letterSpacing: 2, textTransform: "uppercase", marginBottom: 20 }}>
          Erreur 404
        </div>

        <h1 style={{ color: "var(--text-primary)", fontSize: "clamp(2rem,6vw,3rem)", fontWeight: 900, margin: "0 0 12px", letterSpacing: "-1px" }}>
          Route introuvable
        </h1>
        <p style={{ color: "var(--text-tertiary)", fontSize: 15, lineHeight: 1.7, margin: "0 0 36px" }}>
          Cette page n&apos;existe pas ou a été déplacée.<br />
          Retourne à l&apos;accueil pour continuer ton trajet.
        </p>

        <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
          <a href="/" style={{ background: "linear-gradient(135deg,#7C3AED,#EC4899)", color: "var(--text-primary)", padding: "13px 28px", borderRadius: 12, fontSize: 14, fontWeight: 700, textDecoration: "none", boxShadow: "0 8px 24px rgba(124,58,237,0.35)", transition: "all 0.3s" }}>
            🏠 Accueil
          </a>
          <a href="/login" style={{ background: "rgba(255,255,255,0.05)", color: "var(--text-secondary)", padding: "13px 28px", borderRadius: 12, fontSize: 14, fontWeight: 600, textDecoration: "none", border: "1px solid var(--border-card)", transition: "all 0.3s" }}>
            Se connecter
          </a>
        </div>

        <p style={{ color: "var(--text-muted)", fontSize: 12, marginTop: 40 }}>
          Move Together © {new Date().getFullYear()}
        </p>
      </div>

      <style>{`@keyframes auroraFloat { 0%,100% { transform:translateY(0); } 50% { transform:translateY(-20px); } }`}</style>
    </div>
  );
}
