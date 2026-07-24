"use client";

import { useLanguage } from "@/contexts/LanguageContext";

export default function FooterLinks() {
  const { t } = useLanguage();
  return (
    <p style={{ color: "var(--text-tertiary)", fontSize: 12, margin: 0 }}>
      &copy; {new Date().getFullYear()} Move Together &nbsp;·&nbsp;
      <a href="/cgu" style={{ color: "#7C3AED", textDecoration: "none" }}>{t("footer.cgu")}</a>
      &nbsp;·&nbsp;
      <a href="/confidentialite" style={{ color: "#7C3AED", textDecoration: "none" }}>{t("footer.privacy")}</a>
    </p>
  );
}
