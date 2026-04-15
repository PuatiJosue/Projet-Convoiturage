"use client";

/**
 * @page Réservations Passagers (Conducteur)
 * @description Cette page affiche toutes les réservations effectuées par les passagers
 * sur les trajets publiés par le conducteur connecté.
 * Elle lui permet d'accepter ou de refuser chaque réservation en attente.
 */

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

// ============================================================
// TYPES
// ============================================================

/**
 * Ce type représente la structure d'une réservation retournée par l'API.
 * Elle contient toutes les informations nécessaires pour identifier
 * le passager et le trajet correspondant à la réservation.
 */
interface Reservation {
  id: number;
  passager: string;
  lieu_depart: string;
  destination: string;
  date_depart: string;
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

export default function ReservationsPage() {

  // Cette variable d'état contient la liste de toutes les réservations des passagers du conducteur.
  const [reservations, setReservations] = useState<Reservation[]>([]);

  // Cette variable d'état indique si les données sont encore en cours de chargement.
  const [chargement, setChargement] = useState(true);

  // Cette variable d'état contient le message de confirmation affiché après une action.
  const [message, setMessage] = useState("");

  // Ce hook permet de rediriger l'utilisateur vers une autre page si nécessaire.
  const router = useRouter();

  // ============================================================
  // CHARGEMENT DES DONNÉES AU MONTAGE DU COMPOSANT
  // ============================================================

  useEffect(() => {
    /**
     * Cette fonction vérifie si l'utilisateur est bien connecté en tant que conducteur.
     * Si ce n'est pas le cas, il est automatiquement redirigé vers la page de connexion.
     * Si l'utilisateur est valide, on récupère toutes les réservations de ses trajets.
     */
    const user: User = JSON.parse(localStorage.getItem("user") || "null");

    if (!user || user.role !== "conducteur") {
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
   * toutes les réservations associées aux trajets du conducteur connecté.
   * @param conducteurId - L'identifiant unique du conducteur connecté.
   */
  const chargerReservations = (conducteurId: number) => {
    fetch(`http://localhost:4000/reservations/conducteur/${conducteurId}`)
      .then((res) => res.json())
      .then((data) => {
        setReservations(data);
        setChargement(false);
      })
      .catch((err) => {
        console.error("Une erreur est survenue lors du chargement des réservations :", err);
        setChargement(false);
      });
  };

  // ============================================================
  // FONCTION DE CHANGEMENT DE STATUT
  // ============================================================

  /**
   * Cette fonction envoie une requête PUT au serveur pour mettre à jour
   * le statut d'une réservation selon la décision du conducteur.
   * Un message de confirmation est ensuite affiché pendant 3 secondes.
   * @param reservationId - L'identifiant unique de la réservation à modifier.
   * @param nouveauStatut - Le nouveau statut à appliquer (confirmé ou refusé).
   */
  const changerStatut = async (reservationId: number, nouveauStatut: string) => {
    try {
      // On envoie la mise à jour du statut au serveur pour cette réservation.
      const res = await fetch(
        `http://localhost:4000/reservations/${reservationId}/statut`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ statut: nouveauStatut }),
        }
      );

      if (res.ok) {
        // Le statut a été mis à jour avec succès, on affiche un message de confirmation.
        setMessage(
          nouveauStatut === "confirmé"
            ? " Réservation acceptée avec succès !"
            : " Réservation refusée."
        );
        setTimeout(() => setMessage(""), 3000);

        // On recharge la liste des réservations pour afficher le nouveau statut.
        const user: User = JSON.parse(localStorage.getItem("user") || "null");
        chargerReservations(user.id);
      }
    } catch (err) {
      console.error("Une erreur est survenue lors de la mise à jour du statut :", err);
    }
  };

  // ============================================================
  // FONCTION UTILITAIRE POUR LA COULEUR DU STATUT
  // ============================================================

  /**
   * Cette fonction retourne la couleur appropriée selon le statut de la réservation.
   * Elle gère les deux formats possibles du statut : avec espace et avec underscore.
   * @param statut - Le statut actuel de la réservation.
   */
  const couleurStatut = (statut: string) => {
    if (statut === "confirmé") return "#22c55e";
    if (statut === "refusé") return "#ef4444";
    return "#facc15"; // en attente ou en_attente
  };

  // ============================================================
  // FONCTION UTILITAIRE POUR VÉRIFIER SI EN ATTENTE
  // ============================================================

  /**
   * Cette fonction vérifie si une réservation est encore en attente,
   * en acceptant les deux formats possibles du statut.
   * @param statut - Le statut actuel de la réservation.
   */
  const estEnAttente = (statut: string) => {
    return statut === "en attente" || statut === "en_attente";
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
        .btn-accepter:hover {
          background-color: #15803d !important;
          transform: scale(1.03);
          transition: all 0.2s ease;
        }
        .btn-refuser:hover {
          background-color: #b91c1c !important;
          transform: scale(1.03);
          transition: all 0.2s ease;
        }
      `}</style>

      {/* ── Barre de navigation principale ── */}
      {/* Cette barre affiche le nom de l'application ainsi que les liens de navigation du conducteur. */}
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
          Move Together 
        </h1>

        {/* Liens de navigation vers les différentes sections de l'application. */}
        <div style={{ display: "flex", gap: "24px", alignItems: "center" }}>
          <a href="/dashboard-driver"
            style={{ color: "rgba(255,255,255,0.8)", textDecoration: "none" }}>
            Dashboard
          </a>
          <a href="/publier"
            style={{ color: "rgba(255,255,255,0.8)", textDecoration: "none" }}>
            Publier un trajet
          </a>
          <a href="/mes-trajets"
            style={{ color: "rgba(255,255,255,0.8)", textDecoration: "none" }}>
            Mes trajets
          </a>
          <a href="/reservations"
            style={{ color: "white", textDecoration: "none", fontWeight: "bold" }}>
            Réservations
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
      <div style={{ padding: "40px", maxWidth: "900px", margin: "0 auto" }}>

        {/* Titre principal de la page des réservations passagers. */}
        <h2 style={{
          color: "white",
          fontSize: "2rem",
          fontWeight: "bold",
          marginBottom: "32px",
          textAlign: "center",
          textShadow: "0 0 20px rgba(255,255,255,0.3)",
        }}>
          Réservations de vos passagers
        </h2>

        {/* Ce bloc affiche un message temporaire de succès ou d'information après une action. */}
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
            fontSize: "16px",
          }}>
            {message}
          </div>
        )}

        {/* Ce bloc s'affiche pendant que les données sont en cours de chargement depuis le serveur. */}
        {chargement ? (
          <p style={{ color: "rgba(255,255,255,0.6)", textAlign: "center", fontSize: "18px" }}>
            Chargement des réservations...
          </p>

        ) : reservations.length === 0 ? (

          /* Ce bloc s'affiche lorsqu'aucun passager n'a encore réservé un trajet du conducteur. */
          <p style={{ color: "rgba(255,255,255,0.6)", textAlign: "center", fontSize: "18px" }}>
            Aucune réservation pour le moment.
          </p>

        ) : (

          /* Cette grille affiche toutes les réservations faites sur les trajets du conducteur. */
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(380px, 1fr))",
            gap: "20px",
          }}>

            {reservations.map((r) => (

              /* Chaque carte représente une réservation d'un passager avec toutes ses informations. */
              <div
                key={r.id}
                className="card"
                style={{
                  background: "rgba(255,255,255,0.08)",
                  backdropFilter: "blur(15px)",
                  borderRadius: "16px",
                  padding: "24px",
                  border: "1px solid rgba(255,255,255,0.15)",
                  boxShadow: "0 8px 32px rgba(0,0,0,0.3)",
                }}
              >
                {/* Affichage du nom du passager qui a effectué cette réservation. */}
                <p style={{ color: "white", fontWeight: "bold", fontSize: "1.1rem", marginBottom: "10px" }}>
                  👤 Passager : {r.passager}
                </p>

                {/* Affichage de la ville de départ et de la destination du trajet réservé. */}
                <p style={{ color: "rgba(255,255,255,0.8)", marginBottom: "6px" }}>
                   {r.lieu_depart} →  {r.destination}
                </p>

                {/* Affichage de la date de départ formatée en français canadien. */}
                <p style={{ color: "rgba(255,255,255,0.7)", marginBottom: "6px" }}>
                   Date : {new Date(r.date_depart).toLocaleDateString("fr-CA")}
                </p>

                {/* Affichage du statut actuel de la réservation avec une couleur selon l'état. */}
                <p style={{ color: "rgba(255,255,255,0.7)", marginBottom: "16px" }}>
                   Statut : <span style={{
                    color: couleurStatut(r.statut),
                    fontWeight: "bold",
                  }}>
                    {r.statut}
                  </span>
                </p>

                {/* Ces deux boutons s'affichent uniquement si la réservation est encore en attente. */}
                {estEnAttente(r.statut) && (
                  <div style={{ display: "flex", gap: "10px" }}>

                    {/* Ce bouton confirme la réservation du passager et met le statut à confirmé. */}
                    <button
                      className="btn-accepter"
                      onClick={() => changerStatut(r.id, "confirmé")}
                      style={{
                        flex: 1,
                        backgroundColor: "#16a34a",
                        color: "white",
                        padding: "10px",
                        borderRadius: "8px",
                        border: "none",
                        cursor: "pointer",
                        fontWeight: "bold",
                        fontSize: "15px",
                      }}
                    >
                      Accepter
                    </button>

                    {/* Ce bouton refuse la réservation du passager et met le statut à refusé. */}
                    <button
                      className="btn-refuser"
                      onClick={() => changerStatut(r.id, "refusé")}
                      style={{
                        flex: 1,
                        backgroundColor: "#dc2626",
                        color: "white",
                        padding: "10px",
                        borderRadius: "8px",
                        border: "none",
                        cursor: "pointer",
                        fontWeight: "bold",
                        fontSize: "15px",
                      }}
                    >
                       Refuser
                    </button>

                  </div>
                )}

              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}