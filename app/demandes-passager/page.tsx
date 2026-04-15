"use client";

/**
 * @page Mes Réservations (Passager)
 * @description Cette page affiche toutes les réservations effectuées par le passager connecté.
 * Elle lui permet également d'annuler une réservation existante.
 */

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

// ============================================================
// TYPES
// ============================================================

/**
 * Ce type représente la structure d'une réservation retournée par l'API.
 * Elle contient l'identifiant de la réservation, le nom du passager,
 * la destination du trajet et le statut actuel de la réservation.
 */
interface Reservation {
  id: number;
  passager: string;
  destination: string;
  statut: string;
}

/**
 * Ce type représente la structure de l'utilisateur connecté,
 * récupéré depuis le localStorage au chargement de la page.
 */
interface User {
  id: number;
  nom: string;
  role: string;
}

// ============================================================
// COMPOSANT PRINCIPAL
// ============================================================

export default function MesReservations() {

  // Cette variable d'état contient la liste des réservations du passager connecté.
  const [reservations, setReservations] = useState<Reservation[]>([]);

  // Cette variable d'état contient le message de confirmation affiché après une annulation.
  const [message, setMessage] = useState("");

  // Ce hook permet de rediriger l'utilisateur vers une autre page si nécessaire.
  const router = useRouter();

  // ============================================================
  // CHARGEMENT DES RÉSERVATIONS AU MONTAGE DU COMPOSANT
  // ============================================================

  useEffect(() => {
    /**
     * Cette fonction vérifie si l'utilisateur est bien connecté en tant que passager.
     * Si ce n'est pas le cas, il est automatiquement redirigé vers la page de connexion.
     * Si l'utilisateur est valide, on récupère toutes ses réservations depuis le serveur.
     */
    const user: User = JSON.parse(localStorage.getItem("user") || "null");

    if (!user || user.role !== "passager") {
      // L'utilisateur n'est pas connecté ou n'a pas le bon rôle, on le redirige vers le login.
      router.push("/login");
      return;
    }

    chargerReservations(user.id);
  }, []);

  // ============================================================
  // FONCTION DE CHARGEMENT DES RÉSERVATIONS
  // ============================================================

  /**
   * Cette fonction envoie une requête GET au serveur pour récupérer
   * toutes les réservations associées à l'identifiant du passager connecté.
   * @param passagerId - L'identifiant unique du passager connecté.
   */
  const chargerReservations = (passagerId: number) => {
    fetch(`http://localhost:4000/reservations/passager/${passagerId}`)
      .then((res) => res.json())
      .then((data) => setReservations(data))
      .catch((err) =>
        console.error("Une erreur est survenue lors du chargement des réservations :", err)
      );
  };

  // ============================================================
  // FONCTION D'ANNULATION
  // ============================================================

  /**
   * Cette fonction est appelée lorsque le passager clique sur le bouton Annuler.
   * Elle envoie une requête DELETE au serveur pour supprimer la réservation choisie.
   * Un message de confirmation est ensuite affiché pendant 3 secondes.
   * @param reservationId - L'identifiant unique de la réservation à annuler.
   */
  const annuler = async (reservationId: number) => {

    try {
      // On envoie la demande de suppression au serveur pour cette réservation.
      const res = await fetch(
        `http://localhost:4000/reservations/${reservationId}`,
        { method: "DELETE" }
      );

      if (res.ok) {
        // La réservation a été annulée avec succès, on met à jour la liste localement.
        setMessage(" Réservation annulée avec succès !");
        setTimeout(() => setMessage(""), 3000);

        // On recharge la liste des réservations depuis le serveur.
        const user: User = JSON.parse(localStorage.getItem("user") || "null");
        chargerReservations(user.id);
      } else {
        // Une erreur est retournée par le serveur lors de l'annulation.
        setMessage(" Erreur lors de l'annulation.");
        setTimeout(() => setMessage(""), 3000);
      }

    } catch (err) {
      // Une erreur de connexion au serveur est survenue lors de l'annulation.
      console.error("Erreur lors de l'annulation :", err);
      setMessage("Erreur de connexion au serveur.");
      setTimeout(() => setMessage(""), 3000);
    }
  };

  // ============================================================
  // FONCTION DE DÉCONNEXION
  // ============================================================

  /**
   * Cette fonction déconnecte l'utilisateur en supprimant ses informations du localStorage.
   * Une fois déconnecté, il est redirigé automatiquement vers la page de connexion.
   */
  const deconnecter = () => {
    localStorage.removeItem("user");
    router.push("/login");
  };

  // ============================================================
  // RENDU DE LA PAGE
  // ============================================================

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(-45deg, #0f0c29, #302b63, #24243e, #1a1a2e)",
      backgroundSize: "400% 400%",
      animation: "gradientBG 12s ease infinite",
      fontFamily: "Arial",
    }}>

      {/* Injection des animations CSS nécessaires pour le fond animé et l'apparition des cartes. */}
      <style>{`
        @keyframes gradientBG {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .card {
          animation: fadeInUp 0.5s ease forwards;
        }
        .btn-annuler:hover {
          background-color: #b91c1c !important;
          transform: scale(1.05);
          transition: all 0.2s ease;
        }
      `}</style>

      {/* ── Barre de navigation principale ── */}
      {/* Cette barre affiche le nom de l'application ainsi que les liens de navigation du passager. */}
      <nav style={{
        background: "rgba(255,255,255,0.05)",
        backdropFilter: "blur(10px)",
        padding: "16px 32px",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        borderBottom: "1px solid rgba(255,255,255,0.1)",
      }}>
        {/* Nom et logo de l'application. */}
        <h1 style={{ color: "white", fontSize: "1.5rem", fontWeight: "bold" }}>
          Move Together 🚗
        </h1>

        {/* Liens de navigation vers les différentes sections de l'application. */}
        <div style={{ display: "flex", gap: "24px" }}>
          <a href="/dashboard-passenger"
            style={{ color: "rgba(255,255,255,0.8)", textDecoration: "none" }}>
            Dashboard
          </a>
          <a href="/mes-reservations"
            style={{ color: "white", textDecoration: "none", fontWeight: "bold" }}>
            Mes réservations
          </a>
          {/* Ce bouton supprime la session de l'utilisateur et le redirige vers la page de connexion. */}
          <button onClick={deconnecter}
            style={{
              color: "#ff6b6b",
              background: "none",
              border: "none",
              cursor: "pointer",
              fontSize: "16px",
            }}>
            Déconnexion
          </button>
        </div>
      </nav>

      {/* ── Section principale du contenu ── */}
      <div style={{ padding: "40px", maxWidth: "700px", margin: "0 auto" }}>

        {/* Titre principal de la page des réservations. */}
        <h2 style={{
          color: "white",
          fontSize: "2rem",
          fontWeight: "bold",
          marginBottom: "32px",
          textAlign: "center",
          textShadow: "0 0 20px rgba(255,255,255,0.3)",
        }}>
           Mes réservations
        </h2>

        {/* Ce bloc affiche un message temporaire de succès ou d'erreur après une annulation. */}
        {message && (
          <div style={{
            background: message.startsWith("")
              ? "rgba(34,197,94,0.2)"
              : "rgba(239,68,68,0.2)",
            border: message.startsWith("")
              ? "1px solid #22c55e"
              : "1px solid #ef4444",
            color: "white",
            padding: "12px 24px",
            borderRadius: "10px",
            textAlign: "center",
            marginBottom: "24px",
          }}>
            {message}
          </div>
        )}

        {/* Ce bloc s'affiche lorsque le passager n'a encore effectué aucune réservation. */}
        {reservations.length === 0 ? (
          <p style={{ color: "rgba(255,255,255,0.6)", textAlign: "center", fontSize: "18px" }}>
            Vous n'avez aucune réservation pour le moment.
          </p>
        ) : (

          /* Cette liste affiche toutes les réservations actives du passager connecté. */
          reservations.map((r) => (
            <div
              key={r.id}
              className="card"
              style={{
                background: "rgba(255,255,255,0.08)",
                backdropFilter: "blur(15px)",
                borderRadius: "16px",
                padding: "24px",
                marginBottom: "16px",
                border: "1px solid rgba(255,255,255,0.15)",
                boxShadow: "0 8px 32px rgba(0,0,0,0.3)",
              }}
            >
              {/* Affichage de la destination du trajet réservé. */}
              <h3 style={{ color: "white", fontSize: "1.2rem", fontWeight: "bold", marginBottom: "10px" }}>
                 Destination : {r.destination}
              </h3>

              {/* Affichage du statut actuel de la réservation. */}
              <p style={{ color: "rgba(255,255,255,0.7)", marginBottom: "16px" }}>
                 Statut : <span style={{
                  color: r.statut === "confirmé" ? "#22c55e" : "#facc15",
                  fontWeight: "bold"
                }}>
                  {r.statut}
                </span>
              </p>

              {/* Ce bouton permet au passager d'annuler cette réservation. */}
              <button
                className="btn-annuler"
                onClick={() => annuler(r.id)}
                style={{
                  backgroundColor: "#dc2626",
                  color: "white",
                  padding: "10px 20px",
                  borderRadius: "8px",
                  border: "none",
                  cursor: "pointer",
                  fontWeight: "bold",
                  fontSize: "15px",
                  width: "100%",
                }}
              >
                 Annuler la réservation
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}