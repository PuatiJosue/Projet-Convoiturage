"use client";

import { useEffect, useRef, useState, type ComponentType } from "react";
import { Map, ClipboardList, MessageCircle } from "lucide-react";
import ParticleBackground from "@/components/ParticleBackground";
import { useLanguage } from "@/contexts/LanguageContext";

export default function Home() {
  const [visible, setVisible] = useState(false);
  const { t } = useLanguage();
  useEffect(() => { setTimeout(() => setVisible(true), 100); }, []);

  const features: { icon: ComponentType<{ size?: number; color?: string; strokeWidth?: number }>; title: string; desc: string; gradient: string; glow: string; accent: string }[] = [
    { icon: Map,           title: t("home.feat.trips"), desc: t("home.feat.trips.desc"), gradient: "linear-gradient(135deg,#7C3AED,#4F46E5)", glow: "rgba(124,58,237,0.5)", accent: "#A78BFA" },
    { icon: ClipboardList, title: t("home.feat.res"),   desc: t("home.feat.res.desc"),   gradient: "linear-gradient(135deg,#EC4899,#8B5CF6)", glow: "rgba(236,72,153,0.5)", accent: "#F9A8D4" },
    { icon: MessageCircle, title: t("home.feat.chat"),  desc: t("home.feat.chat.desc"),  gradient: "linear-gradient(135deg,#06B6D4,#3B82F6)", glow: "rgba(6,182,212,0.5)", accent: "#67E8F9" },
  ];

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg-primary)", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", padding: "24px", fontFamily: "'Inter', sans-serif", overflowX: "hidden" }}>
      <ParticleBackground count={70} />

      <div style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none", overflow: "hidden" }}>
        <div style={{ position: "absolute", width: 600, height: 600, top: -200, left: -100, borderRadius: "50%", background: "radial-gradient(circle,#7C3AED 0%,#4F46E5 50%,transparent 70%)", filter: "blur(80px)", opacity: 0.2 }} />
        <div style={{ position: "absolute", width: 500, height: 500, top: "10%", right: -100, borderRadius: "50%", background: "radial-gradient(circle,#EC4899 0%,#8B5CF6 50%,transparent 70%)", filter: "blur(80px)", opacity: 0.15, animation: "auroraFloat 6s ease-in-out infinite" }} />
        <div style={{ position: "absolute", width: 600, height: 400, bottom: "5%", left: "20%", borderRadius: "50%", background: "radial-gradient(circle,#06B6D4 0%,#3B82F6 50%,transparent 70%)", filter: "blur(80px)", opacity: 0.1, animation: "auroraFloat 8s ease-in-out infinite reverse" }} />
      </div>

      <div style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none", backgroundImage: "linear-gradient(rgba(124,58,237,0.04) 1px,transparent 1px),linear-gradient(90deg,rgba(124,58,237,0.04) 1px,transparent 1px)", backgroundSize: "60px 60px" }} />

      <div style={{ position: "relative", zIndex: 10, maxWidth: 580, width: "100%", opacity: visible ? 1 : 0, transform: visible ? "translateY(0)" : "translateY(30px)", transition: "all 0.9s cubic-bezier(0.23,1,0.32,1)" }}>

        <div style={{ display: "flex", justifyContent: "center", marginBottom: 32 }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "6px 18px", borderRadius: 20, background: "rgba(124,58,237,0.15)", border: "1px solid rgba(124,58,237,0.4)", color: "#A78BFA", fontSize: 11, fontWeight: 700, letterSpacing: 2, textTransform: "uppercase" }}>
            <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#A78BFA", boxShadow: "0 0 6px #A78BFA", display: "inline-block" }} />
            {t("home.badge")}
          </div>
        </div>

        <div style={{ background: "var(--bg-card)", backdropFilter: "blur(24px)", WebkitBackdropFilter: "blur(24px)", border: "1px solid var(--border-card)", borderRadius: 24, padding: "52px 44px", textAlign: "center", marginBottom: 28, boxShadow: "0 8px 40px rgba(0,0,0,0.12), inset 0 1px 0 rgba(255,255,255,0.06)", position: "relative" }}>

          <div style={{ position: "absolute", top: 0, left: 40, right: 40, height: 1, background: "linear-gradient(90deg,transparent,#7C3AED,#EC4899,transparent)" }} />

          <div style={{ width: 72, height: 72, background: "linear-gradient(135deg,#7C3AED,#EC4899)", borderRadius: 20, margin: "0 auto 24px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 30, fontWeight: 900, color: "var(--text-primary)", boxShadow: "0 12px 32px rgba(124,58,237,0.5)" }}>MT</div>

          <h1 style={{ color: "var(--text-primary)", fontSize: "clamp(2rem,5vw,2.8rem)", fontWeight: 900, margin: "0 0 12px", letterSpacing: "-0.5px" }}>
            <span style={{ background: "linear-gradient(135deg,#7C3AED 0%,#EC4899 50%,#F59E0B 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>Move Together</span>
          </h1>
          <p style={{ color: "var(--text-tertiary)", fontSize: "1rem", margin: "0 0 36px", lineHeight: 1.6 }}>
            {t("home.subtitle")}<br />{t("home.subtitleSub")}
          </p>

          <div className="home-btns">
            <a href="/login" style={{ background: "linear-gradient(135deg,#7C3AED,#EC4899)", color: "#fff", border: "none", padding: "14px 32px", borderRadius: 12, fontSize: 15, fontWeight: 700, textDecoration: "none", display: "inline-block", boxShadow: "0 8px 24px rgba(124,58,237,0.4)", transition: "all 0.3s" }}>
              {t("home.loginBtn")}
            </a>
            <a href="/register" style={{ background: "var(--bg-card)", color: "var(--text-primary)", border: "1px solid var(--border-card)", padding: "14px 32px", borderRadius: 12, fontSize: 15, fontWeight: 600, textDecoration: "none", display: "inline-block", transition: "all 0.3s" }}>
              {t("home.registerBtn")}
            </a>
            <a href="/help" style={{ background: "var(--bg-card)", color: "var(--text-secondary)", border: "1px solid var(--border-card)", padding: "14px 24px", borderRadius: 12, fontSize: 15, fontWeight: 600, textDecoration: "none", display: "inline-block", transition: "all 0.3s" }}>
              {t("home.helpBtn")}
            </a>
          </div>
        </div>

        <div className="features-grid">
          {features.map((f, i) => (
            <FeatureCard key={i} feature={f} delay={i * 0.1} />
          ))}
        </div>
      </div>

      <style>{`
        @keyframes auroraFloat { 0%,100% { transform:translateY(0) scale(1); } 50% { transform:translateY(-30px) scale(1.05); } }
        @media (max-width:600px) { .feature-grid { grid-template-columns:1fr !important; } }
      `}</style>
    </div>
  );
}

function FeatureCard({ feature, delay }: { feature: { icon: ComponentType<{ size?: number; color?: string; strokeWidth?: number }>; title: string; desc: string; gradient: string; glow: string; accent: string }; delay: number }) {
  const [hovered, setHovered] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const ref = useRef<HTMLDivElement>(null);

  return (
    <div
      ref={ref}
      style={{ perspective: "1000px" }}
      onMouseEnter={() => setHovered(true)}
      onMouseMove={(e) => {
        if (!ref.current) return;
        const rect = ref.current.getBoundingClientRect();
        setTilt({ x: ((e.clientX - rect.left) / rect.width - 0.5) * 18, y: -((e.clientY - rect.top) / rect.height - 0.5) * 18 });
      }}
      onMouseLeave={() => { setHovered(false); setTilt({ x: 0, y: 0 }); }}
    >
      <div style={{
        background: hovered ? "var(--bg-card-hover)" : "var(--bg-card)",
        border: hovered ? "1px solid rgba(124,58,237,0.4)" : "1px solid var(--border-card)",
        borderRadius: 16, padding: "24px 20px", textAlign: "center",
        transform: `rotateX(${tilt.y}deg) rotateY(${tilt.x}deg) scale(${hovered ? 1.03 : 1})`,
        transformStyle: "preserve-3d",
        boxShadow: hovered ? `0 20px 40px ${feature.glow}` : "0 4px 20px rgba(0,0,0,0.08)",
        transition: "all 0.3s cubic-bezier(0.23,1,0.32,1)",
        animationDelay: `${delay}s`,
      }}>
        <div style={{ width: 44, height: 44, borderRadius: 12, background: feature.gradient, boxShadow: hovered ? `0 8px 20px ${feature.glow}` : "none", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 12px", transition: "all 0.3s" }}><feature.icon size={22} color="white" strokeWidth={2} /></div>
        <p style={{ color: feature.accent, fontWeight: 700, fontSize: 14, margin: "0 0 8px" }}>{feature.title}</p>
        <p style={{ color: "var(--text-tertiary)", fontSize: 12, margin: 0, lineHeight: 1.5 }}>{feature.desc}</p>
      </div>
    </div>
  );
}
