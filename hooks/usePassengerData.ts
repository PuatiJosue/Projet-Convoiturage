"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Car, MapPin, Users } from "lucide-react";
import type { Notification, PassengerUser, Trip } from "@/lib/passenger/types";
import { API_URL, authHeaders } from "@/lib/api";

export function usePassengerData() {
  const [user, setUser] = useState<PassengerUser | null>(null);
  const [trips, setTrips] = useState<Trip[]>([]);
  const [tripsFiltres, setTripsFiltres] = useState<Trip[]>([]);
  const [recherche, setRecherche] = useState("");
  const [prixMax, setPrixMaxState] = useState<number | "">("");
  const [message, setMessage] = useState("");
  const [messageOk, setMessageOk] = useState(true);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const router = useRouter();

  useEffect(() => {
    const stored = JSON.parse(
      localStorage.getItem("user") || "null",
    ) as PassengerUser | null;
    if (!stored || stored.role !== "passager") {
      router.push("/login");
      return;
    }

    // Rafraîchir les données utilisateur depuis l'API
    const token = localStorage.getItem("token");
    if (token) {
      fetch(`${API_URL}/users/${stored.id}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((r) => r.json())
        .then((userData) => {
          const updatedUser = { ...stored, ...userData };
          setUser(updatedUser);
          localStorage.setItem("user", JSON.stringify(updatedUser));
        })
        .catch(console.error);
    } else {
      setUser(stored);
    }

    fetch(`${API_URL}/trips`)
      .then((r) => r.json())
      .then((data: Trip[]) => {
        const arr = Array.isArray(data) ? data : [];
        setTrips(arr);
        setTripsFiltres(arr);
      })
      .catch(console.error);

    fetch(`${API_URL}/notifications/${stored.id}`, { headers: authHeaders() })
      .then((r) => r.json())
      .then((data) => setNotifications(Array.isArray(data) ? data : []))
      .catch(console.error);
  }, [router]);

  const filtrer = (texte: string, max: number | "") => {
    setTripsFiltres(
      trips.filter((t) => {
        const matchTexte =
          !texte ||
          t.lieu_depart.toLowerCase().includes(texte.toLowerCase()) ||
          t.destination.toLowerCase().includes(texte.toLowerCase());
        const matchPrix = max === "" || (t.prix ?? 0) <= max;
        return matchTexte && matchPrix;
      }),
    );
  };

  const rechercherTrajets = (val: string) => {
    setRecherche(val);
    filtrer(val, prixMax);
  };

  const changerPrixMax = (val: number | "") => {
    setPrixMaxState(val);
    filtrer(recherche, val);
  };

  const showMessage = (msg: string, ok: boolean) => {
    setMessage(msg);
    setMessageOk(ok);
    setTimeout(() => setMessage(""), 4000);
  };

  const reserver = async (tripId: number) => {
    const u = JSON.parse(
      localStorage.getItem("user") || "null",
    ) as PassengerUser | null;
    if (!u) {
      router.push("/login");
      return;
    }
    const token = localStorage.getItem("token");
    const headers = {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
    const trip = trips.find((t) => t.id === tripId);
    if (trip && trip.prix && trip.prix > 0) {
      const res = await fetch(`${API_URL}/create-checkout-session`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          trip_id: tripId,
          passager_id: u.id,
          success_url: `${window.location.origin}/paiement-succes`,
          cancel_url: `${window.location.origin}/dashboard-passenger`,
        }),
      });
      const data = await res.json();
      if (res.ok && data.url) {
        window.location.href = data.url;
      } else showMessage("Erreur : " + data.message, false);
    } else {
      const res = await fetch(`${API_URL}/reservations`, {
        method: "POST",
        headers,
        body: JSON.stringify({ trip_id: tripId, passager_id: u.id }),
      });
      const data = await res.json();
      showMessage(
        res.ok
          ? data.message || "Réservation envoyée !"
          : "Erreur : " + data.message,
        res.ok,
      );
    }
  };

  const marquerLues = async () => {
    if (!user) return;
    await fetch(`${API_URL}/notifications/${user.id}/lire`, { method: "PUT", headers: authHeaders() });
    setNotifications((prev) => prev.map((n) => ({ ...n, lu: true })));
  };

  const deconnecter = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    document.cookie = "mt_role=; path=/; max-age=0; SameSite=Lax";
    router.push("/login");
  };

  const nonLues = notifications.filter((n) => !n.lu).length;

  const kpis = [
    {
      value: trips.length,
      labelKey: "kpi.trips",
      icon: Car,
      gradient: "linear-gradient(135deg,#7C3AED,#4F46E5)",
      glow: "rgba(124,58,237,0.5)",
      accent: "#A78BFA",
    },
    {
      value: [...new Set(trips.map((t) => t.lieu_depart))].length,
      labelKey: "kpi.cities",
      icon: MapPin,
      gradient: "linear-gradient(135deg,#059669,#10B981)",
      glow: "rgba(16,185,129,0.5)",
      accent: "#34D399",
    },
    {
      value: trips.reduce((a, t) => a + t.places_disponibles, 0),
      labelKey: "kpi.seats",
      icon: Users,
      gradient: "linear-gradient(135deg,#D97706,#F59E0B)",
      glow: "rgba(245,158,11,0.5)",
      accent: "#FCD34D",
    },
  ];

  return {
    user,
    tripsFiltres,
    recherche,
    rechercherTrajets,
    prixMax,
    changerPrixMax,
    message,
    messageOk,
    notifications,
    nonLues,
    kpis,
    reserver,
    marquerLues,
    deconnecter,
  };
}
