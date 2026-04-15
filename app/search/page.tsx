"use client";

/**
 * @page Recherche de trajets
 * @description Cette page permet au passager de rechercher des trajets disponibles
 * selon sa ville de départ, sa destination et la date souhaitée.
 * Elle utilise l'algorithme de matching du serveur pour trouver les meilleurs trajets.
 */

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

// ============================================================
// TYPES
// ============================================================

/**
 * Ce type représente la structure d'un trajet retourné par l'API.
 */
interface Trajet {
  id: number;
  lieu_depart: string;
  destination: string;
  conducteur: string;
  date_depart: string;
  places_disponibles: number;
}

/**
 * Ce type représente la structure de l'utilisateur connecté.
 */
interface User {
  id: number;
  nom: string;
  role: string;
}

// ============================================================
// COMPOSANT PRINCIPAL
// ============================================================

export default function Search() {

  // Ces variables d'état contiennent les critères de recherche du passager.
  const [depart, setDepart] = useState("");
  const [destination, setDestination] = useState("");
  const [date, setDate] = useState("");

  // Cette variable d'état contient les résultats de la recherche.
  const [resultats, setResultats] = useState<Trajet[]>([]);

  // Cette variable d'état indique si la recherche est en cours.
  const [chargement, setChargement] = useState(false);

  // Cette variable d'état indique si une recherche a déjà été effectuée.
  const [rechercheEffectuee, setRechercheEffectuee] = useState(false);

  // Cette variable d'état contient le message après une réservation.
  const [message, setMessage] = useState("");

  // Cette variable d'état contient l'utilisateur connecté.
  const [user, setUser] = useState<User | null>(null);

  // Ce hook permet de rediriger l'utilisateur vers une autre page si nécessaire.
  const router = useRouter();

  // ============================================================
  // CHARGEMENT DE L'UTILISATEUR AU MONTAGE DU COMPOSANT
  // ============================================================

  useEffect(() => {
    /**
     * Cette fonction récupère les informations de l'utilisateur connecté
     * depuis le localStorage au chargement de la page.
     */
    const userStocke: User = JSON.parse(localStorage.getItem("user") || "null");
    if (!userStocke) {
      router.push("/login");
      return;
    }
    setUser(userStocke);
  }, []);

  // ============================================================
  // FONCTION DE RECHERCHE
  // ============================================================

  /**
   * Cette fonction envoie les critères de recherche au serveur et
   * récupère les trajets correspondants grâce à l'algorithme de matching.
   */
  const rechercher = async () => {
    setChargement(true);
    setRechercheEffectuee(true);

    try {
      // On construit l'URL avec les paramètres de recherche.
      const params = new URLSearchParams();
      if (depart) params.append("depart", depart);
      if (destination) params.append("destination", destination);
      if (date) params.append("date", date);

      // On envoie la requête au serveur avec les critères de recherche.
      const res = await fetch(`http://localhost:4000/trips/search?${params.toString()}`);
      const data = await res.json();
      setResultats(data);

    } catch (err) {
      console.error("Erreur recherche :", err);
    }

    setChargement(false);
  };

  // ============================================================
  // FONCTION DE RÉSERVATION
  // ============================================================

  /**
   * Cette fonction envoie une demande de réservation au serveur
   * pour le trajet sélectionné par le passager.
   * @param tripId - L'identifiant unique du trajet à réserver.
   */
  const reserver = async (tripId: number) => {
    if (!user) {
      router.push("/login");
      return;
    }

    try {
      const res = await fetch("http://localhost:4000/reservations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          trip_id: tripId,
          passager_id: user.id,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        setMessage("Réservation envoyée ! En attente de confirmation du conducteur.");
        setTimeout(() => setMessage(""), 4000);
        // On recharge les résultats pour mettre à jour les places disponibles.
        rechercher();
      } else {
        setMessage("Erreur : " + data.message);
        setTimeout(() => setMessage(""), 3000);
      }

    } catch (err) {
      console.error("Erreur réservation :", err);
    }
  };

  // ============================================================
  // FONCTION DE DÉCONNEXION
  // ============================================================

  /**
   * Cette fonction déconnecte l'utilisateur en supprimant ses informations du localStorage.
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
      background: "linear-gradient(135deg, #1e3a5f 0%, #0f2027 100%)",
      fontFamily: "'Arial', sans-serif",
    }}>

      <style>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(16px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .card-trajet {
          animation: fadeInUp 0.4s ease forwards;
          transition: transform 0.2s ease;
        }
        .card-trajet:hover {
          transform: translateY(-2px);
        }
        .search-input:focus {
          border-color: #3b82f6 !important;
          box-shadow: 0 0 0 3px rgba(59,130,246,0.2);
          outline: none;
        }
        .btn-rechercher:hover {
          background-color: #1d4ed8 !important;
          transition: background-color 0.2s ease;
        }
        .nav-link {
          color: rgba(255,255,255,0.7);
          text-decoration: none;
          font-size: 14px;
          padding: 6px 12px;
          border-radius: 8px;
          transition: all 0.2s ease;
        }
        .nav-link:hover {
          color: white;
          background: rgba(255,255,255,0.1);
        }
        @media (max-width: 768px) {
          .nav-links {
            display: none !important;
          }
          .content-padding {
            padding: 20px 16px !important;
          }
          .search-card {
            padding: 20px !important;
          }
          .resultats-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>

      {/* ── Barre de navigation principale ── */}
      <nav style={{
        background: "rgba(0,0,0,0.4)",
        backdropFilter: "blur(12px)",
        padding: "14px 24px",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        borderBottom: "1px solid rgba(255,255,255,0.08)",
        position: "sticky",
        top: 0,
        zIndex: 100,
      }}>

        {/* Nom de l'application. */}
        <h1 style={{ color: "white", fontSize: "1.2rem", fontWeight: "bold", margin: 0 }}>
          Move Together
        </h1>

        {/* Liens de navigation. */}
        <div className="nav-links" style={{ display: "flex", gap: "8px", alignItems: "center" }}>
          <a href="/dashboard-passenger" className="nav-link">Tableau de bord</a>
          <a href="/mes-reservations" className="nav-link">Mes réservations</a>
          <a href="/historique" className="nav-link">Historique</a>
          <a href="/profil" className="nav-link">Mon profil</a>
          <button onClick={deconnecter}
            style={{
              color: "#f87171",
              background: "none",
              border: "1px solid rgba(248,113,113,0.3)",
              borderRadius: "8px",
              padding: "6px 14px",
              cursor: "pointer",
              fontSize: "13px",
              fontWeight: "600",
            }}>
            Déconnexion
          </button>
        </div>
      </nav>

      {/* ── Section principale ── */}
      <div className="content-padding" style={{ padding: "36px 24px", maxWidth: "900px", margin: "0 auto" }}>

        {/* Titre de la page. */}
        <h2 style={{
          color: "white",
          fontSize: "1.8rem",
          fontWeight: "bold",
          marginBottom: "8px",
          textAlign: "center",
        }}>
          Rechercher un trajet
        </h2>

        <p style={{
          color: "rgba(255,255,255,0.5)",
          textAlign: "center",
          marginBottom: "32px",
          fontSize: "14px",
        }}>
          Trouvez le trajet qui correspond à vos besoins
        </p>

        {/* Formulaire de recherche. */}
        <div
          className="search-card"
          style={{
            background: "rgba(255,255,255,0.05)",
            borderRadius: "16px",
            padding: "28px",
            border: "1px solid rgba(255,255,255,0.1)",
            marginBottom: "32px",
          }}
        >

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "16px" }}>

            {/* Champ de saisie de la ville de départ. */}
            <div>
              <label style={{
                color: "rgba(255,255,255,0.6)",
                fontSize: "12px",
                fontWeight: "700",
                textTransform: "uppercase" as const,
                letterSpacing: "1px",
                display: "block",
                marginBottom: "8px",
              }}>
                Ville de départ
              </label>
              <input
                className="search-input"
                type="text"
                placeholder="Ex : Ottawa"
                value={depart}
                onChange={(e) => setDepart(e.target.value)}
                style={{
                  width: "100%",
                  padding: "12px 14px",
                  borderRadius: "10px",
                  border: "1px solid rgba(255,255,255,0.15)",
                  background: "rgba(255,255,255,0.08)",
                  color: "white",
                  fontSize: "14px",
                  boxSizing: "border-box" as const,
                }}
              />
            </div>

            {/* Champ de saisie de la destination. */}
            <div>
              <label style={{
                color: "rgba(255,255,255,0.6)",
                fontSize: "12px",
                fontWeight: "700",
                textTransform: "uppercase" as const,
                letterSpacing: "1px",
                display: "block",
                marginBottom: "8px",
              }}>
                Destination
              </label>
              <input
                className="search-input"
                type="text"
                placeholder="Ex : Toronto"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                style={{
                  width: "100%",
                  padding: "12px 14px",
                  borderRadius: "10px",
                  border: "1px solid rgba(255,255,255,0.15)",
                  background: "rgba(255,255,255,0.08)",
                  color: "white",
                  fontSize: "14px",
                  boxSizing: "border-box" as const,
                }}
              />
            </div>

            {/* Champ de saisie de la date de départ. */}
            <div>
              <label style={{
                color: "rgba(255,255,255,0.6)",
                fontSize: "12px",
                fontWeight: "700",
                textTransform: "uppercase" as const,
                letterSpacing: "1px",
                display: "block",
                marginBottom: "8px",
              }}>
                Date de départ
              </label>
              <input
                className="search-input"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                style={{
                  width: "100%",
                  padding: "12px 14px",
                  borderRadius: "10px",
                  border: "1px solid rgba(255,255,255,0.15)",
                  background: "rgba(255,255,255,0.08)",
                  color: "white",
                  fontSize: "14px",
                  boxSizing: "border-box" as const,
                }}
              />
            </div>

          </div>

          {/* Bouton de recherche. */}
          <button
            className="btn-rechercher"
            onClick={rechercher}
            disabled={chargement}
            style={{
              width: "100%",
              padding: "14px",
              borderRadius: "10px",
              border: "none",
              background: chargement
                ? "rgba(59,130,246,0.4)"
                : "linear-gradient(135deg, #3b82f6, #1d4ed8)",
              color: "white",
              fontSize: "15px",
              fontWeight: "600",
              cursor: chargement ? "not-allowed" : "pointer",
              marginTop: "20px",
            }}
          >
            {chargement ? "Recherche en cours..." : "Rechercher"}
          </button>

        </div>

        {/* Message de confirmation ou d'erreur après une réservation. */}
        {message && (
          <div style={{
            background: message.includes("Erreur")
              ? "rgba(239,68,68,0.15)"
              : "rgba(34,197,94,0.15)",
            border: message.includes("Erreur")
              ? "1px solid rgba(239,68,68,0.3)"
              : "1px solid rgba(34,197,94,0.3)",
            color: "white",
            padding: "12px 20px",
            borderRadius: "10px",
            textAlign: "center",
            marginBottom: "24px",
            fontSize: "15px",
          }}>
            {message}
          </div>
        )}

        {/* Message quand aucun résultat n'est trouvé. */}
        {rechercheEffectuee && resultats.length === 0 && !chargement && (
          <div style={{
            background: "rgba(255,255,255,0.05)",
            borderRadius: "16px",
            padding: "40px",
            textAlign: "center",
            border: "1px solid rgba(255,255,255,0.08)",
          }}>
            <p style={{ color: "rgba(255,255,255,0.5)", fontSize: "16px", margin: 0 }}>
              Aucun trajet trouvé pour ces critères.
            </p>
            <p style={{ color: "rgba(255,255,255,0.3)", fontSize: "14px", marginTop: "8px" }}>
              Essayez avec d'autres villes ou une autre date.
            </p>
          </div>
        )}

        {/* Grille des résultats de recherche. */}
        {resultats.length > 0 && (
          <>
            <p style={{ color: "rgba(255,255,255,0.5)", fontSize: "14px", marginBottom: "16px" }}>
              {resultats.length} trajet{resultats.length > 1 ? "s" : ""} trouvé{resultats.length > 1 ? "s" : ""}
            </p>

            <div
              className="resultats-grid"
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(380px, 1fr))",
                gap: "16px",
              }}
            >
              {resultats.map((t) => (
                <div
                  key={t.id}
                  className="card-trajet"
                  style={{
                    background: "rgba(255,255,255,0.05)",
                    borderRadius: "14px",
                    padding: "20px",
                    border: "1px solid rgba(255,255,255,0.08)",
                  }}
                >
                  {/* Trajet départ et destination. */}
                  <h3 style={{ color: "white", fontWeight: "600", fontSize: "15px", margin: "0 0 12px 0" }}>
                    {t.lieu_depart} — {t.destination}
                  </h3>

                  {/* Conducteur du trajet. */}
                  <p style={{ color: "rgba(255,255,255,0.55)", fontSize: "13px", margin: "0 0 4px 0" }}>
                    <span style={{ color: "rgba(255,255,255,0.35)", fontSize: "11px", textTransform: "uppercase" as const, letterSpacing: "1px" }}>Conducteur</span>
                    <br />{t.conducteur}
                  </p>

                  {/* Date de départ. */}
                  <p style={{ color: "rgba(255,255,255,0.55)", fontSize: "13px", margin: "8px 0 4px 0" }}>
                    <span style={{ color: "rgba(255,255,255,0.35)", fontSize: "11px", textTransform: "uppercase" as const, letterSpacing: "1px" }}>Date</span>
                    <br />{new Date(t.date_depart).toLocaleDateString("fr-CA", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
                  </p>

                  {/* Places disponibles. */}
                  <p style={{ color: "rgba(255,255,255,0.55)", fontSize: "13px", margin: "8px 0 16px 0" }}>
                    <span style={{ color: "rgba(255,255,255,0.35)", fontSize: "11px", textTransform: "uppercase" as const, letterSpacing: "1px" }}>Places disponibles</span>
                    <br />
                    <span style={{ color: "#22c55e", fontWeight: "bold", fontSize: "16px" }}>{t.places_disponibles}</span>
                  </p>

                  {/* Boutons de réservation et de messagerie. */}
                  <div style={{ display: "flex", gap: "8px" }}>

                    {/* Ce bouton permet au passager de réserver ce trajet. */}
                    <button
                      onClick={() => reserver(t.id)}
                      style={{
                        flex: 1,
                        backgroundColor: "#3b82f6",
                        color: "white",
                        padding: "10px",
                        borderRadius: "8px",
                        border: "none",
                        cursor: "pointer",
                        fontWeight: "600",
                        fontSize: "13px",
                      }}
                    >
                      Réserver
                    </button>

                    {/* Ce bouton ouvre le chat avec le conducteur de ce trajet. */}
                    <button
                      onClick={() => router.push(`/chat?with=${t.conducteur}`)}
                      style={{
                        flex: 1,
                        backgroundColor: "#7c3aed",
                        color: "white",
                        padding: "10px",
                        borderRadius: "8px",
                        border: "none",
                        cursor: "pointer",
                        fontWeight: "600",
                        fontSize: "13px",
                      }}
                    >
                      Contacter
                    </button>

                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}