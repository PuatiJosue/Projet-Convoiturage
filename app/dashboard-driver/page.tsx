"use client";

/**
 * @page Dashboard Conducteur
 * @description Cette page représente le tableau de bord principal du conducteur.
 * Elle affiche un menu de navigation vers toutes les fonctionnalités disponibles
 * pour le conducteur, ainsi que la liste des réservations faites par les passagers.
 * La page est entièrement responsive pour une utilisation sur mobile et ordinateur.
 */

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

// ============================================================
// TYPES
// ============================================================

/**
 * Ce type représente la structure d'une réservation retournée par l'API.
 * Elle contient l'identifiant, le nom du passager, la destination et le statut.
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

export default function DriverDashboard() {

  // Cette variable d'état contient la liste des réservations faites sur les trajets du conducteur.
  const [reservations, setReservations] = useState<Reservation[]>([]);

  // Cette variable d'état contient les informations du conducteur connecté.
  const [user, setUser] = useState<User | null>(null);

  // Cette variable d'état contrôle l'affichage du menu mobile.
  const [menuOuvert, setMenuOuvert] = useState(false);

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
    const userStocke: User = JSON.parse(localStorage.getItem("user") || "null");

    if (!userStocke || userStocke.role !== "conducteur") {
      router.push("/login");
      return;
    }

    setUser(userStocke);

    // On envoie une requête GET au serveur pour récupérer les réservations du conducteur connecté.
    fetch(`http://localhost:4000/reservations/conducteur/${userStocke.id}`)
      .then((res) => res.json())
      .then((data) => setReservations(data))
      .catch((err) => console.error("Erreur lors du chargement des réservations :", err));

  }, []);

  // ============================================================
  // FONCTION DE CONTACT PASSAGER
  // ============================================================

  /**
   * Cette fonction redirige le conducteur vers la page de chat avec le passager sélectionné.
   * Elle passe le nom du passager via l'URL pour identifier le destinataire du chat.
   * @param nomPassager - Le nom du passager que le conducteur souhaite contacter.
   */
  const contacterPassager = (nomPassager: string) => {
    router.push(`/chat?with=${nomPassager}`);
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
  // COULEUR DU STATUT
  // ============================================================

  /**
   * Cette fonction retourne la couleur appropriée selon le statut de la réservation.
   * @param statut - Le statut actuel de la réservation.
   */
  const couleurStatut = (statut: string) => {
    if (statut === "confirmé") return "#22c55e";
    if (statut === "refusé") return "#ef4444";
    return "#facc15";
  };

  // ============================================================
  // RENDU DE LA PAGE
  // ============================================================

  return (
    <div style={{
      minHeight: "100vh",
      backgroundImage: "url('/route-nuit.png')",
      backgroundSize: "cover",
      backgroundPosition: "center",
      backgroundRepeat: "no-repeat",
      fontFamily: "'Arial', sans-serif",
      position: "relative",
    }}>

      {/* Couche sombre par-dessus l'image de fond pour améliorer la lisibilité. */}
      <div style={{
        position: "fixed",
        top: 0, left: 0,
        width: "100%", height: "100%",
        background: "rgba(0,0,0,0.6)",
        zIndex: 0,
      }} />

      <style>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .card-nav {
          transition: all 0.2s ease;
        }
        .card-nav:hover {
          background: rgba(255,255,255,0.3) !important;
          transform: translateY(-2px);
        }
        .btn-contacter:hover {
          background-color: #6d28d9 !important;
          transition: background-color 0.2s ease;
        }
        .btn-deconnexion:hover {
          background: rgba(239,68,68,0.3) !important;
          transition: background 0.2s ease;
        }
        @media (max-width: 768px) {
          .nav-links-desktop {
            display: none !important;
          }
          .menu-mobile-btn {
            display: block !important;
          }
          .main-container {
            width: 100% !important;
            margin: 0 !important;
            border-radius: 0 !important;
            min-height: 100vh !important;
            padding: 24px 16px !important;
          }
          .nav-grid {
            grid-template-columns: 1fr 1fr !important;
            gap: 12px !important;
          }
          .nav-card {
            padding: 16px 12px !important;
            font-size: 13px !important;
          }
          .main-title {
            font-size: 1.5rem !important;
          }
        }
      `}</style>

      {/* ── Barre de navigation principale ── */}
      <nav style={{
        position: "relative",
        zIndex: 10,
        background: "rgba(0,0,0,0.5)",
        backdropFilter: "blur(10px)",
        padding: "14px 24px",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        borderBottom: "1px solid rgba(255,255,255,0.1)",
      }}>

        {/* Nom de l'application. */}
        <h1 style={{ color: "white", fontSize: "1.3rem", fontWeight: "bold", margin: 0 }}>
          Move Together
        </h1>

        {/* Liens de navigation pour ordinateur. */}
        <div className="nav-links-desktop" style={{ display: "flex", gap: "8px", alignItems: "center" }}>
          <a href="/dashboard-driver"
            style={{ color: "white", textDecoration: "none", fontWeight: "600", padding: "6px 12px", borderRadius: "8px", background: "rgba(255,255,255,0.1)" }}>
            Tableau de bord
          </a>
          <a href="/publier"
            style={{ color: "rgba(255,255,255,0.75)", textDecoration: "none", padding: "6px 12px", borderRadius: "8px" }}>
            Publier
          </a>
          <a href="/mes-trajets"
            style={{ color: "rgba(255,255,255,0.75)", textDecoration: "none", padding: "6px 12px", borderRadius: "8px" }}>
            Mes trajets
          </a>
          <a href="/profil" 
          style={{ color: "rgba(255,255,255,0.75)", textDecoration: "none", padding: "6px 12px", borderRadius: "8px" }}>
          Mon profil
         </a>


          <a href="/reservations"
            style={{ color: "rgba(255,255,255,0.75)", textDecoration: "none", padding: "6px 12px", borderRadius: "8px" }}>
            Réservations
          </a>
          <button onClick={deconnecter}
            style={{
              color: "#f87171",
              background: "none",
              border: "1px solid rgba(248,113,113,0.3)",
              borderRadius: "8px",
              padding: "6px 14px",
              cursor: "pointer",
              fontSize: "14px",
              fontWeight: "600",
              marginLeft: "8px",
            }}>
            Déconnexion
          </button>
        </div>

        {/* Bouton menu hamburger pour mobile. */}
        <button
          className="menu-mobile-btn"
          onClick={() => setMenuOuvert(!menuOuvert)}
          style={{
            display: "none",
            background: "none",
            border: "none",
            color: "white",
            fontSize: "24px",
            cursor: "pointer",
          }}
        >
          {menuOuvert ? "✕" : "☰"}
        </button>
      </nav>

      {/* Menu mobile déroulant. */}
      {menuOuvert && (
        <div style={{
          position: "relative",
          zIndex: 9,
          background: "rgba(0,0,0,0.9)",
          padding: "16px 24px",
          display: "flex",
          flexDirection: "column",
          gap: "4px",
          borderBottom: "1px solid rgba(255,255,255,0.1)",
        }}>
          {[
            { href: "/dashboard-driver", label: "Tableau de bord" },
            { href: "/publier", label: "Publier un trajet" },
            { href: "/mes-trajets", label: "Mes trajets" },
            { href: "/reservations", label: "Réservations" },
          ].map((link) => (
            <a key={link.href} href={link.href}
              style={{ color: "rgba(255,255,255,0.85)", textDecoration: "none", padding: "12px 0", borderBottom: "1px solid rgba(255,255,255,0.06)", fontSize: "15px" }}>
              {link.label}
            </a>
          ))}
          <button onClick={deconnecter}
            style={{ color: "#f87171", background: "none", border: "none", textAlign: "left", padding: "12px 0", cursor: "pointer", fontSize: "15px", fontWeight: "600" }}>
            Déconnexion
          </button>
        </div>
      )}

      {/* ── Contenu principal ── */}
      <div style={{ position: "relative", zIndex: 1, padding: "32px 16px", display: "flex", justifyContent: "center" }}>

        <div
          className="main-container"
          style={{
            background: "rgba(255,255,255,0.1)",
            backdropFilter: "blur(16px)",
            borderRadius: "20px",
            padding: "36px 32px",
            width: "100%",
            maxWidth: "640px",
            border: "1px solid rgba(255,255,255,0.15)",
            boxShadow: "0 20px 60px rgba(0,0,0,0.4)",
          }}
        >

          {/* Titre et message de bienvenue du conducteur. */}
          <div style={{ textAlign: "center", marginBottom: "32px" }}>
            <h1 className="main-title" style={{ color: "white", fontSize: "1.8rem", fontWeight: "bold", margin: "0 0 8px 0" }}>
              Espace Conducteur
            </h1>
            <p style={{ color: "rgba(255,255,255,0.5)", margin: 0, fontSize: "14px" }}>
              Bienvenue, {user?.nom}
            </p>
          </div>

          {/* Grille de navigation vers les fonctionnalités principales. */}
          <div
            className="nav-grid"
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "16px",
              marginBottom: "36px",
            }}
          >

            {/* Lien vers la publication d'un nouveau trajet. */}
            <a href="/publier"
              className="card-nav nav-card"
              style={{
                padding: "20px 16px",
                borderRadius: "14px",
                background: "rgba(59,130,246,0.2)",
                border: "1px solid rgba(59,130,246,0.3)",
                color: "white",
                textDecoration: "none",
                fontWeight: "600",
                fontSize: "14px",
                textAlign: "center",
                display: "block",
              }}>
              <div style={{ fontSize: "24px", marginBottom: "8px" }}>+</div>
              Publier un trajet
            </a>

            {/* Lien vers la liste des trajets publiés. */}
            <a href="/mes-trajets"
              className="card-nav nav-card"
              style={{
                padding: "20px 16px",
                borderRadius: "14px",
                background: "rgba(34,197,94,0.2)",
                border: "1px solid rgba(34,197,94,0.3)",
                color: "white",
                textDecoration: "none",
                fontWeight: "600",
                fontSize: "14px",
                textAlign: "center",
                display: "block",
              }}>
              <div style={{ fontSize: "24px", marginBottom: "8px" }}>≡</div>
              Mes trajets
            </a>

            {/* Lien vers la page des réservations. */}
            <a href="/reservations"
              className="card-nav nav-card"
              style={{
                padding: "20px 16px",
                borderRadius: "14px",
                background: "rgba(168,85,247,0.2)",
                border: "1px solid rgba(168,85,247,0.3)",
                color: "white",
                textDecoration: "none",
                fontWeight: "600",
                fontSize: "14px",
                textAlign: "center",
                display: "block",
              }}>
              <div style={{ fontSize: "24px", marginBottom: "8px" }}>✓</div>
              Réservations
            </a>

            {/* Lien vers la page des statistiques. */}
            <a href="/stats"
              className="card-nav nav-card"
              style={{
                padding: "20px 16px",
                borderRadius: "14px",
                background: "rgba(245,158,11,0.2)",
                border: "1px solid rgba(245,158,11,0.3)",
                color: "white",
                textDecoration: "none",
                fontWeight: "600",
                fontSize: "14px",
                textAlign: "center",
                display: "block",
              }}>
              <div style={{ fontSize: "24px", marginBottom: "8px" }}>↗</div>
              Statistiques
            </a>

          </div>

          {/* Section des réservations récentes des passagers. */}
          <div>

            {/* Titre de la section des réservations. */}
            <h2 style={{
              color: "white",
              fontSize: "1.1rem",
              fontWeight: "600",
              marginBottom: "16px",
              paddingBottom: "12px",
              borderBottom: "1px solid rgba(255,255,255,0.1)",
            }}>
              Réservations de vos passagers
            </h2>

            {/* Message quand aucune réservation n'est disponible. */}
            {reservations.length === 0 ? (
              <p style={{ color: "rgba(255,255,255,0.45)", textAlign: "center", fontSize: "14px", padding: "20px 0" }}>
                Aucune réservation pour le moment.
              </p>
            ) : (

              /* Liste des réservations avec informations et bouton de contact. */
              reservations.map((r) => (
                <div
                  key={r.id}
                  style={{
                    background: "rgba(255,255,255,0.07)",
                    borderRadius: "12px",
                    padding: "16px",
                    marginBottom: "10px",
                    border: "1px solid rgba(255,255,255,0.1)",
                    animation: "fadeInUp 0.4s ease forwards",
                  }}
                >
                  {/* Nom du passager et statut sur la même ligne. */}
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                    <p style={{ color: "white", fontWeight: "600", margin: 0, fontSize: "15px" }}>
                      {r.passager}
                    </p>
                    <span style={{
                      color: couleurStatut(r.statut),
                      fontWeight: "600",
                      fontSize: "12px",
                      background: "rgba(255,255,255,0.08)",
                      padding: "3px 10px",
                      borderRadius: "20px",
                    }}>
                      {r.statut}
                    </span>
                  </div>

                  {/* Destination du trajet réservé. */}
                  <p style={{ color: "rgba(255,255,255,0.55)", margin: "0 0 12px 0", fontSize: "13px" }}>
                    Destination : {r.destination}
                  </p>

                  {/* Bouton pour contacter le passager via le chat. */}
                  <button
                    className="btn-contacter"
                    onClick={() => contacterPassager(r.passager)}
                    style={{
                      backgroundColor: "#7c3aed",
                      color: "white",
                      padding: "8px 16px",
                      borderRadius: "8px",
                      border: "none",
                      cursor: "pointer",
                      fontWeight: "600",
                      fontSize: "13px",
                      width: "100%",
                    }}
                  >
                    Contacter {r.passager}
                  </button>

                </div>
              ))
            )}
          </div>

          {/* Bouton de déconnexion. */}
          <button
            className="btn-deconnexion"
            onClick={deconnecter}
            style={{
              marginTop: "24px",
              background: "rgba(239,68,68,0.15)",
              color: "#f87171",
              border: "1px solid rgba(239,68,68,0.25)",
              padding: "12px 24px",
              borderRadius: "10px",
              cursor: "pointer",
              fontWeight: "600",
              width: "100%",
              fontSize: "15px",
            }}
          >
            Déconnexion
          </button>

        </div>
      </div>
    </div>
  );
}