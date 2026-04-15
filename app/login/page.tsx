"use client";

/**
 * @page Connexion
 * @description Cette page permet aux utilisateurs de se connecter à l'application
 * Move Together avec leur email et mot de passe. Elle redirige automatiquement
 * vers le bon tableau de bord selon le rôle de l'utilisateur connecté.
 */

import { useState } from "react";

export default function Login() {

  // Cette variable d'état contient l'email saisi par l'utilisateur.
  const [email, setEmail] = useState("");

  // Cette variable d'état contient le mot de passe saisi par l'utilisateur.
  const [password, setPassword] = useState("");

  // Cette variable d'état indique si la connexion est en cours de traitement.
  const [chargement, setChargement] = useState(false);

  // Cette variable d'état contient le message d'erreur affiché si la connexion échoue.
  const [erreur, setErreur] = useState("");

  // ============================================================
  // FONCTION DE CONNEXION
  // ============================================================

  /**
   * Cette fonction envoie les identifiants de l'utilisateur au serveur pour vérification.
   * Si la connexion réussit, elle redirige vers le bon tableau de bord selon le rôle.
   * Si elle échoue, elle affiche un message d'erreur à l'utilisateur.
   */
  const login = async () => {

    // On vérifie que les champs ne sont pas vides avant d'envoyer la requête.
    if (!email || !password) {
      setErreur("Veuillez remplir tous les champs.");
      return;
    }

    setChargement(true);
    setErreur("");

    try {
      // On envoie les identifiants au serveur pour vérification.
      const res = await fetch("http://localhost:4000/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email,
          mot_de_passe: password,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        // Le serveur a retourné une erreur, on affiche le message correspondant.
        setErreur(data.message || "Email ou mot de passe incorrect.");
        setChargement(false);
        return;
      }

      // On sauvegarde les informations de l'utilisateur dans le localStorage.
      localStorage.setItem("user", JSON.stringify(data));

      // On redirige l'utilisateur vers le bon tableau de bord selon son rôle.
      if (data.role === "conducteur") {
        window.location.href = "/dashboard-driver";
      }
      if (data.role === "passager") {
        window.location.href = "/dashboard-passenger";
      }
      if (data.role === "administrateur") {
        window.location.href = "/dashboard-admin";
      }

    } catch (err) {
      // Une erreur de connexion au serveur est survenue.
      setErreur("Erreur de connexion au serveur.");
      setChargement(false);
    }
  };

  /**
   * Cette fonction permet à l'utilisateur de soumettre le formulaire
   * en appuyant sur la touche Entrée au lieu de cliquer sur le bouton.
   */
  const gererTouche = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") login();
  };

  // ============================================================
  // RENDU DE LA PAGE
  // ============================================================

  return (
    <div style={{
      minHeight: "100vh",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      background: "linear-gradient(135deg, #1e3a5f, #0f2027)",
      fontFamily: "'Arial', sans-serif",
      padding: "20px",
    }}>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .login-card {
          animation: fadeIn 0.5s ease forwards;
        }
        .login-input:focus {
          border-color: #3b82f6 !important;
          box-shadow: 0 0 0 3px rgba(59,130,246,0.2);
          outline: none;
        }
        .login-btn:hover {
          background-color: #1d4ed8 !important;
          transform: translateY(-1px);
          transition: all 0.2s ease;
        }
        .login-btn:active {
          transform: translateY(0);
        }
        @media (max-width: 480px) {
          .login-card {
            padding: 30px 20px !important;
            width: 100% !important;
            border-radius: 12px !important;
          }
        }
      `}</style>

      <div
        className="login-card"
        style={{
          background: "rgba(255,255,255,0.05)",
          backdropFilter: "blur(20px)",
          border: "1px solid rgba(255,255,255,0.1)",
          borderRadius: "20px",
          padding: "48px 40px",
          width: "100%",
          maxWidth: "420px",
          boxShadow: "0 25px 60px rgba(0,0,0,0.4)",
        }}
      >

        {/* Logo et titre de l'application. */}
        <div style={{ textAlign: "center", marginBottom: "36px" }}>
          <div style={{
            width: "60px",
            height: "60px",
            background: "linear-gradient(135deg, #3b82f6, #1d4ed8)",
            borderRadius: "16px",
            margin: "0 auto 16px auto",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "28px",
          }}>
            
          </div>
          <h1 style={{
            color: "white",
            fontSize: "1.8rem",
            fontWeight: "bold",
            margin: "0 0 8px 0",
          }}>
            Move Together
          </h1>
          <p style={{
            color: "rgba(255,255,255,0.5)",
            fontSize: "0.9rem",
            margin: 0,
          }}>
            Connectez-vous à votre compte
          </p>
        </div>

        {/* Ce bloc affiche le message d'erreur si la connexion échoue. */}
        {erreur && (
          <div style={{
            background: "rgba(239,68,68,0.15)",
            border: "1px solid rgba(239,68,68,0.4)",
            borderRadius: "10px",
            padding: "12px 16px",
            marginBottom: "20px",
            color: "#fca5a5",
            fontSize: "14px",
            textAlign: "center",
          }}>
            {erreur}
          </div>
        )}

        {/* Champ de saisie de l'adresse email. */}
        <div style={{ marginBottom: "16px" }}>
          <label style={{
            color: "rgba(255,255,255,0.7)",
            fontSize: "14px",
            fontWeight: "600",
            display: "block",
            marginBottom: "8px",
          }}>
            Adresse email
          </label> 
          <input
            className="login-input"
            type="email"
            placeholder="exemple@email.com"
            onChange={(e) => setEmail(e.target.value)}
            onKeyDown={gererTouche}
            style={{
              width: "100%",
              padding: "14px 16px",
              borderRadius: "10px",
              border: "1px solid rgba(255,255,255,0.15)",
              background: "rgba(255,255,255,0.08)",
              color: "white",
              fontSize: "15px",
              boxSizing: "border-box",
              transition: "border-color 0.2s ease",
            }}
          />
        </div>

        {/* Champ de saisie du mot de passe. */}
        <div style={{ marginBottom: "24px" }}>
          <label style={{
            color: "rgba(255,255,255,0.7)",
            fontSize: "14px",
            fontWeight: "600",
            display: "block",
            marginBottom: "8px",
          }}>
            Mot de passe
          </label>
          <input
            className="login-input"
            type="password"
            placeholder="Votre mot de passe"
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={gererTouche}
            style={{
              width: "100%",
              padding: "14px 16px",
              borderRadius: "10px",
              border: "1px solid rgba(255,255,255,0.15)",
              background: "rgba(255,255,255,0.08)",
              color: "white",
              fontSize: "15px",
              boxSizing: "border-box",
              transition: "border-color 0.2s ease",
            }}
          />
        </div>

        {/* Ce bouton soumet le formulaire de connexion. */}
        <button
          className="login-btn"
          onClick={login}
          disabled={chargement}
          style={{
            width: "100%",
            padding: "14px",
            borderRadius: "10px",
            border: "none",
            background: chargement
              ? "rgba(59,130,246,0.5)"
              : "linear-gradient(135deg, #3b82f6, #1d4ed8)",
            color: "white",
            fontSize: "16px",
            fontWeight: "bold",
            cursor: chargement ? "not-allowed" : "pointer",
            boxShadow: "0 4px 15px rgba(59,130,246,0.3)",
          }}
        >
          {chargement ? "Connexion en cours..." : "Se connecter"}
        </button>

        {/* Lien vers la page d'inscription. */}
        <p style={{
          color: "rgba(255,255,255,0.4)",
          textAlign: "center",
          marginTop: "24px",
          fontSize: "14px",
        }}>
          Pas encore de compte ?{" "}
          <a href="/register" style={{ color: "#3b82f6", textDecoration: "none", fontWeight: "bold" }}>
            S'inscrire
          </a>
        </p>

      </div>
    </div>
  );
}