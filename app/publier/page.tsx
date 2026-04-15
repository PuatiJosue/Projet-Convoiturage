"use client";

/**
 * @page Publier un trajet
 * @description Cette page permet au conducteur de publier un nouveau trajet.
 * Le trajet est envoyé directement à l'API et sauvegardé dans la base de données MySQL
 * pour que les passagers puissent le voir immédiatement.
 */

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function Publier() {
  const router = useRouter();
  const [depart, setDepart] = useState("");
  const [arrivee, setArrivee] = useState("");
  const [date, setDate] = useState("");
  const [places, setPlaces] = useState("");
  const [prix, setPrix] = useState("");
  const [chargement, setChargement] = useState(false);

  // ============================================================
  // FONCTION DE PUBLICATION
  // ============================================================

  /**
   * Cette fonction envoie le trajet à l'API backend pour le sauvegarder dans MySQL.
   * Une fois publié, le conducteur est redirigé vers la page de ses trajets.
   */
  const publier = async () => {

    // On récupère les informations du conducteur connecté depuis le localStorage.
    const user = JSON.parse(localStorage.getItem("user") || "null");

    if (!user) {
      alert("Connecte-toi !");
      router.push("/login");
      return;
    }

    // On vérifie que tous les champs sont remplis avant d'envoyer le trajet.
    if (!depart || !arrivee || !date || !places) {
      alert("Veuillez remplir tous les champs !");
      return;
    }

    setChargement(true);

    try {
      // On envoie le trajet à l'API backend pour le sauvegarder dans la base de données.
      const res = await fetch("http://localhost:4000/trips", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          conducteur_id: user.id,
          lieu_depart: depart,
          destination: arrivee,
          date_depart: date,
          places_disponibles: parseInt(places),
          prix: parseFloat(prix),
        }),
      });

      const data = await res.json();

      if (res.ok) {
        // Le trajet a été publié avec succès, on redirige vers la page des trajets.
        alert("Trajet publié avec succès !");
        router.push("/mes-trajets");
      } else {
        // Une erreur est retournée par le serveur lors de la publication.
        alert(" Erreur : " + data.message);
      }

    } catch (err) {
      console.error("Erreur lors de la publication du trajet :", err);
      alert(" Erreur de connexion au serveur.");
    }

    setChargement(false);
  };

  const inputStyle = {
    width: "100%",
    marginBottom: "16px",
    padding: "12px",
    border: "2px solid #d1d5db",
    borderRadius: "8px",
    color: "#1a1a1a",
    fontSize: "16px",
    backgroundColor: "white",
    outline: "none",
    boxSizing: "border-box" as const,
  };

  return (
    <main
      style={{
        minHeight: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        backgroundImage: "url('/viewwow.jpg')",
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      <div
        style={{
          backgroundColor: "white",
          padding: "40px",
          width: "500px",
          borderRadius: "16px",
          boxShadow: "0 25px 50px rgba(0,0,0,0.4)",
          border: "1px solid #e5e7eb",
        }}
      >
        <h1
          style={{
            color: "#1a1a1a",
            fontSize: "1.8rem",
            fontWeight: "bold",
            marginBottom: "24px",
            textAlign: "center",
          }}
        >
           Publier un trajet
        </h1>

        <input
          placeholder=" Départ"
          onChange={(e) => setDepart(e.target.value)}
          style={inputStyle}
        />

        <input
          placeholder=" Arrivée"
          onChange={(e) => setArrivee(e.target.value)}
          style={inputStyle}
        />

        <input
          type="date"
          onChange={(e) => setDate(e.target.value)}
          style={inputStyle}
        />

        <input
          placeholder=" Nombre de places"
          type="number"
          onChange={(e) => setPlaces(e.target.value)}
          style={inputStyle}
        />

        <input
          placeholder="Prix $"
          type="number"
          onChange={(e) => setPrix(e.target.value)}
          style={{ ...inputStyle, marginBottom: "24px" }}
        />

        <button
          onClick={publier}
          disabled={chargement}
          style={{
            backgroundColor: chargement ? "#86efac" : "#16a34a",
            color: "white",
            width: "100%",
            padding: "14px",
            borderRadius: "8px",
            fontSize: "18px",
            fontWeight: "600",
            border: "none",
            cursor: chargement ? "not-allowed" : "pointer",
          }}
          onMouseOver={(e) => !chargement && (e.currentTarget.style.backgroundColor = "#15803d")}
          onMouseOut={(e) => !chargement && (e.currentTarget.style.backgroundColor = "#16a34a")}
        >
          {chargement ? "Publication en cours..." : " Publier"}
        </button>
      </div>
    </main>
  );
}