"use client";

/**
 * @page Profil utilisateur
 * @description Cette page permet à l'utilisateur de consulter et modifier
 * ses informations personnelles comme son nom, son email et son téléphone.
 * Elle est accessible pour les conducteurs et les passagers.
 */

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

// ============================================================
// TYPES
// ============================================================

/**
 * Ce type représente la structure de l'utilisateur connecté,
 * récupéré depuis le localStorage au chargement de la page.
 */
interface User {
  id: number;
  nom: string;
  email: string;
  telephone: string;
  role: string;
}

// ============================================================
// COMPOSANT PRINCIPAL
// ============================================================

export default function Profil() {

  // Ces variables d'état contiennent les informations du profil de l'utilisateur.
  const [nom, setNom] = useState("");
  const [email, setEmail] = useState("");
  const [telephone, setTelephone] = useState("");
  const [role, setRole] = useState("");

  // Cette variable d'état contient le message de confirmation ou d'erreur.
  const [message, setMessage] = useState("");

  // Cette variable d'état indique si la mise à jour est en cours de traitement.
  const [chargement, setChargement] = useState(false);

  // Cette variable d'état contient l'identifiant de l'utilisateur connecté.
  const [userId, setUserId] = useState<number | null>(null);

  // Ce hook permet de rediriger l'utilisateur vers une autre page si nécessaire.
  const router = useRouter();

  // ============================================================
  // CHARGEMENT DES DONNÉES AU MONTAGE DU COMPOSANT
  // ============================================================

  useEffect(() => {
    /**
     * Cette fonction récupère les informations de l'utilisateur connecté
     * depuis le localStorage et pré-remplit les champs du formulaire.
     */
    const user: User = JSON.parse(localStorage.getItem("user") || "null");

    if (!user) {
      router.push("/login");
      return;
    }

    // On pré-remplit les champs avec les informations actuelles de l'utilisateur.
    setUserId(user.id);
    setNom(user.nom || "");
    setEmail(user.email || "");
    setTelephone(user.telephone || "");
    setRole(user.role || "");

  }, []);

  // ============================================================
  // FONCTION DE MISE À JOUR DU PROFIL
  // ============================================================

  /**
   * Cette fonction envoie les nouvelles informations du profil au serveur
   * et met à jour les données de l'utilisateur dans le localStorage.
   */
  const mettreAJour = async () => {

    // On vérifie que les champs obligatoires sont remplis avant d'envoyer la requête.
    if (!nom || !email) {
      setMessage("Veuillez remplir les champs nom et email.");
      return;
    }

    setChargement(true);

    try {
      // On envoie les nouvelles informations au serveur pour mise à jour.
      const res = await fetch(`http://localhost:4000/users/${userId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nom, email, telephone }),
      });

      const data = await res.json();

      if (res.ok) {
        // La mise à jour a réussi, on met à jour le localStorage avec les nouvelles informations.
        const userActuel: User = JSON.parse(localStorage.getItem("user") || "null");
        const userMisAJour = { ...userActuel, nom, email, telephone };
        localStorage.setItem("user", JSON.stringify(userMisAJour));

        setMessage("Profil mis à jour avec succès !");
        setTimeout(() => setMessage(""), 3000);
      } else {
        setMessage("Erreur : " + data.message);
        setTimeout(() => setMessage(""), 3000);
      }

    } catch (err) {
      console.error("Erreur mise à jour profil :", err);
      setMessage("Erreur de connexion au serveur.");
      setTimeout(() => setMessage(""), 3000);
    }

    setChargement(false);
  };

  // ============================================================
  // FONCTION DE CHANGEMENT DE RÔLE
  // ============================================================

  /**
   * Cette fonction permet à l'utilisateur de basculer entre le rôle
   * de passager et de conducteur selon son choix.
   */
  const changerRole = async () => {
    const nouveauRole = role === "conducteur" ? "passager" : "conducteur";

    try {
      const res = await fetch(`http://localhost:4000/users/${userId}/role`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: nouveauRole }),
      });

      if (res.ok) {
        // On met à jour le rôle dans le localStorage et dans l'état.
        setRole(nouveauRole);
        const userActuel: User = JSON.parse(localStorage.getItem("user") || "null");
        const userMisAJour = { ...userActuel, role: nouveauRole };
        localStorage.setItem("user", JSON.stringify(userMisAJour));
        setMessage(`Mode ${nouveauRole} activé avec succès !`);
        setTimeout(() => setMessage(""), 3000);
      }
    } catch (err) {
      console.error("Erreur changement rôle :", err);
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
      background: "linear-gradient(135deg, #1e3a5f 0%, #0f2027 100%)",
      fontFamily: "'Arial', sans-serif",
    }}>

      <style>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(16px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .profil-card {
          animation: fadeInUp 0.4s ease forwards;
        }
        .profil-input:focus {
          border-color: #3b82f6 !important;
          box-shadow: 0 0 0 3px rgba(59,130,246,0.2);
          outline: none;
        }
        .btn-update:hover {
          background-color: #1d4ed8 !important;
          transition: background-color 0.2s ease;
        }
        @media (max-width: 768px) {
          .nav-links {
            display: none !important;
          }
          .content-padding {
            padding: 20px 16px !important;
          }
          .profil-card {
            padding: 24px 20px !important;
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
          <a
            href={role === "conducteur" ? "/dashboard-driver" : "/dashboard-passenger"}
            style={{ color: "rgba(255,255,255,0.7)", textDecoration: "none", padding: "6px 12px", borderRadius: "8px", fontSize: "14px" }}
          >
            Tableau de bord
          </a>
          <a
            href="/profil"
            style={{ color: "white", textDecoration: "none", padding: "6px 12px", borderRadius: "8px", fontSize: "14px", fontWeight: "600", background: "rgba(255,255,255,0.1)" }}
          >
            Mon profil
          </a>
          {/* Ce bouton déconnecte l'utilisateur et le redirige vers la page de connexion. */}
          <button
            onClick={deconnecter}
            style={{
              color: "#f87171",
              background: "none",
              border: "1px solid rgba(248,113,113,0.3)",
              borderRadius: "8px",
              padding: "6px 14px",
              cursor: "pointer",
              fontSize: "13px",
              fontWeight: "600",
            }}
          >
            Déconnexion
          </button>
        </div>
      </nav>

      {/* ── Section principale ── */}
      <div className="content-padding" style={{ padding: "40px 24px", display: "flex", justifyContent: "center" }}>

        <div
          className="profil-card"
          style={{
            background: "rgba(255,255,255,0.05)",
            backdropFilter: "blur(16px)",
            borderRadius: "20px",
            padding: "40px 36px",
            width: "100%",
            maxWidth: "520px",
            border: "1px solid rgba(255,255,255,0.1)",
            boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
          }}
        >

          {/* Avatar avec initiale et informations de l'utilisateur. */}
          <div style={{ textAlign: "center", marginBottom: "32px" }}>
            <div style={{
              width: "72px",
              height: "72px",
              borderRadius: "50%",
              background: "linear-gradient(135deg, #3b82f6, #7c3aed)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 16px auto",
              fontSize: "28px",
              fontWeight: "bold",
              color: "white",
            }}>
              {nom?.charAt(0).toUpperCase()}
            </div>
            <h2 style={{ color: "white", fontSize: "1.5rem", fontWeight: "bold", margin: "0 0 6px 0" }}>
              {nom}
            </h2>
            <span style={{
              background: role === "conducteur" ? "rgba(34,197,94,0.2)" : "rgba(168,85,247,0.2)",
              color: role === "conducteur" ? "#22c55e" : "#a855f7",
              fontSize: "12px",
              fontWeight: "700",
              padding: "3px 12px",
              borderRadius: "20px",
              textTransform: "uppercase" as const,
              letterSpacing: "1px",
            }}>
              {role}
            </span>
          </div>

          {/* Ce bloc affiche un message de confirmation ou d'erreur après la mise à jour. */}
          {message && (
            <div style={{
              background: message.includes("Erreur")
                ? "rgba(239,68,68,0.15)"
                : "rgba(34,197,94,0.15)",
              border: message.includes("Erreur")
                ? "1px solid rgba(239,68,68,0.3)"
                : "1px solid rgba(34,197,94,0.3)",
              color: message.includes("Erreur") ? "#fca5a5" : "#86efac",
              padding: "12px 16px",
              borderRadius: "10px",
              marginBottom: "20px",
              fontSize: "14px",
              textAlign: "center",
            }}>
              {message}
            </div>
          )}

          {/* Champ de modification du nom complet. */}
          <div style={{ marginBottom: "16px" }}>
            <label style={{
              color: "rgba(255,255,255,0.6)",
              fontSize: "12px",
              fontWeight: "700",
              textTransform: "uppercase" as const,
              letterSpacing: "1px",
              display: "block",
              marginBottom: "8px",
            }}>
              Nom complet
            </label>
            <input
              className="profil-input"
              type="text"
              value={nom}
              onChange={(e) => setNom(e.target.value)}
              style={{
                width: "100%",
                padding: "12px 16px",
                borderRadius: "10px",
                border: "1px solid rgba(255,255,255,0.15)",
                background: "rgba(255,255,255,0.08)",
                color: "white",
                fontSize: "15px",
                boxSizing: "border-box" as const,
                transition: "border-color 0.2s ease",
              }}
            />
          </div>

          {/* Champ de modification de l'adresse email. */}
          <div style={{ marginBottom: "16px" }}>
            <label style={{
              color: "rgba(255,255,255,0.6)",
              fontSize: "12px",
              fontWeight: "700",
              textTransform: "uppercase" as const,
              letterSpacing: "1px",
              display: "block",
              marginBottom: "8px",
            }}>
              Adresse email
            </label>
            <input
              className="profil-input"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={{
                width: "100%",
                padding: "12px 16px",
                borderRadius: "10px",
                border: "1px solid rgba(255,255,255,0.15)",
                background: "rgba(255,255,255,0.08)",
                color: "white",
                fontSize: "15px",
                boxSizing: "border-box" as const,
                transition: "border-color 0.2s ease",
              }}
            />
          </div>

          {/* Champ de modification du numéro de téléphone. */}
          <div style={{ marginBottom: "28px" }}>
            <label style={{
              color: "rgba(255,255,255,0.6)",
              fontSize: "12px",
              fontWeight: "700",
              textTransform: "uppercase" as const,
              letterSpacing: "1px",
              display: "block",
              marginBottom: "8px",
            }}>
              Numéro de téléphone
            </label>
            <input
              className="profil-input"
              type="tel"
              value={telephone}
              onChange={(e) => setTelephone(e.target.value)}
              placeholder="Ex : 613-555-0123"
              style={{
                width: "100%",
                padding: "12px 16px",
                borderRadius: "10px",
                border: "1px solid rgba(255,255,255,0.15)",
                background: "rgba(255,255,255,0.08)",
                color: "white",
                fontSize: "15px",
                boxSizing: "border-box" as const,
                transition: "border-color 0.2s ease",
              }}
            />
          </div>

          {/* Ce bouton envoie les modifications du profil au serveur. */}
          <button
            className="btn-update"
            onClick={mettreAJour}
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
              boxShadow: "0 4px 15px rgba(59,130,246,0.3)",
            }}
          >
            {chargement ? "Mise à jour en cours..." : "Enregistrer les modifications"}
          </button>

          {/* Ce bouton permet à l'utilisateur d'activer ou désactiver le mode conducteur. */}
          <button
            onClick={changerRole}
            style={{
              width: "100%",
              padding: "14px",
              borderRadius: "10px",
              background: role === "conducteur"
                ? "rgba(239,68,68,0.2)"
                : "rgba(34,197,94,0.2)",
              color: role === "conducteur" ? "#f87171" : "#22c55e",
              fontSize: "15px",
              fontWeight: "600",
              cursor: "pointer",
              marginTop: "12px",
              border: role === "conducteur"
                ? "1px solid rgba(239,68,68,0.3)"
                : "1px solid rgba(34,197,94,0.3)",
            }}
          >
            {role === "conducteur"
              ? "Désactiver le mode conducteur"
              : "Activer le mode conducteur"}
          </button>

          {/* Ce lien redirige l'utilisateur vers son tableau de bord. */}
          <p style={{ textAlign: "center", marginTop: "20px" }}>
            <a
              href={role === "conducteur" ? "/dashboard-driver" : "/dashboard-passenger"}
              style={{ color: "rgba(255,255,255,0.45)", fontSize: "14px", textDecoration: "none" }}
            >
              Retour au tableau de bord
            </a>
          </p>

        </div>
      </div>
    </div>
  );
}