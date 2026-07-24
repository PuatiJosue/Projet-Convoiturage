"use client";

import { useLanguage } from "@/contexts/LanguageContext";

export function BadgeRole({ role }: { role: string }) {
  const { t } = useLanguage();
  if (role === "conducteur") return <span className="badge-conducteur">{t("register.driver")}</span>;
  if (role === "admin")      return <span className="badge-admin">{t("admin.role")}</span>;
  return <span className="badge-passager">{t("register.passenger")}</span>;
}

export function BadgeStatut({ statut }: { statut: string }) {
  const { t } = useLanguage();
  if (statut === "confirmé") return <span className="badge-confirme">{t("statut.confirmed")}</span>;
  if (statut === "refusé")   return <span className="badge-refuse">{t("statut.refused")}</span>;
  return <span className="badge-attente">{t("statut.pending")}</span>;
}
