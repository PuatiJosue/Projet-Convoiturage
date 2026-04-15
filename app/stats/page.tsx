"use client";

/**
 * @page Statistiques Conducteur
 * @description Cette page affiche les statistiques personnelles du conducteur connecté,
 * incluant le nombre de trajets publiés, les revenus totaux, les réservations confirmées
 * et le nombre de passagers transportés.
 */

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

// ============================================================
// TYPES
// ============================================================

/**
 * Ce type représente la structure des statistiques retournées par l'API.
 */
interface Stats {
  total_trajets: number;
  revenus_totaux: number;
  total_reservations: number;
  total_passagers: number;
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

export default function StatsConducteur() {

  // Cette variable d'état contient les statistiques du conducteur connecté.
  const [stats, setStats] = useState<Stats | null>(null);

  // Cette variable d'état contient les informations du conducteur connecté.
  const [user, setUser] = useState<User | null>(null);

  // Cette variable d'état indique si les données sont en cours de chargement.
  const [chargement, setChargement] = useState(true);

  // Ce hook permet de rediriger l'utilisateur vers une autre page si nécessaire.
  const router = useRouter();

  // ============================================================
  // CHARGEMENT DES DONNÉES AU MONTAGE DU COMPOSANT
  // ============================================================

  useEffect(() => {
    /**
     * Cette fonction vérifie si l'utilisateur est bien connecté en tant que conducteur.
     * Si ce n'est pas le cas, il est automatiquement redirigé vers la page de connexion.
     * Si l'utilisateur est valide, on récupère ses statistiques depuis le serveur.
     */
    const userStocke: User = JSON.parse(localStorage.getItem("user") || "null");

    if (!userStocke || userStocke.role !== "conducteur") {
      router.push("/login");
      return;
    }

    setUser(userStocke);

    // On récupère les statistiques du conducteur depuis le serveur.
    fetch(`http://localhost:4000/stats/conducteur/${userStocke.id}`)
      .then((res) => res.json())
      .then((data) => {
        setStats(data);
        setChargement(false);
      })
      .catch((err) => {
        console.error("Erreur chargement statistiques :", err);
        setChargement(false);
      });

  }, []);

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
      background: "linear-gradient(135deg, #1e3a5f 0%, #0f2027 100%)",
      fontFamily: "'Arial', sans-serif",
    }}>

      <style>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .stat-card {
          animation: fadeInUp 0.4s ease forwards;
          transition: transform 0.2s ease;
        }
        .stat-card:hover {
          transform: translateY(-4px);
        }
        @media (max-width: 768px) {
          .nav-links {
            display: none !important;
          }
          .stats-grid {
            grid-template-columns: 1fr 1fr !important;
            gap: 12px !important;
          }
          .content-padding {
            padding: 20px 16px !important;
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

        {/* Liens de navigation vers les sections principales. */}
        <div className="nav-links" style={{ display: "flex", gap: "8px", alignItems: "center" }}>
          <a href="/dashboard-driver"
            style={{ color: "rgba(255,255,255,0.7)", textDecoration: "none", padding: "6px 12px", borderRadius: "8px", fontSize: "14px" }}>
            Tableau de bord
          </a>
          <a href="/publier"
            style={{ color: "rgba(255,255,255,0.7)", textDecoration: "none", padding: "6px 12px", borderRadius: "8px", fontSize: "14px" }}>
            Publier
          </a>
          <a href="/mes-trajets"
            style={{ color: "rgba(255,255,255,0.7)", textDecoration: "none", padding: "6px 12px", borderRadius: "8px", fontSize: "14px" }}>
            Mes trajets
          </a>
          <a href="/stats"
            style={{ color: "white", textDecoration: "none", padding: "6px 12px", borderRadius: "8px", fontSize: "14px", fontWeight: "600", background: "rgba(255,255,255,0.1)" }}>
            Statistiques
          </a>
          {/* Ce bouton déconnecte le conducteur et le redirige vers la page de connexion. */}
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
      <div className="content-padding" style={{ padding: "40px 24px", maxWidth: "900px", margin: "0 auto" }}>

        {/* Titre et message de bienvenue. */}
        <div style={{ textAlign: "center", marginBottom: "40px" }}>
          <h2 style={{
            color: "white",
            fontSize: "1.8rem",
            fontWeight: "bold",
            margin: "0 0 8px 0",
          }}>
            Mes statistiques
          </h2>
          <p style={{ color: "rgba(255,255,255,0.5)", fontSize: "14px", margin: 0 }}>
            Bonjour {user?.nom} — voici un résumé de votre activité sur Move Together
          </p>
        </div>

        {/* Affichage pendant le chargement des données. */}
        {chargement ? (
          <p style={{ color: "rgba(255,255,255,0.5)", textAlign: "center" }}>
            Chargement des statistiques...
          </p>
        ) : (

          <div
            className="stats-grid"
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
              gap: "20px",
              marginBottom: "40px",
            }}
          >

            {/* Carte affichant le nombre total de trajets publiés par le conducteur. */}
            <div
              className="stat-card"
              style={{
                background: "rgba(59,130,246,0.15)",
                border: "1px solid rgba(59,130,246,0.3)",
                borderRadius: "16px",
                padding: "24px",
                textAlign: "center",
              }}
            >
              <p style={{ color: "#3b82f6", fontSize: "3rem", fontWeight: "bold", margin: "0 0 8px 0" }}>
                {stats?.total_trajets}
              </p>
              <p style={{ color: "rgba(255,255,255,0.7)", fontSize: "14px", margin: 0 }}>
                Trajets publiés
              </p>
            </div>

            {/* Carte affichant le nombre total de réservations confirmées. */}
            <div
              className="stat-card"
              style={{
                background: "rgba(168,85,247,0.15)",
                border: "1px solid rgba(168,85,247,0.3)",
                borderRadius: "16px",
                padding: "24px",
                textAlign: "center",
                animationDelay: "0.1s",
              }}
            >
              <p style={{ color: "#a855f7", fontSize: "3rem", fontWeight: "bold", margin: "0 0 8px 0" }}>
                {stats?.total_reservations}
              </p>
              <p style={{ color: "rgba(255,255,255,0.7)", fontSize: "14px", margin: 0 }}>
                Réservations confirmées
              </p>
            </div>

            {/* Carte affichant le nombre total de passagers transportés. */}
            <div
              className="stat-card"
              style={{
                background: "rgba(34,197,94,0.15)",
                border: "1px solid rgba(34,197,94,0.3)",
                borderRadius: "16px",
                padding: "24px",
                textAlign: "center",
                animationDelay: "0.2s",
              }}
            >
              <p style={{ color: "#22c55e", fontSize: "3rem", fontWeight: "bold", margin: "0 0 8px 0" }}>
                {stats?.total_passagers}
              </p>
              <p style={{ color: "rgba(255,255,255,0.7)", fontSize: "14px", margin: 0 }}>
                Passagers transportés
              </p>
            </div>

            {/* Carte affichant les revenus totaux générés par le conducteur. */}
            <div
              className="stat-card"
              style={{
                background: "rgba(245,158,11,0.15)",
                border: "1px solid rgba(245,158,11,0.3)",
                borderRadius: "16px",
                padding: "24px",
                textAlign: "center",
                animationDelay: "0.3s",
              }}
            >
              <p style={{ color: "#f59e0b", fontSize: "3rem", fontWeight: "bold", margin: "0 0 8px 0" }}>
                {Number(stats?.revenus_totaux || 0).toFixed(2)} $
              </p>
              <p style={{ color: "rgba(255,255,255,0.7)", fontSize: "14px", margin: 0 }}>
                Revenus totaux
              </p>
            </div>

          </div>
        )}

        {/* Message informatif sur les revenus. */}
        <div style={{
          background: "rgba(245,158,11,0.08)",
          border: "1px solid rgba(245,158,11,0.2)",
          borderRadius: "12px",
          padding: "16px 20px",
          textAlign: "center",
        }}>
          <p style={{ color: "rgba(255,255,255,0.6)", fontSize: "13px", margin: 0 }}>
            Les revenus sont calculés automatiquement selon le prix de chaque trajet publié.
            Vous pouvez définir le prix lors de la publication d'un trajet.
          </p>
        </div>

      </div>
    </div>
  );
}