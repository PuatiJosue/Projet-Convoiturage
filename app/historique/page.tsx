"use client";

/**
 * @page Historique des trajets
 * @description Cette page affiche l'historique de tous les trajets
 * réservés par le passager connecté, triés du plus récent au plus ancien.
 */

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

// ============================================================
// TYPES
// ============================================================

/**
 * Ce type représente la structure d'un trajet dans l'historique.
 */
interface HistoriqueTrajet {
  id: number;
  lieu_depart: string;
  destination: string;
  date_depart: string;
  conducteur: string;
  statut: string;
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

export default function Historique() {

  // Cette variable d'état contient la liste de tous les trajets de l'historique.
  const [historique, setHistorique] = useState<HistoriqueTrajet[]>([]);

  // Cette variable d'état indique si les données sont en cours de chargement.
  const [chargement, setChargement] = useState(true);

  // Ce hook permet de rediriger l'utilisateur vers une autre page si nécessaire.
  const router = useRouter();

  // ============================================================
  // CHARGEMENT DES DONNÉES AU MONTAGE DU COMPOSANT
  // ============================================================

  useEffect(() => {
    /**
     * Cette fonction vérifie si l'utilisateur est connecté et récupère
     * l'historique de tous ses trajets réservés depuis le serveur.
     */
    const user: User = JSON.parse(localStorage.getItem("user") || "null");

    if (!user) {
      router.push("/login");
      return;
    }

    // On récupère l'historique des trajets du passager depuis le serveur.
    fetch(`http://localhost:4000/historique/${user.id}`)
      .then((res) => res.json())
      .then((data) => {
        setHistorique(data);
        setChargement(false);
      })
      .catch((err) => {
        console.error("Erreur chargement historique :", err);
        setChargement(false);
      });

  }, []);

  // ============================================================
  // FONCTION UTILITAIRE POUR LA COULEUR DU STATUT
  // ============================================================

  /**
   * Cette fonction retourne la couleur appropriée selon le statut de la réservation.
   * @param statut - Le statut actuel de la réservation.
   */
  const couleurStatut = (statut: string) => {
    if (statut === "confirmé") return "#16a34a";
    if (statut === "refusé") return "#dc2626";
    return "#d97706";
  };

  // ============================================================
  // FONCTION DE DÉCONNEXION
  // ============================================================

  /**
   * Cette fonction déconnecte l'utilisateur et le redirige vers la page de connexion.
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
        .card-historique {
          animation: fadeInUp 0.4s ease forwards;
          transition: transform 0.2s ease;
        }
        .card-historique:hover {
          transform: translateY(-2px);
        }
        @media (max-width: 768px) {
          .nav-links {
            display: none !important;
          }
          .content-padding {
            padding: 20px 16px !important;
          }
          .historique-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>

      {/* ── Barre de navigation ── */}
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
          <a href="/dashboard-passenger"
            style={{ color: "rgba(255,255,255,0.7)", textDecoration: "none", padding: "6px 12px", borderRadius: "8px", fontSize: "14px" }}>
            Tableau de bord
          </a>
          <a href="/mes-reservations"
            style={{ color: "rgba(255,255,255,0.7)", textDecoration: "none", padding: "6px 12px", borderRadius: "8px", fontSize: "14px" }}>
            Mes réservations
          </a>
          <a href="/historique"
            style={{ color: "white", textDecoration: "none", padding: "6px 12px", borderRadius: "8px", fontSize: "14px", fontWeight: "600", background: "rgba(255,255,255,0.1)" }}>
            Historique
          </a>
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
      <div className="content-padding" style={{ padding: "36px 32px", maxWidth: "900px", margin: "0 auto" }}>

        {/* Titre de la page. */}
        <h2 style={{
          color: "white",
          fontSize: "1.8rem",
          fontWeight: "bold",
          marginBottom: "8px",
          textAlign: "center",
        }}>
          Historique des trajets
        </h2>

        {/* Sous-titre informatif. */}
        <p style={{
          color: "rgba(255,255,255,0.5)",
          textAlign: "center",
          marginBottom: "32px",
          fontSize: "14px",
        }}>
          Tous vos trajets réservés depuis votre inscription
        </p>

        {/* Affichage pendant le chargement des données. */}
        {chargement ? (
          <p style={{ color: "rgba(255,255,255,0.5)", textAlign: "center" }}>
            Chargement de votre historique...
          </p>

        ) : historique.length === 0 ? (

          /* Affichage quand aucun trajet n'est trouvé dans l'historique. */
          <div style={{
            background: "rgba(255,255,255,0.05)",
            borderRadius: "16px",
            padding: "40px",
            textAlign: "center",
            border: "1px solid rgba(255,255,255,0.08)",
          }}>
            <p style={{ color: "rgba(255,255,255,0.5)", fontSize: "16px", margin: 0 }}>
              Vous n'avez encore effectué aucune réservation.
            </p>
            <a href="/dashboard-passenger" style={{
              display: "inline-block",
              marginTop: "16px",
              backgroundColor: "#3b82f6",
              color: "white",
              padding: "10px 20px",
              borderRadius: "8px",
              textDecoration: "none",
              fontWeight: "600",
              fontSize: "14px",
            }}>
              Rechercher un trajet
            </a>
          </div>

        ) : (

          /* Grille affichant toutes les cartes de l'historique. */
          <div
            className="historique-grid"
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(380px, 1fr))",
              gap: "16px",
            }}
          >
            {historique.map((h, i) => (

              /* Chaque carte représente un trajet réservé dans l'historique. */
              <div
                key={h.id}
                className="card-historique"
                style={{
                  background: "rgba(255,255,255,0.05)",
                  borderRadius: "14px",
                  padding: "20px",
                  border: "1px solid rgba(255,255,255,0.08)",
                  animationDelay: `${i * 0.05}s`,
                }}
              >
                {/* Trajet et statut sur la même ligne. */}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "12px" }}>
                  <p style={{ color: "white", fontWeight: "600", fontSize: "15px", margin: 0 }}>
                    {h.lieu_depart} — {h.destination}
                  </p>
                  <span style={{
                    background: `${couleurStatut(h.statut)}22`,
                    color: couleurStatut(h.statut),
                    fontSize: "11px",
                    fontWeight: "700",
                    padding: "3px 10px",
                    borderRadius: "20px",
                    textTransform: "uppercase" as const,
                    letterSpacing: "0.5px",
                    flexShrink: 0,
                    marginLeft: "8px",
                  }}>
                    {h.statut}
                  </span>
                </div>

                {/* Conducteur du trajet. */}
                <p style={{ color: "rgba(255,255,255,0.55)", fontSize: "13px", margin: "0 0 4px 0" }}>
                  <span style={{ color: "rgba(255,255,255,0.35)", textTransform: "uppercase" as const, fontSize: "11px", letterSpacing: "1px" }}>Conducteur</span>
                  <br />
                  {h.conducteur}
                </p>

                {/* Date du trajet. */}
                <p style={{ color: "rgba(255,255,255,0.55)", fontSize: "13px", margin: "8px 0 0 0" }}>
                  <span style={{ color: "rgba(255,255,255,0.35)", textTransform: "uppercase" as const, fontSize: "11px", letterSpacing: "1px" }}>Date</span>
                  <br />
                  {new Date(h.date_depart).toLocaleDateString("fr-CA", {
                    weekday: "long",
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </p>

              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}