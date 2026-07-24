interface StatusBadgeProps {
  statut: string;
}

const STATUS_MAP: Record<string, { bg: string; color: string; border: string; label: string }> = {
  confirmé: {
    bg: "rgba(34,197,94,0.15)",
    color: "#22c55e",
    border: "1px solid rgba(34,197,94,0.3)",
    label: "Confirmée",
  },
  refusé: {
    bg: "rgba(239,68,68,0.15)",
    color: "#ef4444",
    border: "1px solid rgba(239,68,68,0.3)",
    label: "Refusée",
  },
  annulé: {
    bg: "rgba(239,68,68,0.15)",
    color: "#ef4444",
    border: "1px solid rgba(239,68,68,0.3)",
    label: "Annulée",
  },
  en_attente: {
    bg: "rgba(245,158,11,0.15)",
    color: "#f59e0b",
    border: "1px solid rgba(245,158,11,0.3)",
    label: "En attente",
  },
};

const DEFAULT_STATUS = {
  bg: "rgba(245,158,11,0.15)",
  color: "#f59e0b",
  border: "1px solid rgba(245,158,11,0.3)",
  label: "En attente",
};

export default function StatusBadge({ statut }: StatusBadgeProps) {
  const style = STATUS_MAP[statut] ?? DEFAULT_STATUS;
  return (
    <span
      style={{
        background: style.bg,
        color: style.color,
        border: style.border,
        padding: "3px 12px",
        borderRadius: 20,
        fontSize: 12,
        fontWeight: 700,
        whiteSpace: "nowrap",
      }}
    >
      {style.label}
    </span>
  );
}
