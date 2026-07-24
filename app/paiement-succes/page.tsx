"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle, XCircle, Loader } from "lucide-react";
import { API_URL, authHeaders } from "@/lib/api";

export default function PaiementSucces() {
  const [statut, setStatut] = useState<"loading" | "ok" | "error">("loading");
  const [msg, setMsg] = useState("");
  const router = useRouter();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const session_id  = params.get("session_id");
    const trip_id     = params.get("trip_id");
    const passager_id = params.get("passager_id");

    if (!session_id || !trip_id || !passager_id) {
      setStatut("error"); setMsg("Paramètres manquants."); return;
    }

    fetch(`${API_URL}/confirm-payment`, {
      method: "POST",
      headers: authHeaders(),
      body: JSON.stringify({ session_id, trip_id: Number(trip_id), passager_id: Number(passager_id) }),
    })
      .then(r => r.json())
      .then(data => {
        setStatut("ok");
        setMsg(data.message || "Réservation confirmée !");
        setTimeout(() => router.push("/mes-reservations"), 3000);
      })
      .catch(() => { setStatut("error"); setMsg("Erreur lors de la confirmation."); });
  }, [router]);

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg-primary)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Inter', sans-serif" }}>
      <div style={{ background: "var(--bg-card)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 24, padding: "48px 40px", textAlign: "center", maxWidth: 420, width: "100%" }}>
        {statut === "loading" && (
          <>
            <Loader size={48} color="#7C3AED" style={{ animation: "spin 1s linear infinite", marginBottom: 20 }} />
            <p style={{ color: "var(--text-primary)", fontSize: 16 }}>Confirmation du paiement…</p>
          </>
        )}
        {statut === "ok" && (
          <>
            <CheckCircle size={56} color="#22c55e" style={{ marginBottom: 20 }} />
            <h2 style={{ color: "var(--text-primary)", fontSize: 22, fontWeight: 800, margin: "0 0 10px" }}>Paiement réussi !</h2>
            <p style={{ color: "rgba(255,255,255,0.6)", fontSize: 14, margin: "0 0 20px" }}>{msg}</p>
            <p style={{ color: "rgba(255,255,255,0.35)", fontSize: 12 }}>Redirection vers vos réservations…</p>
          </>
        )}
        {statut === "error" && (
          <>
            <XCircle size={56} color="#ef4444" style={{ marginBottom: 20 }} />
            <h2 style={{ color: "var(--text-primary)", fontSize: 22, fontWeight: 800, margin: "0 0 10px" }}>Erreur</h2>
            <p style={{ color: "rgba(255,255,255,0.6)", fontSize: 14, margin: "0 0 20px" }}>{msg}</p>
            <button onClick={() => router.push("/dashboard-passenger")} style={{ background: "linear-gradient(135deg,#7C3AED,#EC4899)", color: "white", border: "none", borderRadius: 10, padding: "10px 24px", cursor: "pointer", fontWeight: 700 }}>
              Retour
            </button>
          </>
        )}
      </div>
      <style>{`@keyframes spin { from { transform:rotate(0deg); } to { transform:rotate(360deg); } }`}</style>
    </div>
  );
}
