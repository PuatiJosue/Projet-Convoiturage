"use client";

import { useLanguage } from "@/contexts/LanguageContext";

export default function LanguageToggle() {
  const { lang, toggleLang } = useLanguage();

  return (
    <button
      onClick={toggleLang}
      title={lang === "fr" ? "Switch to English" : "Passer en français"}
      style={{
        position: "fixed",
        bottom: 72,
        right: 72,
        zIndex: 9999,
        width: 44,
        height: 44,
        borderRadius: "50%",
        background: "var(--bg-card)",
        border: "1px solid var(--border-card)",
        color: "var(--text-primary)",
        fontSize: 13,
        fontWeight: 800,
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        boxShadow: "0 4px 20px rgba(0,0,0,0.4)",
        backdropFilter: "blur(12px)",
        letterSpacing: "0.5px",
        transition: "all 0.2s",
      }}
    >
      {lang === "fr" ? "EN" : "FR"}
    </button>
  );
}
