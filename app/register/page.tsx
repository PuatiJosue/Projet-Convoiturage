"use client";

import { useState } from "react";

export default function Register() {

  const [nom, setNom] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [telephone, setTelephone] = useState("");
  const [role, setRole] = useState("passager");

  const register = async () => {
    try {
      const res = await fetch("http://localhost:4000/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          nom: nom,
          email: email,
          mot_de_passe: password,
          telephone: telephone,
          role: role
        })
      });

      const data = await res.json();
      console.log(data);

      if (!res.ok) {
        alert("Erreur : " + data.message);
        return;
      }

      // Connexion automatique après inscription
      const resLogin = await fetch("http://localhost:4000/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email,
          mot_de_passe: password
        })
      });

      const user = await resLogin.json();
      localStorage.setItem("user", JSON.stringify(user));

      // Redirection selon le rôle
      if (user.role === "conducteur") {
        window.location.href = "/dashboard-driver";
      }
      if (user.role === "passager") {
        window.location.href = "/dashboard-passenger";
      }

    } catch (error) {
      console.error(error);
      alert("Erreur serveur");
    }
  };

  return (
    <div style={styles.background}>

      <style>{`
        @keyframes gradient {
          0% {background-position:0% 50%;}
          50% {background-position:100% 50%;}
          100% {background-position:0% 50%;}
        }
        @media(max-width:768px){
          .register-card{
            width:90% !important;
            padding:25px !important;
          }
        }
      `}</style>

      <div className="register-card" style={styles.card}>

        <h1 style={styles.title}>Créer un compte</h1>

        <input
          style={styles.input}
          placeholder="Nom"
          onChange={(e) => setNom(e.target.value)}
        />

        <input
          style={styles.input}
          placeholder="Email"
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          style={styles.input}
          type="password"
          placeholder="Mot de passe"
          onChange={(e) => setPassword(e.target.value)}
        />

        <input
          style={styles.input}
          placeholder="Téléphone"
          onChange={(e) => setTelephone(e.target.value)}
        />

        <select
          style={styles.input}
          onChange={(e) => setRole(e.target.value)}
        >
          <option value="passager">Passager</option>
          <option value="conducteur">Conducteur</option>
        </select>

        <button style={styles.button} onClick={register}>
          S'inscrire
        </button>

        <p style={{ color: "rgba(255,255,255,0.7)", marginTop: "16px", fontSize: "14px" }}>
          Déjà un compte ?{" "}
          <a href="/login" style={{ color: "white", fontWeight: "bold" }}>
            Se connecter
          </a>
        </p>

      </div>
    </div>
  );
}

const styles = {
  background: {
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    background: "linear-gradient(-45deg,#1e3c72,#2a5298,#4facfe,#00f2fe)",
    backgroundSize: "400% 400%",
    animation: "gradient 15s ease infinite",
    fontFamily: "Arial"
  },
  card: {
    background: "rgba(255,255,255,0.15)",
    backdropFilter: "blur(15px)",
    padding: "40px",
    borderRadius: "15px",
    width: "350px",
    boxShadow: "0 15px 40px rgba(0,0,0,0.3)",
    textAlign: "center" as const,
    color: "white"
  },
  title: {
    marginBottom: "20px"
  },
  input: {
    width: "100%",
    padding: "12px",
    marginBottom: "15px",
    borderRadius: "8px",
    border: "none",
    outline: "none"
  },
  button: {
    width: "100%",
    padding: "12px",
    borderRadius: "8px",
    border: "none",
    background: "#ffffff",
    color: "#1e3c72",
    fontWeight: "bold",
    cursor: "pointer"
  }
};