export interface User {
  id: number;
  nom: string;
  email: string;
  role: string;
  actif: boolean;
  telephone?: string;
  photo_url?: string;
  type_voiture?: string;
  plaque?: string;
  num_permis?: string;
  identite_verifiee?: number;
  photo_permis?: string | null;
  statut_verification?: "en_attente" | "en_cours" | "valide" | "refuse";
}

export interface Trip {
  id: number;
  conducteur: string;
  lieu_depart: string;
  destination: string;
  date_depart: string;
  places_disponibles: number;
}

export interface Reservation {
  id: number;
  passager: string;
  destination: string;
  statut: string;
}

export interface Paiement {
  id: number;
  passager: string;
  passager_email: string;
  lieu_depart: string;
  destination: string;
  montant: number;
  statut: string;
  stripe_session_id: string;
  created_at: string;
}

export interface AdminNotif {
  id: string;
  type: "payment" | "driver" | "verification";
  message: string;
  detail: string;
  created_at: string;
  lu: boolean;
}

export interface Ticket {
  id: number;
  type: "bug" | "paiement" | "compte" | "message" | "autre";
  message: string;
  statut: "pending" | "en_cours" | "resolu" | "ferme";
  reponse_admin: string | null;
  created_at: string;
  user_nom: string;
  user_email: string;
  user_role: string;
}
