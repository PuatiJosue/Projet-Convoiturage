"use client";

/**
 * @page Dashboard Administrateur
 * @description Cette page représente le tableau de bord de l'administrateur.
 * Elle affiche tous les utilisateurs, trajets et réservations de la plateforme,
 * et permet à l'administrateur de supprimer des éléments si nécessaire.
 * La page est entièrement responsive pour une utilisation sur mobile et ordinateur.
 */

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

// ============================================================
// TYPES
// ============================================================

/**
 * Ce type représente la structure d'un utilisateur retourné par l'API.
 */
interface User {
  id: number;
  nom: string;
  email: string;
  role: string;
  actif: boolean;
}

/**
 * Ce type représente la structure d'un trajet retourné par l'API.
 */
interface Trip {
  id: number;
  conducteur: string;
  lieu_depart: string;
  destination: string;
  date_depart: string;
  places_disponibles: number;
}

/**
 * Ce type représente la structure d'une réservation retournée par l'API.
 */
interface Reservation {
  id: number;
  passager: string;
  destination: string;
  statut: string;
}

// ============================================================
// COMPOSANT PRINCIPAL
// ============================================================

export default function DashboardAdmin() {

  // Ces variables d'état contiennent les données de la plateforme.
  const [users, setUsers] = useState<User[]>([]);
  const [trips, setTrips] = useState<Trip[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);

  // Cette variable d'état contient l'onglet actif du dashboard.
  const [onglet, setOnglet] = useState<"stats" | "users" | "trips" | "reservations">("stats");

  // Cette variable d'état contient le message de confirmation après une action.
  const [message, setMessage] = useState("");

  // Cette variable d'état contrôle l'affichage du menu mobile.
  const [menuOuvert, setMenuOuvert] = useState(false);

  // Ce hook permet de rediriger l'utilisateur vers une autre page si nécessaire.
  const router = useRouter();

  // ============================================================
  // CHARGEMENT DES DONNÉES AU MONTAGE DU COMPOSANT
  // ============================================================

  useEffect(() => {
    /**
     * Cette fonction vérifie si l'utilisateur est bien connecté en tant qu'administrateur.
     * Si ce n'est pas le cas, il est automatiquement redirigé vers la page de connexion.
     */
    const user = JSON.parse(localStorage.getItem("user") || "null");

    if (!user || user.role !== "administrateur") {
      router.push("/login");
      return;
    }

    chargerDonnees();
  }, []);

  // ============================================================
  // FONCTION DE CHARGEMENT DES DONNÉES
  // ============================================================

  /**
   * Cette fonction charge tous les utilisateurs, trajets et réservations
   * depuis le serveur pour les afficher dans le dashboard administrateur.
   */
  const chargerDonnees = () => {
    fetch("http://localhost:4000/users")
      .then((res) => res.json())
      .then((data) => setUsers(data))
      .catch((err) => console.error("Erreur chargement users :", err));

    fetch("http://localhost:4000/trips")
      .then((res) => res.json())
      .then((data) => setTrips(data))
      .catch((err) => console.error("Erreur chargement trips :", err));

    fetch("http://localhost:4000/reservations")
      .then((res) => res.json())
      .then((data) => setReservations(data))
      .catch((err) => console.error("Erreur chargement reservations :", err));
  };

  // ============================================================
  // FONCTION DE SUPPRESSION D'UN UTILISATEUR
  // ============================================================

  /**
   * Cette fonction envoie une requête DELETE au serveur pour supprimer un utilisateur.
   * @param id - L'identifiant unique de l'utilisateur à supprimer.
   */
  const supprimerUser = async (id: number) => {
    if (!confirm("Voulez-vous vraiment supprimer cet utilisateur ?")) return;
    try {
      const res = await fetch(`http://localhost:4000/users/${id}`, { method: "DELETE" });
      if (res.ok) {
        setMessage("Utilisateur supprimé avec succès.");
        setTimeout(() => setMessage(""), 3000);
        chargerDonnees();
      }
    } catch (err) {
      console.error("Erreur suppression user :", err);
    }
  };

  // ============================================================
  // FONCTION DE SUPPRESSION D'UN TRAJET
  // ============================================================

  /**
   * Cette fonction envoie une requête DELETE au serveur pour supprimer un trajet.
   * @param id - L'identifiant unique du trajet à supprimer.
   */
  const supprimerTrip = async (id: number) => {
    if (!confirm("Voulez-vous vraiment supprimer ce trajet ?")) return;
    try {
      const res = await fetch(`http://localhost:4000/trips/${id}`, { method: "DELETE" });
      if (res.ok) {
        setMessage("Trajet supprimé avec succès.");
        setTimeout(() => setMessage(""), 3000);
        chargerDonnees();
      }
    } catch (err) {
      console.error("Erreur suppression trip :", err);
    }
  };

  /**
   * Cette fonction active ou désactive un utilisateur selon la décision de l'administrateur.
   * Elle envoie une requête PUT au serveur pour mettre à jour le statut de l'utilisateur.
   * @param id - L'identifiant unique de l'utilisateur à activer ou désactiver.
   * @param actif - Le nouveau statut de l'utilisateur (true = actif, false = désactivé).
   */
  const toggleActif = async (id: number, actif: boolean) => {
    try {
      const res = await fetch(`http://localhost:4000/users/${id}/activer`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ actif: !actif }),
      });

      if (res.ok) {
        setMessage(!actif ? "Utilisateur activé avec succès." : "Utilisateur désactivé avec succès.");
        setTimeout(() => setMessage(""), 3000);
        chargerDonnees();
      }
    } catch (err) {
      console.error("Erreur activation/désactivation :", err);
    }
  };

  // ============================================================
  // FONCTION UTILITAIRE POUR LA COULEUR DU STATUT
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

  /**
   * Cette fonction retourne la couleur appropriée selon le rôle de l'utilisateur.
   * @param role - Le rôle de l'utilisateur.
   */
  const couleurRole = (role: string) => {
    if (role === "conducteur") return "#22c55e";
    if (role === "administrateur") return "#f59e0b";
    return "#a855f7";
  };

  // ============================================================
  // FONCTION DE DÉCONNEXION
  // ============================================================

  /**
   * Cette fonction déconnecte l'administrateur en supprimant ses informations du localStorage.
   * Une fois déconnecté, il est redirigé automatiquement vers la page de connexion.
   */
  const deconnecter = () => {
    localStorage.removeItem("user");
    router.push("/login");
  };

  // ============================================================
  // CONFIGURATION DES ONGLETS
  // ============================================================

  /**
   * Ce tableau contient la configuration de tous les onglets de navigation du dashboard.
   * Chaque onglet possède un identifiant unique et un libellé affiché à l'écran.
   */
  const onglets = [
    { id: "stats", label: "Statistiques" },
    { id: "users", label: "Utilisateurs" },
    { id: "trips", label: "Trajets" },
    { id: "reservations", label: "Réservations" },
  ];

  // ============================================================
  // RENDU DE LA PAGE
  // ============================================================

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #0f2027 0%, #1e3a5f 50%, #0f2027 100%)",
      fontFamily: "'Arial', sans-serif",
    }}>

      <style>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(16px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .data-row {
          transition: background 0.15s ease;
        }
        .data-row:hover {
          background: rgba(255,255,255,0.08) !important;
        }
        .btn-delete:hover {
          background-color: #b91c1c !important;
          transition: background-color 0.2s ease;
        }
        .onglet-btn {
          transition: all 0.2s ease;
          white-space: nowrap;
        }
        .onglet-btn:hover {
          background: rgba(255,255,255,0.15) !important;
        }
        @media (max-width: 768px) {
          .nav-desktop {
            display: none !important;
          }
          .menu-mobile-btn {
            display: block !important;
          }
          .content-padding {
            padding: 20px 16px !important;
          }
          .stats-grid {
            grid-template-columns: 1fr 1fr !important;
            gap: 12px !important;
          }
          .stat-card {
            padding: 16px !important;
          }
          .stat-number {
            font-size: 2rem !important;
          }
          .onglets-container {
            gap: 8px !important;
          }
          .onglet-btn {
            padding: 8px 14px !important;
            font-size: 13px !important;
          }
          .row-content {
            flex-direction: column !important;
            gap: 12px !important;
          }
          .btn-delete {
            width: 100% !important;
          }
          .page-title {
            font-size: 1.4rem !important;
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

        {/* Nom et badge administrateur. */}
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <h1 style={{ color: "white", fontSize: "1.2rem", fontWeight: "bold", margin: 0 }}>
            Move Together
          </h1>
          <span style={{
            background: "rgba(245,158,11,0.2)",
            border: "1px solid rgba(245,158,11,0.4)",
            color: "#f59e0b",
            fontSize: "11px",
            fontWeight: "700",
            padding: "2px 8px",
            borderRadius: "20px",
            textTransform: "uppercase",
            letterSpacing: "1px",
          }}>
            Admin
          </span>
        </div>

        {/* Bouton de déconnexion pour ordinateur. */}
        <button
          className="nav-desktop"
          onClick={deconnecter}
          style={{
            color: "#f87171",
            background: "none",
            border: "1px solid rgba(248,113,113,0.3)",
            borderRadius: "8px",
            padding: "6px 16px",
            cursor: "pointer",
            fontSize: "14px",
            fontWeight: "600",
          }}
        >
          Déconnexion
        </button>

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
          background: "rgba(0,0,0,0.9)",
          padding: "16px 24px",
          borderBottom: "1px solid rgba(255,255,255,0.08)",
        }}>
          <button
            onClick={deconnecter}
            style={{
              color: "#f87171",
              background: "none",
              border: "none",
              fontSize: "15px",
              fontWeight: "600",
              cursor: "pointer",
              padding: "8px 0",
            }}
          >
            Déconnexion
          </button>
        </div>
      )}

      {/* ── Section principale ── */}
      <div className="content-padding" style={{ padding: "32px 28px", maxWidth: "1100px", margin: "0 auto" }}>

        {/* Titre du panneau d'administration. */}
        <h2
          className="page-title"
          style={{
            color: "white",
            fontSize: "1.6rem",
            fontWeight: "bold",
            marginBottom: "28px",
            textAlign: "center",
          }}
        >
          Panneau d'administration
        </h2>

        {/* Message de confirmation après une action. */}
        {message && (
          <div style={{
            background: "rgba(34,197,94,0.15)",
            border: "1px solid rgba(34,197,94,0.3)",
            color: "#86efac",
            padding: "12px 20px",
            borderRadius: "10px",
            textAlign: "center",
            marginBottom: "20px",
            fontSize: "14px",
          }}>
            {message}
          </div>
        )}

        {/* Onglets de navigation entre les sections. */}
        <div
          className="onglets-container"
          style={{
            display: "flex",
            gap: "10px",
            marginBottom: "28px",
            flexWrap: "wrap",
          }}
        >
          {onglets.map((tab) => (
            <button
              key={tab.id}
              className="onglet-btn"
              onClick={() => setOnglet(tab.id as any)}
              style={{
                padding: "10px 20px",
                borderRadius: "10px",
                border: "none",
                cursor: "pointer",
                fontWeight: "600",
                fontSize: "14px",
                background: onglet === tab.id
                  ? "rgba(59,130,246,0.5)"
                  : "rgba(255,255,255,0.08)",
                color: onglet === tab.id ? "white" : "rgba(255,255,255,0.65)",
                borderBottom: onglet === tab.id
                  ? "2px solid #3b82f6"
                  : "2px solid transparent",
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* ── Section Statistiques ── */}
        {onglet === "stats" && (
          <div
            className="stats-grid"
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))",
              gap: "16px",
              animation: "fadeInUp 0.4s ease forwards",
            }}
          >
            {[
              { label: "Utilisateurs", value: users.length, color: "#3b82f6" },
              { label: "Conducteurs", value: users.filter(u => u.role === "conducteur").length, color: "#22c55e" },
              { label: "Passagers", value: users.filter(u => u.role === "passager").length, color: "#a855f7" },
              { label: "Trajets publiés", value: trips.length, color: "#f59e0b" },
              { label: "Réservations", value: reservations.length, color: "#ef4444" },
              { label: "Confirmées", value: reservations.filter(r => r.statut === "confirmé").length, color: "#22c55e" },
            ].map((stat, i) => (
              <div
                key={i}
                className="stat-card"
                style={{
                  background: "rgba(255,255,255,0.05)",
                  border: `1px solid ${stat.color}33`,
                  borderRadius: "14px",
                  padding: "20px",
                  textAlign: "center",
                  animation: `fadeInUp ${0.3 + i * 0.05}s ease forwards`,
                }}
              >
                <p
                  className="stat-number"
                  style={{ color: stat.color, fontSize: "2.5rem", fontWeight: "bold", margin: "0 0 6px 0" }}
                >
                  {stat.value}
                </p>
                <p style={{ color: "rgba(255,255,255,0.55)", fontSize: "13px", margin: 0 }}>
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        )}

        {/* ── Section Utilisateurs ── */}
        {onglet === "users" && (
          <div style={{ animation: "fadeInUp 0.4s ease forwards" }}>
            {users.map((u) => (
              <div
                key={u.id}
                className="data-row"
                style={{
                  background: "rgba(255,255,255,0.04)",
                  borderRadius: "12px",
                  padding: "16px 20px",
                  marginBottom: "8px",
                  border: "1px solid rgba(255,255,255,0.08)",
                }}
              >
                <div
                  className="row-content"
                  style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}
                >
                  <div>
                    {/* Nom et rôle de l'utilisateur. */}
                    <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "4px" }}>
                      <p style={{ color: "white", fontWeight: "600", margin: 0, fontSize: "15px" }}>
                        {u.nom}
                      </p>
                      <span style={{
                        background: `${couleurRole(u.role)}22`,
                        color: couleurRole(u.role),
                        fontSize: "11px",
                        fontWeight: "700",
                        padding: "2px 8px",
                        borderRadius: "20px",
                        textTransform: "uppercase",
                        letterSpacing: "0.5px",
                      }}>
                        {u.role}
                      </span>
                    </div>
                    {/* Email de l'utilisateur. */}
                    <p style={{ color: "rgba(255,255,255,0.45)", margin: 0, fontSize: "13px" }}>
                      {u.email}
                    </p>
                  </div>

                  {/* Boutons de suppression et activation/désactivation. */}
                  {u.role !== "administrateur" && (
                    <div style={{ display: "flex", gap: "8px" }}>

                      {/* Ce bouton active ou désactive l'utilisateur selon son statut actuel. */}
                      <button
                        onClick={() => toggleActif(u.id, u.actif)}
                        style={{
                          backgroundColor: u.actif ? "#d97706" : "#16a34a",
                          color: "white",
                          padding: "8px 16px",
                          borderRadius: "8px",
                          border: "none",
                          cursor: "pointer",
                          fontWeight: "600",
                          fontSize: "13px",
                        }}
                      >
                        {u.actif ? "Désactiver" : "Activer"}
                      </button>

                      {/* Ce bouton supprime définitivement l'utilisateur de la plateforme. */}
                      <button
                        className="btn-delete"
                        onClick={() => supprimerUser(u.id)}
                        style={{
                          backgroundColor: "#dc2626",
                          color: "white",
                          padding: "8px 16px",
                          borderRadius: "8px",
                          border: "none",
                          cursor: "pointer",
                          fontWeight: "600",
                          fontSize: "13px",
                        }}
                      >
                        Supprimer
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ── Section Trajets ── */}
        {onglet === "trips" && (
          <div style={{ animation: "fadeInUp 0.4s ease forwards" }}>
            {trips.map((t) => (
              <div
                key={t.id}
                className="data-row"
                style={{
                  background: "rgba(255,255,255,0.04)",
                  borderRadius: "12px",
                  padding: "16px 20px",
                  marginBottom: "8px",
                  border: "1px solid rgba(255,255,255,0.08)",
                }}
              >
                <div
                  className="row-content"
                  style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}
                >
                  <div>
                    {/* Trajet et conducteur. */}
                    <p style={{ color: "white", fontWeight: "600", margin: "0 0 4px 0", fontSize: "15px" }}>
                      {t.lieu_depart} — {t.destination}
                    </p>
                    <p style={{ color: "rgba(255,255,255,0.45)", margin: 0, fontSize: "13px" }}>
                      {t.conducteur} · {new Date(t.date_depart).toLocaleDateString("fr-CA")} · {t.places_disponibles} places
                    </p>
                  </div>

                  {/* Bouton de suppression du trajet. */}
                  <button
                    className="btn-delete"
                    onClick={() => supprimerTrip(t.id)}
                    style={{
                      backgroundColor: "#dc2626",
                      color: "white",
                      padding: "8px 16px",
                      borderRadius: "8px",
                      border: "none",
                      cursor: "pointer",
                      fontWeight: "600",
                      fontSize: "13px",
                      flexShrink: 0,
                    }}
                  >
                    Supprimer
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ── Section Réservations ── */}
        {onglet === "reservations" && (
          <div style={{ animation: "fadeInUp 0.4s ease forwards" }}>
            {reservations.map((r) => (
              <div
                key={r.id}
                className="data-row"
                style={{
                  background: "rgba(255,255,255,0.04)",
                  borderRadius: "12px",
                  padding: "16px 20px",
                  marginBottom: "8px",
                  border: "1px solid rgba(255,255,255,0.08)",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <div>
                  {/* Passager et destination. */}
                  <p style={{ color: "white", fontWeight: "600", margin: "0 0 4px 0", fontSize: "15px" }}>
                    {r.passager} — {r.destination}
                  </p>
                  {/* Statut de la réservation. */}
                  <p style={{ color: "rgba(255,255,255,0.45)", margin: 0, fontSize: "13px" }}>
                    Statut :
                    <span style={{ color: couleurStatut(r.statut), fontWeight: "600", marginLeft: "6px" }}>
                      {r.statut}
                    </span>
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}