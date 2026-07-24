export interface Trip {
  id: number;
  lieu_depart: string;
  destination: string;
  conducteur: string;
  conducteur_photo?: string | null;
  statut_verification?: string | null;
  date_depart: string;
  places_disponibles: number;
  prix?: number | null;
  photo_trajet?: string | null;
  duree?: string | null;
  distance?: string | null;
  note_moyenne?: number | null;
  nb_avis?: number | null;
}

export interface PassengerUser {
  id: number;
  nom: string;
  role: string;
}

export interface Notification {
  message: string;
  date_notification: string;
  lu: boolean;
}
