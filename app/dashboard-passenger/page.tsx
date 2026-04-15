"use client";

/**
 * @page Dashboard Passager
 * @description Cette page représente le tableau de bord principal du passager.
 * Elle affiche un message de bienvenue personnalisé, un résumé de l'application,
 * une barre de recherche de trajets, et la liste complète des trajets disponibles.
 * La page est entièrement responsive pour une utilisation sur mobile et ordinateur.
 */

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

// ============================================================
// TYPES
// ============================================================

/**
 * Ce type représente la structure d'un trajet retourné par l'API.
 * Chaque trajet contient un identifiant, les villes de départ et d'arrivée,
 * le nom du conducteur, la date de départ et le nombre de places disponibles.
 */
interface Trip {
  id: number;
  lieu_depart: string;
  destination: string;
  conducteur: string;
  date_depart: string;
  places_disponibles: number;
}

/**
 * Ce type représente la structure de l'utilisateur connecté.
 * Ces informations sont récupérées depuis le localStorage au chargement de la page.
 */
interface User {
  id: number;
  nom: string;
  role: string;
}

// ============================================================
// COMPOSANT PRINCIPAL
// ============================================================

export default function PassengerDashboard() {

  // Cette variable d'état contient la liste de tous les trajets disponibles.
  const [trips, setTrips] = useState<Trip[]>([]);

  // Cette variable d'état contient les trajets filtrés selon la recherche du passager.
  const [tripsFiltres, setTripsFiltres] = useState<Trip[]>([]);

  // Cette variable d'état contient le texte saisi dans la barre de recherche.
  const [recherche, setRecherche] = useState("");

  // Cette variable d'état contient le message de confirmation ou d'erreur après une réservation.
  const [message, setMessage] = useState("");

  // Cette variable d'état contient les informations de l'utilisateur connecté.
  const [user, setUser] = useState<User | null>(null);

  // Cette variable d'état contient la liste des notifications du passager.
  const [notifications, setNotifications] = useState<any[]>([]);

  // Cette variable d'état contrôle l'affichage du panneau de notifications.
  const [notifOuvert, setNotifOuvert] = useState(false);

  // Cette variable d'état contrôle l'affichage du menu mobile.
  const [menuOuvert, setMenuOuvert] = useState(false);

  // Ce hook permet de rediriger l'utilisateur vers une autre page si nécessaire.
  const router = useRouter();

  // ============================================================
  // CHARGEMENT DES DONNÉES AU MONTAGE DU COMPOSANT
  // ============================================================

  useEffect(() => {
    /**
     * Cette fonction vérifie si l'utilisateur est bien connecté en tant que passager.
     * Si ce n'est pas le cas, il est automatiquement redirigé vers la page de connexion.
     * Si l'utilisateur est valide, on récupère tous les trajets disponibles depuis le serveur.
     */
    const userStocke: User = JSON.parse(localStorage.getItem("user") || "null");

    if (!userStocke || userStocke.role !== "passager") {
      router.push("/login");
      return;
    }

    setUser(userStocke);

    // On envoie une requête GET au serveur pour récupérer tous les trajets disponibles.
    fetch("http://localhost:4000/trips")
      .then((res) => res.json())
      .then((data) => {
        setTrips(data);
        setTripsFiltres(data);
      })
      .catch((err) => console.error("Erreur lors du chargement des trajets :", err));

    // On charge les notifications du passager depuis le serveur.
    fetch(`http://localhost:4000/notifications/${userStocke.id}`)
      .then((res) => res.json())
      .then((data) => setNotifications(data))
      .catch((err) => console.error("Erreur notifications :", err));

  }, []);

  // ============================================================
  // FONCTION DE RECHERCHE
  // ============================================================

  /**
   * Cette fonction filtre les trajets disponibles en temps réel selon le texte saisi
   * par le passager dans la barre de recherche.
   * @param valeur - Le texte saisi par le passager dans la barre de recherche.
   */
  const rechercherTrajets = (valeur: string) => {
    setRecherche(valeur);
    const filtre = trips.filter(
      (t) =>
        t.lieu_depart.toLowerCase().includes(valeur.toLowerCase()) ||
        t.destination.toLowerCase().includes(valeur.toLowerCase())
    );
    setTripsFiltres(filtre);
  };

  // ============================================================
  // FONCTION DE RÉSERVATION
  // ============================================================

  /**
   * Cette fonction est appelée lorsque le passager clique sur le bouton Réserver.
   * Elle envoie une requête POST au serveur avec l'identifiant du trajet et du passager.
   * @param tripId - L'identifiant unique du trajet que le passager souhaite réserver.
   */
  const reserver = async (tripId: number) => {
    const userActuel: User = JSON.parse(localStorage.getItem("user") || "null");

    if (!userActuel) {
      router.push("/login");
      return;
    }

    try {
      const res = await fetch("http://localhost:4000/reservations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          trip_id: tripId,
          passager_id: userActuel.id,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        setMessage("Réservation envoyée ! En attente de confirmation du conducteur.");
        setTimeout(() => setMessage(""), 4000);
      } else {
        setMessage("Erreur : " + data.message);
        setTimeout(() => setMessage(""), 3000);
      }

    } catch (err) {
      setMessage("Erreur de connexion au serveur.");
      setTimeout(() => setMessage(""), 3000);
    }
  };

  /**
   * Cette fonction marque toutes les notifications comme lues
   * et ferme le panneau de notifications.
   */
  const marquerLues = async () => {
    const user: User = JSON.parse(localStorage.getItem("user") || "null");
    await fetch(`http://localhost:4000/notifications/${user.id}/lire`, {
      method: "PUT",
    });
    setNotifications((prev) => prev.map((n) => ({ ...n, lu: true })));
    setNotifOuvert(false);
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
      background: "linear-gradient(135deg, #1e3a5f 0%, #0f2027 100%)",
      fontFamily: "'Arial', sans-serif",
    }}>

      <style>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .card-trip {
          animation: fadeInUp 0.4s ease forwards;
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }
        .card-trip:hover {
          transform: translateY(-4px);
          box-shadow: 0 12px 40px rgba(0,0,0,0.4) !important;
        }
        .btn-reserver:hover {
          background-color: #1d4ed8 !important;
          transition: background-color 0.2s ease;
        }
        .search-input:focus {
          border-color: #3b82f6 !important;
          box-shadow: 0 0 0 3px rgba(59,130,246,0.2);
          outline: none;
        }
        .nav-link {
          color: rgba(255,255,255,0.75);
          text-decoration: none;
          font-size: 15px;
          padding: 6px 12px;
          border-radius: 8px;
          transition: all 0.2s ease;
        }
        .nav-link:hover {
          color: white;
          background: rgba(255,255,255,0.1);
        }
        .menu-mobile {
          display: none;
        }
        @media (max-width: 768px) {
          .nav-links-desktop {
            display: none !important;
          }
          .menu-mobile {
            display: block !important;
          }
          .welcome-title {
            font-size: 1.6rem !important;
          }
          .welcome-section {
            padding: 32px 20px !important;
          }
          .stats-container {
            gap: 12px !important;
          }
          .stat-card {
            min-width: 100px !important;
            padding: 12px 16px !important;
          }
          .content-section {
            padding: 24px 16px !important;
          }
          .trips-grid {
            grid-template-columns: 1fr !important;
          }
          .resume-card {
            padding: 20px !important;
          }
        }
      `}</style>

      <nav style={{
  background: "rgba(15,32,39,0.95)",
  backdropFilter: "blur(10px)",
  padding: "14px 24px",
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  borderBottom: "1px solid rgba(255,255,255,0.08)",
  position: "sticky",
  top: 0,
  zIndex: 100,
}}>

  <h1 style={{ color: "white", fontSize: "1.3rem", fontWeight: "bold", margin: 0 }}>
    Move Together
  </h1>

  {/* ✅ NAVBAR DESKTOP */}
  <div className="nav-links-desktop" style={{ display: "flex", gap: "8px", alignItems: "center" }}>
    
    <a href="/dashboard-passenger" className="nav-link" style={{ color: "white", fontWeight: "600" }}>
      Accueil
    </a>

    {/*  AJOUT IMPORTANT */}
    <a href="/historique" className="nav-link">
      Historique
    </a>

    <a href="/mes-reservations" className="nav-link">
      Mes réservations
    </a>

    <a href="/chat" className="nav-link">
      Messages
    </a>

    {/*  lien profil */}
  <a href="/profil" className="nav-link">
    Mon profil
  </a>

    {/* Ce bouton affiche le nombre de notifications non lues du passager. */}
    <button
      onClick={() => {
        setNotifOuvert(!notifOuvert);
        if (!notifOuvert) marquerLues();
      }}
      style={{
        position: "relative",
        background: "rgba(255,255,255,0.1)",
        border: "none",
        borderRadius: "8px",
        padding: "6px 14px",
        cursor: "pointer",
        color: "white",
        fontSize: "14px",
        fontWeight: "600",
      }}
    >
      Notifications
      {/* Badge rouge affichant le nombre de notifications non lues. */}
      {notifications.filter((n) => !n.lu).length > 0 && (
        <span style={{
          position: "absolute",
          top: "-6px",
          right: "-6px",
          background: "#ef4444",
          color: "white",
          borderRadius: "50%",
          width: "18px",
          height: "18px",
          fontSize: "11px",
          fontWeight: "bold",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}>
          {notifications.filter((n) => !n.lu).length}
        </span>
      )}
    </button>

    <button
      onClick={deconnecter}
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
      }}
    >
      Déconnexion
    </button>

  </div>

  {/* MENU MOBILE */}
  <button
    className="menu-mobile"
    onClick={() => setMenuOuvert(!menuOuvert)}
    style={{
      background: "none",
      border: "none",
      color: "white",
      fontSize: "24px",
      cursor: "pointer",
      padding: "4px",
    }}
  >
    {menuOuvert ? "✕" : "☰"}
  </button>

</nav>

      {/* Panneau de notifications affiché lorsque le passager clique sur le bouton. */}
      {notifOuvert && (
        <div style={{
          position: "fixed",
          top: "60px",
          right: "20px",
          background: "#1e3a5f",
          border: "1px solid rgba(255,255,255,0.15)",
          borderRadius: "14px",
          padding: "16px",
          width: "320px",
          maxHeight: "400px",
          overflowY: "auto",
          zIndex: 200,
          boxShadow: "0 20px 60px rgba(0,0,0,0.5)",
        }}>

          {/* Titre du panneau de notifications. */}
          <h3 style={{ color: "white", fontWeight: "bold", fontSize: "15px", margin: "0 0 12px 0" }}>
            Notifications
          </h3>

          {/* Message quand aucune notification n'est disponible. */}
          {notifications.length === 0 ? (
            <p style={{ color: "rgba(255,255,255,0.4)", fontSize: "14px", textAlign: "center" }}>
              Aucune notification
            </p>
          ) : (
            notifications.map((n, i) => (
              <div
                key={i}
                style={{
                  background: n.lu ? "rgba(255,255,255,0.04)" : "rgba(59,130,246,0.15)",
                  borderRadius: "10px",
                  padding: "12px",
                  marginBottom: "8px",
                  border: n.lu
                    ? "1px solid rgba(255,255,255,0.06)"
                    : "1px solid rgba(59,130,246,0.3)",
                }}
              >
                {/* Contenu de la notification. */}
                <p style={{ color: "white", fontSize: "13px", margin: "0 0 4px 0" }}>
                  {n.message}
                </p>
                {/* Date de la notification. */}
                <p style={{ color: "rgba(255,255,255,0.35)", fontSize: "11px", margin: 0 }}>
                  {new Date(n.date_notification).toLocaleDateString("fr-CA")}
                </p>
              </div>
            ))
          )}
        </div>
      )}

      {/* Menu mobile déroulant. */}
      {menuOuvert && (
        <div style={{
          background: "rgba(15,32,39,0.98)",
          borderBottom: "1px solid rgba(255,255,255,0.08)",
          padding: "16px 24px",
          display: "flex",
          flexDirection: "column",
          gap: "8px",
          zIndex: 99,
        }}>
          
          

          <a href="/dashboard-passenger"
            style={{ color: "white", textDecoration: "none", padding: "10px 0", borderBottom: "1px solid rgba(255,255,255,0.08)", fontWeight: "600" }}>
            Accueil
         </a>
             <a href="/historique"
             style={{ color: "rgba(255,255,255,0.75)", textDecoration: "none", padding: "10px 0", borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
                 Historique
                    </a>
        <a href="/mes-reservations"
               style={{ color: "rgba(255,255,255,0.75)", textDecoration: "none", padding: "10px 0", borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
            Mes réservations
            </a>
            <a href="/profil" style={{ color: "rgba(255,255,255,0.75)", textDecoration: "none", padding: "6px 12px", borderRadius: "8px" }}>
            Mon profil
            </a>
           <a href="/chat"
           style={{ color: "rgba(255,255,255,0.75)", textDecoration: "none", padding: "10px 0", borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
             Messages
            </a>
          <button onClick={deconnecter}
            style={{
              color: "#f87171",
              background: "none",
              border: "none",
              textAlign: "left",
              padding: "10px 0",
              cursor: "pointer",
              fontSize: "15px",
              fontWeight: "600",
            }}>
            Déconnexion
          </button>
        </div>
      )}

      {/* ── Section de bienvenue ── */}
      <div
        className="welcome-section"
        style={{
          background: "rgba(255,255,255,0.03)",
          borderBottom: "1px solid rgba(255,255,255,0.06)",
          padding: "48px 40px",
          textAlign: "center",
        }}
      >

        {/* Message de bienvenue personnalisé avec le nom du passager connecté. */}
        <h2
          className="welcome-title"
          style={{
            color: "white",
            fontSize: "2.2rem",
            fontWeight: "bold",
            marginBottom: "8px",
            animation: "fadeInUp 0.5s ease forwards",
          }}
        >
          Bienvenue, {user?.nom}
        </h2>

        {/* Sous-titre indiquant l'espace passager. */}
        <p style={{
          color: "#3b82f6",
          fontSize: "0.85rem",
          fontWeight: "600",
          marginBottom: "28px",
          textTransform: "uppercase",
          letterSpacing: "2px",
        }}>
          Espace Passager
        </p>

        {/* Résumé de l'application Move Together. */}
        <div
          className="resume-card"
          style={{
            background: "rgba(59,130,246,0.08)",
            border: "1px solid rgba(59,130,246,0.2)",
            borderRadius: "16px",
            padding: "28px 32px",
            maxWidth: "680px",
            margin: "0 auto 32px auto",
            textAlign: "left",
          }}
        >
          <p style={{ color: "rgba(255,255,255,0.85)", fontSize: "0.95rem", lineHeight: "1.8", marginBottom: "12px" }}>
            <strong style={{ color: "white" }}>Move Together</strong> est une plateforme de covoiturage
            conçue pour faciliter les déplacements des étudiants et enseignants du Collège La Cité.
          </p>
          <p style={{ color: "rgba(255,255,255,0.75)", fontSize: "0.9rem", lineHeight: "1.8", marginBottom: "12px" }}>
            Trouvez un trajet selon votre ville de départ et destination, réservez une place en quelques
            clics et suivez vos réservations en temps réel.
          </p>
          <p style={{ color: "rgba(255,255,255,0.75)", fontSize: "0.9rem", lineHeight: "1.8", margin: 0 }}>
            Contactez votre conducteur directement via la messagerie intégrée pour toute question avant votre départ.
          </p>
        </div>

        {/* Statistiques rapides sur les trajets disponibles. */}
        <div
          className="stats-container"
          style={{
            display: "flex",
            justifyContent: "center",
            gap: "16px",
            flexWrap: "wrap",
          }}
        >

          {/* Nombre total de trajets disponibles. */}
          <div className="stat-card" style={{
            background: "rgba(59,130,246,0.15)",
            border: "1px solid rgba(59,130,246,0.25)",
            borderRadius: "12px",
            padding: "16px 24px",
            minWidth: "130px",
          }}>
            <p style={{ color: "#3b82f6", fontSize: "2rem", fontWeight: "bold", margin: 0 }}>
              {trips.length}
            </p>
            <p style={{ color: "rgba(255,255,255,0.6)", fontSize: "0.8rem", margin: 0 }}>
              Trajets disponibles
            </p>
          </div>

          {/* Nombre de villes de départ uniques. */}
          <div className="stat-card" style={{
            background: "rgba(34,197,94,0.15)",
            border: "1px solid rgba(34,197,94,0.25)",
            borderRadius: "12px",
            padding: "16px 24px",
            minWidth: "130px",
          }}>
            <p style={{ color: "#22c55e", fontSize: "2rem", fontWeight: "bold", margin: 0 }}>
              {[...new Set(trips.map(t => t.lieu_depart))].length}
            </p>
            <p style={{ color: "rgba(255,255,255,0.6)", fontSize: "0.8rem", margin: 0 }}>
              Villes desservies
            </p>
          </div>

          {/* Nombre total de places disponibles. */}
          <div className="stat-card" style={{
            background: "rgba(245,158,11,0.15)",
            border: "1px solid rgba(245,158,11,0.25)",
            borderRadius: "12px",
            padding: "16px 24px",
            minWidth: "130px",
          }}>
            <p style={{ color: "#f59e0b", fontSize: "2rem", fontWeight: "bold", margin: 0 }}>
              {trips.reduce((acc, t) => acc + t.places_disponibles, 0)}
            </p>
            <p style={{ color: "rgba(255,255,255,0.6)", fontSize: "0.8rem", margin: 0 }}>
              Places disponibles
            </p>
          </div>

        </div>
      </div>

      {/* ── Section principale du contenu ── */}
      <div className="content-section" style={{ padding: "36px 32px" }}>

        {/* Barre de recherche de trajets. */}
        <div style={{ maxWidth: "580px", margin: "0 auto 32px auto" }}>
          <input
            className="search-input"
            type="text"
            placeholder="Rechercher par ville de départ ou destination..."
            value={recherche}
            onChange={(e) => rechercherTrajets(e.target.value)}
            style={{
              width: "100%",
              padding: "14px 18px",
              borderRadius: "12px",
              border: "1px solid rgba(255,255,255,0.15)",
              background: "rgba(255,255,255,0.07)",
              color: "white",
              fontSize: "15px",
              boxSizing: "border-box",
              transition: "border-color 0.2s ease",
            }}
          />
        </div>

        {/* Titre de la section avec compteur de résultats. */}
        <h2 style={{
          color: "white",
          fontSize: "1.4rem",
          fontWeight: "bold",
          marginBottom: "20px",
          textAlign: "center",
        }}>
          Trajets disponibles
          <span style={{ color: "rgba(255,255,255,0.4)", fontSize: "0.9rem", marginLeft: "10px", fontWeight: "normal" }}>
            ({tripsFiltres.length} résultat{tripsFiltres.length > 1 ? "s" : ""})
          </span>
        </h2>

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
            maxWidth: "580px",
            margin: "0 auto 24px auto",
          }}>
            {message}
          </div>
        )}

        {/* Message quand aucun trajet ne correspond à la recherche. */}
        {tripsFiltres.length === 0 && (
          <p style={{ color: "rgba(255,255,255,0.5)", textAlign: "center", fontSize: "16px" }}>
            Aucun trajet trouvé pour cette recherche.
          </p>
        )}

        {/* Grille responsive des trajets disponibles. */}
        <div
          className="trips-grid"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
            gap: "20px",
          }}
        >

          {tripsFiltres.map((trip) => (

            /* Carte de trajet avec informations et bouton de réservation. */
            <div
              key={trip.id}
              className="card-trip"
              style={{
                background: "rgba(255,255,255,0.05)",
                borderRadius: "16px",
                padding: "22px",
                border: "1px solid rgba(255,255,255,0.1)",
                boxShadow: "0 4px 20px rgba(0,0,0,0.2)",
              }}
            >
              {/* Trajet : ville de départ et destination. */}
              <h3 style={{
                color: "white",
                fontSize: "1.1rem",
                fontWeight: "bold",
                marginBottom: "14px",
                paddingBottom: "12px",
                borderBottom: "1px solid rgba(255,255,255,0.08)",
              }}>
                {trip.lieu_depart} — {trip.destination}
              </h3>

              {/* Conducteur du trajet. */}
              <p style={{ color: "rgba(255,255,255,0.65)", marginBottom: "6px", fontSize: "14px" }}>
                <span style={{ color: "rgba(255,255,255,0.4)", fontSize: "12px", textTransform: "uppercase", letterSpacing: "1px" }}>Conducteur</span>
                <br />
                {trip.conducteur}
              </p>

              {/* Date de départ du trajet. */}
              <p style={{ color: "rgba(255,255,255,0.65)", marginBottom: "6px", fontSize: "14px" }}>
                <span style={{ color: "rgba(255,255,255,0.4)", fontSize: "12px", textTransform: "uppercase", letterSpacing: "1px" }}>Date</span>
                <br />
                {new Date(trip.date_depart).toLocaleDateString("fr-CA", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
              </p>

              {/* Nombre de places disponibles. */}
              <p style={{ color: "rgba(255,255,255,0.65)", marginBottom: "18px", fontSize: "14px" }}>
                <span style={{ color: "rgba(255,255,255,0.4)", fontSize: "12px", textTransform: "uppercase", letterSpacing: "1px" }}>Places disponibles</span>
                <br />
                <span style={{ color: "#22c55e", fontWeight: "bold", fontSize: "16px" }}>{trip.places_disponibles}</span>
              </p>

              {/* Bouton de réservation du trajet. */}
              <button
                className="btn-reserver"
                onClick={() => reserver(trip.id)}
                style={{
                  backgroundColor: "#3b82f6",
                  color: "white",
                  padding: "12px 20px",
                  borderRadius: "10px",
                  border: "none",
                  cursor: "pointer",
                  fontWeight: "600",
                  fontSize: "15px",
                  width: "100%",
                }}
              >
                Réserver ce trajet
              </button>

            </div>
          ))}

        </div>
      </div>
    </div>
  );
}