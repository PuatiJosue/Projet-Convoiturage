"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

type Trajet = {
  id: number;
  lieu_depart: string;
  destination: string;
  date_depart: string;
  places_disponibles: number;
};

export default function MesTrajets() {
  const router = useRouter();
  const [trajets, setTrajets] = useState<Trajet[]>([]);

  // Cette variable d'état contient l'identifiant du trajet en cours de modification.
  const [modifierIdActif, setModifierIdActif] = useState<number | null>(null);

  // Ces variables d'état contiennent les nouvelles valeurs du trajet à modifier.
  const [nouveauDepart, setNouveauDepart] = useState("");
  const [nouvelleDestination, setNouvelleDestination] = useState("");
  const [nouvelleDate, setNouvelleDate] = useState("");
  const [nouvellePlaces, setNouvellePlaces] = useState("");

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user") || "null");

    if (!user) {
      router.push("/login");
      return;
    }

    // On récupère les trajets du conducteur depuis la base de données.
    fetch(`http://localhost:4000/trips/conducteur/${user.id}`)
      .then((res) => res.json())
      .then((data) => setTrajets(data))
      .catch((err) => console.error("Erreur chargement trajets :", err));
  }, []);

  // ============================================================
  // FONCTION DE SUPPRESSION
  // ============================================================

  /**
   * Cette fonction supprime un trajet depuis la base de données
   * et met à jour la liste affichée immédiatement.
   * @param id - L'identifiant unique du trajet à supprimer.
   */
  const supprimer = async (id: number) => {
    try {
      await fetch(`http://localhost:4000/trips/${id}`, {
        method: "DELETE",
      });
      setTrajets((prev) => prev.filter((t) => t.id !== id));
    } catch (error) {
      console.error("Erreur suppression :", error);
    }
  };

  // ============================================================
  // FONCTION D'OUVERTURE DU FORMULAIRE DE MODIFICATION
  // ============================================================

  /**
   * Cette fonction ouvre le formulaire de modification pour un trajet spécifique
   * et pré-remplit les champs avec les valeurs actuelles du trajet.
   * @param t - Le trajet à modifier.
   */
  const ouvrirModifier = (t: Trajet) => {
    setModifierIdActif(t.id);
    setNouveauDepart(t.lieu_depart);
    setNouvelleDestination(t.destination);
    setNouvelleDate(t.date_depart.slice(0, 10));
    setNouvellePlaces(String(t.places_disponibles));
  };

  // ============================================================
  // FONCTION DE MODIFICATION
  // ============================================================

  /**
   * Cette fonction envoie les nouvelles informations du trajet au serveur
   * et met à jour la liste affichée avec les nouvelles valeurs.
   * @param id - L'identifiant unique du trajet à modifier.
   */
  const modifier = async (id: number) => {
    try {
      const res = await fetch(`http://localhost:4000/trips/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lieu_depart: nouveauDepart,
          destination: nouvelleDestination,
          date_depart: nouvelleDate,
          places_disponibles: parseInt(nouvellePlaces),
        }),
      });

      if (res.ok) {
        // On met à jour la liste localement sans recharger la page.
        setTrajets((prev) =>
          prev.map((t) =>
            t.id === id
              ? {
                  ...t,
                  lieu_depart: nouveauDepart,
                  destination: nouvelleDestination,
                  date_depart: nouvelleDate,
                  places_disponibles: parseInt(nouvellePlaces),
                }
              : t
          )
        );
        setModifierIdActif(null);
      }
    } catch (error) {
      console.error("Erreur modification :", error);
    }
  };

  // ============================================================
  // RENDU DE LA PAGE
  // ============================================================

  return (
    <main
      style={{
        minHeight: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        background: "linear-gradient(135deg,#0f0c29,#302b63,#24243e)",
        padding: "20px",
      }}
    >
      <style>{`
        @media(max-width:768px){
          .trajets-card{
            width:100% !important;
            padding:25px !important;
          }
        }
        .modifier-input {
          width: 100%;
          padding: 8px 12px;
          borderRadius: 6px;
          border: 1px solid #d1d5db;
          marginBottom: 8px;
          fontSize: 14px;
          color: #1a1a1a;
          boxSizing: border-box;
        }
      `}</style>

      <div
        className="trajets-card"
        style={{
          backgroundColor: "white",
          padding: "40px",
          width: "500px",
          borderRadius: "16px",
          boxShadow: "0 25px 50px rgba(0,0,0,0.4)",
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
          Mes trajets
        </h1>

        {trajets.length === 0 ? (
          <p style={{ color: "#6b7280", textAlign: "center" }}>
            Aucun trajet publié pour l'instant.
          </p>
        ) : (
          trajets.map((t) => (
            <div
              key={t.id}
              style={{
                backgroundColor: "#f9fafb",
                border: "1px solid #e5e7eb",
                borderRadius: "10px",
                padding: "16px",
                marginBottom: "12px",
              }}
            >
              {/* Affichage normal du trajet. */}
              <p style={{ color: "#1a1a1a", fontWeight: "600", fontSize: "16px" }}>
                {t.lieu_depart} → {t.destination}
              </p>
              <p style={{ color: "#374151", marginTop: "4px" }}>
                Date : {new Date(t.date_depart).toLocaleDateString("fr-CA")}
              </p>
              <p style={{ color: "#374151" }}>
                Places : {t.places_disponibles}
              </p>

              {/* Formulaire de modification affiché uniquement pour le trajet sélectionné. */}
              {modifierIdActif === t.id && (
                <div style={{
                  marginTop: "12px",
                  padding: "12px",
                  background: "#f0f9ff",
                  borderRadius: "8px",
                  border: "1px solid #bae6fd",
                }}>
                  <p style={{ color: "#0369a1", fontWeight: "600", marginBottom: "10px", fontSize: "14px" }}>
                    Modifier le trajet
                  </p>

                  {/* Champ de modification du lieu de départ. */}
                  <input
                    value={nouveauDepart}
                    onChange={(e) => setNouveauDepart(e.target.value)}
                    placeholder="Lieu de départ"
                    style={{
                      width: "100%",
                      padding: "8px 12px",
                      borderRadius: "6px",
                      border: "1px solid #d1d5db",
                      marginBottom: "8px",
                      fontSize: "14px",
                      color: "#1a1a1a",
                      boxSizing: "border-box" as const,
                    }}
                  />

                  {/* Champ de modification de la destination. */}
                  <input
                    value={nouvelleDestination}
                    onChange={(e) => setNouvelleDestination(e.target.value)}
                    placeholder="Destination"
                    style={{
                      width: "100%",
                      padding: "8px 12px",
                      borderRadius: "6px",
                      border: "1px solid #d1d5db",
                      marginBottom: "8px",
                      fontSize: "14px",
                      color: "#1a1a1a",
                      boxSizing: "border-box" as const,
                    }}
                  />

                  {/* Champ de modification de la date de départ. */}
                  <input
                    type="date"
                    value={nouvelleDate}
                    onChange={(e) => setNouvelleDate(e.target.value)}
                    style={{
                      width: "100%",
                      padding: "8px 12px",
                      borderRadius: "6px",
                      border: "1px solid #d1d5db",
                      marginBottom: "8px",
                      fontSize: "14px",
                      color: "#1a1a1a",
                      boxSizing: "border-box" as const,
                    }}
                  />

                  {/* Champ de modification du nombre de places disponibles. */}
                  <input
                    type="number"
                    value={nouvellePlaces}
                    onChange={(e) => setNouvellePlaces(e.target.value)}
                    placeholder="Nombre de places"
                    style={{
                      width: "100%",
                      padding: "8px 12px",
                      borderRadius: "6px",
                      border: "1px solid #d1d5db",
                      marginBottom: "12px",
                      fontSize: "14px",
                      color: "#1a1a1a",
                      boxSizing: "border-box" as const,
                    }}
                  />

                  {/* Boutons de confirmation et d'annulation de la modification. */}
                  <div style={{ display: "flex", gap: "8px" }}>
                    <button
                      onClick={() => modifier(t.id)}
                      style={{
                        flex: 1,
                        backgroundColor: "#16a34a",
                        color: "white",
                        padding: "8px",
                        borderRadius: "6px",
                        border: "none",
                        cursor: "pointer",
                        fontWeight: "600",
                        fontSize: "14px",
                      }}
                    >
                      Confirmer
                    </button>
                    <button
                      onClick={() => setModifierIdActif(null)}
                      style={{
                        flex: 1,
                        backgroundColor: "#6b7280",
                        color: "white",
                        padding: "8px",
                        borderRadius: "6px",
                        border: "none",
                        cursor: "pointer",
                        fontWeight: "600",
                        fontSize: "14px",
                      }}
                    >
                      Annuler
                    </button>
                  </div>
                </div>
              )}

              {/* Boutons Modifier et Supprimer. */}
              <div style={{ display: "flex", gap: "8px", marginTop: "10px" }}>

                {/* Ce bouton ouvre le formulaire de modification pour ce trajet. */}
                <button
                  onClick={() => ouvrirModifier(t)}
                  style={{
                    flex: 1,
                    backgroundColor: "#3b82f6",
                    color: "white",
                    padding: "8px 16px",
                    borderRadius: "6px",
                    border: "none",
                    cursor: "pointer",
                    fontWeight: "600",
                  }}
                  onMouseOver={(e) => (e.currentTarget.style.backgroundColor = "#2563eb")}
                  onMouseOut={(e) => (e.currentTarget.style.backgroundColor = "#3b82f6")}
                >
                  Modifier
                </button>

                {/* Ce bouton supprime définitivement ce trajet de la base de données. */}
                <button
                  onClick={() => supprimer(t.id)}
                  style={{
                    flex: 1,
                    backgroundColor: "#dc2626",
                    color: "white",
                    padding: "8px 16px",
                    borderRadius: "6px",
                    border: "none",
                    cursor: "pointer",
                    fontWeight: "600",
                  }}
                  onMouseOver={(e) => (e.currentTarget.style.backgroundColor = "#b91c1c")}
                  onMouseOut={(e) => (e.currentTarget.style.backgroundColor = "#dc2626")}
                >
                  Supprimer
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </main>
  );
}