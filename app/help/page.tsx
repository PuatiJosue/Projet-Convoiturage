"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import ParticleBackground from "@/components/ParticleBackground";
import { useLanguage } from "@/contexts/LanguageContext";

export default function Help() {
  const [visible, setVisible] = useState(false);
  const { t } = useLanguage();
  useEffect(() => { setTimeout(() => setVisible(true), 100); }, []);

  const sections = [
    { icon: "🔑", title: t("help.s1.title"), desc: t("help.s1.desc") },
    { icon: "📝", title: t("help.s2.title"), desc: t("help.s2.desc") },
    { icon: "🚗", title: t("help.s3.title"), desc: t("help.s3.desc") },
    { icon: "📣", title: t("help.s4.title"), desc: t("help.s4.desc") },
    { icon: "💬", title: t("help.s5.title"), desc: t("help.s5.desc") },
  ];

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg-primary)", display: "flex", justifyContent: "center", alignItems: "center", padding: "24px", fontFamily: "'Inter', sans-serif", overflowX: "hidden" }}>
      <ParticleBackground />

      <div style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none", overflow: "hidden" }}>
        <div style={{ position: "absolute", width: 500, height: 500, top: -150, left: -100, borderRadius: "50%", background: "radial-gradient(circle,#7C3AED 0%,#4F46E5 50%,transparent 70%)", filter: "blur(80px)", opacity: 0.18 }} />
        <div style={{ position: "absolute", width: 400, height: 400, bottom: -100, right: -50, borderRadius: "50%", background: "radial-gradient(circle,#EC4899 0%,#8B5CF6 50%,transparent 70%)", filter: "blur(80px)", opacity: 0.12, animation: "auroraFloat 7s ease-in-out infinite" }} />
      </div>
      <div style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none", backgroundImage: "linear-gradient(rgba(124,58,237,0.04) 1px,transparent 1px),linear-gradient(90deg,rgba(124,58,237,0.04) 1px,transparent 1px)", backgroundSize: "60px 60px" }} />

      <div style={{ position: "relative", zIndex: 10, width: "100%", maxWidth: 620, opacity: visible ? 1 : 0, transform: visible ? "translateY(0)" : "translateY(30px)", transition: "all 0.8s cubic-bezier(0.23,1,0.32,1)" }}>

        <div style={{ background: "var(--bg-card)", backdropFilter: "blur(24px)", WebkitBackdropFilter: "blur(24px)", border: "1px solid rgba(124,58,237,0.2)", borderRadius: 24, padding: "48px 44px", boxShadow: "0 30px 80px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.06)", position: "relative" }}>

          <div style={{ position: "absolute", top: 0, left: 40, right: 40, height: 1, background: "linear-gradient(90deg,transparent,#7C3AED,#EC4899,transparent)" }} />

          <div style={{ textAlign: "center", marginBottom: 40 }}>
            <div style={{ width: 60, height: 60, background: "linear-gradient(135deg,#7C3AED,#EC4899)", borderRadius: 16, margin: "0 auto 16px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 26, boxShadow: "0 8px 24px rgba(124,58,237,0.4)" }}>❓</div>
            <h1 style={{ color: "var(--text-primary)", fontSize: "1.9rem", fontWeight: 900, margin: "0 0 8px", letterSpacing: "-0.5px" }}>{t("help.title")}</h1>
            <p style={{ color: "rgba(167,139,250,0.7)", fontSize: "0.9rem", margin: 0 }}>{t("help.subtitle")}</p>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 16, marginBottom: 36 }}>
            {sections.map((s, i) => (
              <div key={i} style={{ background: "var(--bg-card)", border: "1px solid var(--border-card)", borderRadius: 14, padding: "16px 20px", display: "flex", gap: 16, alignItems: "flex-start" }}>
                <div style={{ width: 40, height: 40, borderRadius: 10, background: "rgba(124,58,237,0.2)", border: "1px solid rgba(124,58,237,0.3)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, flexShrink: 0 }}>{s.icon}</div>
                <div>
                  <p style={{ color: "var(--text-primary)", fontWeight: 700, fontSize: 14, margin: "0 0 4px" }}>{s.title}</p>
                  <p style={{ color: "var(--text-tertiary)", fontSize: 13, margin: 0, lineHeight: 1.5 }}>{s.desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div style={{ textAlign: "center" }}>
            <Link href="/" style={{ display: "inline-block", background: "linear-gradient(135deg,#7C3AED,#EC4899)", color: "var(--text-primary)", padding: "12px 28px", borderRadius: 12, textDecoration: "none", fontWeight: 700, fontSize: 15, boxShadow: "0 8px 24px rgba(124,58,237,0.4)" }}>
              {t("help.back")}
            </Link>
          </div>
        </div>
      </div>

      <style>{`@keyframes auroraFloat { 0%,100% { transform:translateY(0); } 50% { transform:translateY(-20px); } }`}</style>
    </div>
  );
}
