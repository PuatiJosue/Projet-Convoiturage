
"use client";

/**
 * Page Mes Réservations (Passager)
 * Cette page affiche toutes les réservations effectuées par le passager connecté.
 */

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

interface Reservation {
  id: number;
  passager: string;
  lieu_depart: string;
  destination: string;
  date_depart: string;
  statut: string;
  conducteur: string;
}

interface User {
  id: number;
  nom: string;
  role: string;
}

export default function MesReservations() {

  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [chargement, setChargement] = useState(true);
  const [message, setMessage] = useState("");

  const router = useRouter();

  useEffect(() => {

    const user: User = JSON.parse(localStorage.getItem("user") || "null");

    if (!user || user.role !== "passager") {
      router.push("/login");
      return;
    }

    chargerReservations(user.id);

  }, []);

  const chargerReservations = (passagerId: number) => {

    fetch(`http://localhost:4000/reservations/passager/${passagerId}`)
      .then((res) => res.json())
      .then((data) => {
        setReservations(data);
        setChargement(false);
      })
      .catch((err) => {
        console.error(err);
        setChargement(false);
      });

  };

  const contacterConducteur = (nomConducteur: string) => {
    router.push(`/chat?with=${nomConducteur}`);
  };

  const annuler = async (reservationId: number) => {

    try {

      const res = await fetch(
        `http://localhost:4000/reservations/${reservationId}`,
        { method: "DELETE" }
      );

      if (res.ok) {

        setMessage("Réservation annulée avec succès.");
        setTimeout(() => setMessage(""), 3000);

        const user: User = JSON.parse(localStorage.getItem("user") || "null");
        chargerReservations(user.id);

      }

    } catch (err) {

      console.error(err);

    }

  };

  const couleurStatut = (statut: string) => {

    if (statut === "confirmé") return "#22c55e";
    if (statut === "refusé") return "#ef4444";
    return "#facc15";

  };

  const deconnecter = () => {

    localStorage.removeItem("user");
    router.push("/login");

  };

  return (

    <div
      style={{
        minHeight: "100vh",
        background:
          "linear-gradient(-45deg,#0f0c29,#302b63,#24243e,#1a1a2e)",
        backgroundSize: "400% 400%",
        animation: "gradientBG 12s ease infinite",
        fontFamily: "Arial",
      }}
    >

<style>{`

@keyframes gradientBG {
0% {background-position:0% 50%;}
50% {background-position:100% 50%;}
100% {background-position:0% 50%;}
}

@keyframes fadeInUp {
from {opacity:0; transform:translateY(30px);}
to {opacity:1; transform:translateY(0);}
}

.card{
animation:fadeInUp .5s ease forwards;
}

.btn-contacter:hover{
background:#6d28d9 !important;
transform:scale(1.02);
transition:.2s;
}

.btn-annuler:hover{
background:#b91c1c !important;
transform:scale(1.02);
transition:.2s;
}

/* Responsive */

@media(max-width:768px){

nav{
padding:12px 16px !important;
}

nav div{
gap:12px !important;
flex-wrap:wrap;
}

nav a{
font-size:13px !important;
}

nav button{
font-size:13px !important;
}

.main-container{
padding:20px !important;
}

.reservation-card{
padding:18px !important;
}

}

`}</style>

      <nav
        style={{
          background: "rgba(255,255,255,0.05)",
          backdropFilter: "blur(10px)",
          padding: "16px 32px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderBottom: "1px solid rgba(255,255,255,0.1)",
        }}
      >
        <h1 style={{ color: "white", fontSize: "1.5rem", fontWeight: "bold" }}>
          Move Together
        </h1>

        <div style={{ display: "flex", gap: "24px", alignItems: "center" }}>

          <a
            href="/dashboard-passenger"
            style={{ color: "rgba(255,255,255,0.8)", textDecoration: "none" }}
          >
            Dashboard
          </a>

          <a
            href="/mes-reservations"
            style={{ color: "white", textDecoration: "none", fontWeight: "bold" }}
          >
            Mes réservations
          </a>

          <a
            href="/chat"
            style={{ color: "rgba(255,255,255,0.8)", textDecoration: "none" }}
          >
            Chat
          </a>

          <button
            onClick={deconnecter}
            style={{
              color: "#ff6b6b",
              background: "none",
              border: "1px solid rgba(255,100,100,0.4)",
              borderRadius: "8px",
              padding: "6px 14px",
              cursor: "pointer",
              fontSize: "14px",
              fontWeight: "bold",
            }}
          >
            Déconnexion
          </button>

        </div>
      </nav>

      <div
        className="main-container"
        style={{
          padding: "40px",
          maxWidth: "700px",
          margin: "0 auto",
        }}
      >

        <h2
          style={{
            color: "white",
            fontSize: "2rem",
            fontWeight: "bold",
            marginBottom: "32px",
            textAlign: "center",
          }}
        >
          Mes réservations
        </h2>

        {message && (

          <div
            style={{
              background: "rgba(34,197,94,0.2)",
              border: "1px solid #22c55e",
              color: "white",
              padding: "12px 24px",
              borderRadius: "10px",
              textAlign: "center",
              marginBottom: "24px",
            }}
          >
            {message}
          </div>

        )}

        {chargement ? (

          <p style={{ color: "rgba(255,255,255,0.6)", textAlign: "center" }}>
            Chargement des réservations...
          </p>

        ) : reservations.length === 0 ? (

          <p style={{ color: "rgba(255,255,255,0.6)", textAlign: "center" }}>
            Aucune réservation trouvée.
          </p>

        ) : (

          reservations.map((r) => (

            <div
              key={r.id}
              className="card reservation-card"
              style={{
                background: "rgba(255,255,255,0.08)",
                backdropFilter: "blur(15px)",
                borderRadius: "16px",
                padding: "24px",
                marginBottom: "16px",
                border: "1px solid rgba(255,255,255,0.15)",
                boxShadow: "0 8px 32px rgba(0,0,0,0.3)",
              }}
            >

              <p style={{ color: "white", fontWeight: "bold" }}>
                {r.lieu_depart} → {r.destination}
              </p>

              <p style={{ color: "rgba(255,255,255,0.7)" }}>
                Conducteur : {r.conducteur}
              </p>

              <p style={{ color: "rgba(255,255,255,0.7)" }}>
                Date : {r.date_depart
                  ? new Date(r.date_depart).toLocaleDateString("fr-CA")
                  : "Non disponible"}
              </p>

              <p style={{ color: "rgba(255,255,255,0.7)", marginBottom: "16px" }}>
                Statut :
                <span
                  style={{
                    color: couleurStatut(r.statut),
                    fontWeight: "bold",
                    marginLeft: "6px",
                  }}
                >
                  {r.statut}
                </span>
              </p>

              <button
                className="btn-contacter"
                onClick={() => contacterConducteur(r.conducteur)}
                style={{
                  background: "#7c3aed",
                  color: "white",
                  padding: "10px 20px",
                  borderRadius: "8px",
                  border: "none",
                  cursor: "pointer",
                  fontWeight: "bold",
                  width: "100%",
                  marginBottom: "10px",
                }}
              >
                Contacter le conducteur
              </button>

              <button
                className="btn-annuler"
                onClick={() => annuler(r.id)}
                style={{
                  background: "#dc2626",
                  color: "white",
                  padding: "10px 20px",
                  borderRadius: "8px",
                  border: "none",
                  cursor: "pointer",
                  fontWeight: "bold",
                  width: "100%",
                }}
              >
                Annuler la réservation
              </button>

            </div>

          ))

        )}

      </div>

    </div>
  );
}

