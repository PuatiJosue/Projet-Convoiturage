"use client";

/**
 * useAdminData — Custom Hook (pattern React avancé)
 *
 * Ce hook centralise toute la logique métier du tableau de bord admin :
 * récupération des données, actions CRUD et gestion des messages.
 * Résultat : les composants d'affichage ne contiennent que du JSX,
 * ce qui les rend plus lisibles et facilement testables.
 */

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { User, Trip, Reservation, Paiement, AdminNotif, Ticket } from "@/lib/admin/types";
import { API_URL, authHeaders } from "@/lib/api";

const API = API_URL;

export function useAdminData() {
  // États React typés avec TypeScript pour chaque ressource de l'API
  const [users, setUsers]               = useState<User[]>([]);
  const [trips, setTrips]               = useState<Trip[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [monthlyStats, setMonthlyStats]       = useState<{ mois: string; reservations: number }[]>([]);
  const [paiements, setPaiements]             = useState<Paiement[]>([]);
  const [adminNotifs, setAdminNotifs]         = useState<AdminNotif[]>([]);
  const [tickets, setTickets]                 = useState<Ticket[]>([]);
  const [message, setMessage]                 = useState("");
  const router = useRouter();

  // Affiche un message de confirmation pendant 3 secondes, puis l'efface automatiquement
  const notify = (msg: string) => {
    setMessage(msg);
    setTimeout(() => setMessage(""), 3000);
  };

  // useCallback évite de recréer cette fonction à chaque rendu, optimisant les performances
  const chargerDonnees = useCallback(() => {
    const h = authHeaders();
    fetch(`${API}/users`,               { headers: h }).then(r => r.json()).then(d => setUsers(Array.isArray(d) ? d : [])).catch(console.error);
    fetch(`${API}/trips`,               { headers: h }).then(r => r.json()).then(d => setTrips(Array.isArray(d) ? d : [])).catch(console.error);
    fetch(`${API}/reservations`,        { headers: h }).then(r => r.json()).then(d => setReservations(Array.isArray(d) ? d : [])).catch(console.error);
    fetch(`${API}/stats/admin/monthly`,  { headers: h }).then(r => r.json()).then(d => setMonthlyStats(Array.isArray(d) ? d : [])).catch(console.error);
    fetch(`${API}/paiements/admin`,       { headers: h }).then(r => r.json()).then(d => setPaiements(Array.isArray(d) ? d : [])).catch(console.error);
    fetch(`${API}/admin/notifications`,   { headers: h }).then(r => r.json()).then(d => setAdminNotifs(Array.isArray(d) ? d : [])).catch(console.error);
    fetch(`${API}/tickets/admin`,          { headers: h }).then(r => r.json()).then(d => setTickets(Array.isArray(d) ? d : [])).catch(console.error);
  }, []);

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user") || "null");
    if (!user || user.role !== "admin") { router.push("/login"); return; }
    chargerDonnees();
  }, [chargerDonnees, router]);

  // Supprime un utilisateur via l'API REST puis rafraîchit la liste
  const supprimerUser = async (id: number) => {
    if (!confirm("Supprimer cet utilisateur ?")) return;
    const res = await fetch(`${API}/users/${id}`, { method: "DELETE", headers: authHeaders() });
    if (res.ok) { notify("Utilisateur supprimé."); chargerDonnees(); }
  };

  // Supprime un trajet via l'API REST puis rafraîchit la liste
  const supprimerTrip = async (id: number) => {
    if (!confirm("Supprimer ce trajet ?")) return;
    const res = await fetch(`${API}/trips/${id}`, { method: "DELETE", headers: authHeaders() });
    if (res.ok) { notify("Trajet supprimé."); chargerDonnees(); }
  };

  // Active ou désactive un compte utilisateur (toggle sur l'état actuel)
  const toggleActif = async (id: number, actif: boolean) => {
    const res = await fetch(`${API}/users/${id}/activer`, {
      method: "PUT",
      headers: authHeaders(),
      body: JSON.stringify({ actif: !actif }), // on inverse l'état actuel
    });
    if (res.ok) {
      notify(!actif ? "Utilisateur activé." : "Utilisateur désactivé.");
      chargerDonnees();
    }
  };

  // Met à jour le statut de vérification d'un conducteur : 'en_attente' | 'en_cours' | 'valide' | 'refuse'
  const toggleVerification = async (id: number, statut: string) => {
    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
    const res = await fetch(`${API}/users/${id}/verifier`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: JSON.stringify({ statut_verification: statut }),
    });
    const labels: Record<string, string> = { en_cours: "En cours de traitement", valide: "Identité validée ✓", refuse: "Vérification refusée", en_attente: "Remis en attente" };
    if (res.ok) { notify(labels[statut] ?? "Statut mis à jour"); chargerDonnees(); }
  };

  // Déconnexion : supprime la session locale et redirige vers la page de connexion
  const deconnecter = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    document.cookie = "mt_role=; path=/; max-age=0; SameSite=Lax";
    router.push("/login");
  };

  // On expose uniquement ce dont les composants ont besoin (interface publique du hook)
  return { users, trips, reservations, monthlyStats, paiements, adminNotifs, tickets, message, supprimerUser, supprimerTrip, toggleActif, toggleVerification, deconnecter, chargerDonnees };
}
