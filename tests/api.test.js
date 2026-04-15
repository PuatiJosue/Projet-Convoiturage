import request from "supertest";
import express from "express";
import cors from "cors";
import bcrypt from "bcrypt";

// ============================================================
// CONFIGURATION DE L'APPLICATION DE TEST
// ============================================================

/**
 * On crée une instance Express séparée pour les tests
 * afin de ne pas interférer avec le serveur principal.
 */
const app = express();
app.use(cors());
app.use(express.json());

// ============================================================
// MOCK DE LA BASE DE DONNÉES
// ============================================================

/**
 * On simule la base de données avec des données fictives
 * pour ne pas affecter la vraie base de données MySQL.
 */
const mockUsers = [
  {
    id: 1,
    nom: "jpuati",
    email: "jpuati@mail.com",
    mot_de_passe: await bcrypt.hash("1234", 10),
    role: "conducteur",
    actif: 1,
  },
  {
    id: 2,
    nom: "Gedeon",
    email: "gedeon@mail.com",
    mot_de_passe: await bcrypt.hash("1234", 10),
    role: "passager",
    actif: 1,
  },
];

const mockTrips = [
  {
    id: 1,
    conducteur_id: 1,
    lieu_depart: "Ottawa",
    destination: "Toronto",
    date_depart: "2026-05-01 09:00:00",
    places_disponibles: 3,
  },
];

const mockReservations = [];

// ============================================================
// ROUTES DE TEST
// ============================================================

/**
 * Route de test pour la connexion utilisateur.
 * Elle vérifie l'email, le statut du compte et le mot de passe.
 */
app.post("/login", async (req, res) => {
  const { email, mot_de_passe } = req.body;

  const user = mockUsers.find((u) => u.email === email);

  if (!user) {
    return res.status(401).json({ message: "Email ou mot de passe incorrect." });
  }

  if (!user.actif) {
    return res.status(403).json({ message: "Votre compte a été désactivé." });
  }

  const valide = await bcrypt.compare(mot_de_passe, user.mot_de_passe);
  if (!valide) {
    return res.status(401).json({ message: "Email ou mot de passe incorrect." });
  }

  res.json(user);
});

/**
 * Route de test pour l'inscription d'un nouvel utilisateur.
 * Elle vérifie que l'email n'est pas déjà utilisé.
 */
app.post("/register", async (req, res) => {
  const { nom, email, mot_de_passe, role } = req.body;

  const existant = mockUsers.find((u) => u.email === email);
  if (existant) {
    return res.status(400).json({ message: "Email déjà utilisé." });
  }

  const motDePasseHashe = await bcrypt.hash(mot_de_passe, 10);
  const nouvelUser = {
    id: mockUsers.length + 1,
    nom,
    email,
    mot_de_passe: motDePasseHashe,
    role,
    actif: 1,
  };

  mockUsers.push(nouvelUser);
  res.json({ message: "Utilisateur créé.", user: nouvelUser });
});

/**
 * Route de test pour la création d'un trajet.
 * Elle vérifie que l'utilisateur est bien un conducteur.
 */
app.post("/trips", async (req, res) => {
  const { conducteur_id, lieu_depart, destination, date_depart, places_disponibles } = req.body;

  const user = mockUsers.find((u) => u.id === conducteur_id);

  if (!user) {
    return res.status(404).json({ message: "Utilisateur introuvable." });
  }

  if (user.role !== "conducteur") {
    return res.status(403).json({ message: "Seuls les conducteurs peuvent créer un trajet." });
  }

  const nouveauTrajet = {
    id: mockTrips.length + 1,
    conducteur_id,
    lieu_depart,
    destination,
    date_depart,
    places_disponibles,
  };

  mockTrips.push(nouveauTrajet);
  res.json({ message: "Trajet ajouté.", id: nouveauTrajet.id });
});

/**
 * Route de test pour la réservation d'un trajet.
 * Elle vérifie qu'il reste des places disponibles.
 */
app.post("/reservations", async (req, res) => {
  const { trip_id, passager_id } = req.body;

  const trajet = mockTrips.find((t) => t.id === trip_id);

  if (!trajet) {
    return res.status(404).json({ message: "Trajet introuvable." });
  }

  if (trajet.places_disponibles <= 0) {
    return res.status(400).json({ message: "Plus de places disponibles." });
  }

  trajet.places_disponibles -= 1;

  const reservation = {
    id: mockReservations.length + 1,
    trip_id,
    passager_id,
    statut: "en_attente",
  };

  mockReservations.push(reservation);
  res.json({ message: "Réservation créée.", id: reservation.id });
});

/**
 * Route de test pour la mise à jour du profil utilisateur.
 * Elle met à jour le nom, l'email et le téléphone de l'utilisateur.
 */
app.put("/users/:id", async (req, res) => {
  const { id } = req.params;
  const { nom, email, telephone } = req.body;

  const user = mockUsers.find((u) => u.id === parseInt(id));

  if (!user) {
    return res.status(404).json({ message: "Utilisateur introuvable." });
  }

  user.nom = nom;
  user.email = email;
  user.telephone = telephone;

  res.json({ message: "Profil mis à jour avec succès." });
});

// ============================================================
// TESTS
// ============================================================

/**
 * Tests pour la fonctionnalité de connexion.
 * On vérifie les cas de succès et d'échec.
 */
describe("POST /login", () => {

  test("Login réussi avec les bons identifiants", async () => {
    const res = await request(app)
      .post("/login")
      .send({ email: "jpuati@mail.com", mot_de_passe: "1234" });

    expect(res.status).toBe(200);
    expect(res.body.role).toBe("conducteur");
    expect(res.body.nom).toBe("jpuati");
  });

  test("Login échoué avec un mauvais mot de passe", async () => {
    const res = await request(app)
      .post("/login")
      .send({ email: "jpuati@mail.com", mot_de_passe: "mauvais" });

    expect(res.status).toBe(401);
    expect(res.body.message).toBe("Email ou mot de passe incorrect.");
  });

  test("Login échoué avec un email inexistant", async () => {
    const res = await request(app)
      .post("/login")
      .send({ email: "inconnu@mail.com", mot_de_passe: "1234" });

    expect(res.status).toBe(401);
    expect(res.body.message).toBe("Email ou mot de passe incorrect.");
  });

  test("Login échoué pour un compte désactivé", async () => {
    mockUsers[0].actif = 0;

    const res = await request(app)
      .post("/login")
      .send({ email: "jpuati@mail.com", mot_de_passe: "1234" });

    expect(res.status).toBe(403);
    expect(res.body.message).toBe("Votre compte a été désactivé.");

    mockUsers[0].actif = 1;
  });

});

/**
 * Tests pour la fonctionnalité d'inscription.
 * On vérifie la création d'un compte et la détection des doublons.
 */
describe("POST /register", () => {

  test("Inscription réussie avec un nouvel email", async () => {
    const res = await request(app)
      .post("/register")
      .send({
        nom: "Nouveau",
        email: "nouveau@mail.com",
        mot_de_passe: "1234",
        role: "passager",
      });

    expect(res.status).toBe(200);
    expect(res.body.message).toBe("Utilisateur créé.");
    expect(res.body.user.nom).toBe("Nouveau");
  });

  test("Inscription échouée avec un email déjà utilisé", async () => {
    const res = await request(app)
      .post("/register")
      .send({
        nom: "Copie",
        email: "jpuati@mail.com",
        mot_de_passe: "1234",
        role: "passager",
      });

    expect(res.status).toBe(400);
    expect(res.body.message).toBe("Email déjà utilisé.");
  });

});

/**
 * Tests pour la fonctionnalité de création de trajet.
 * On vérifie que seuls les conducteurs peuvent créer des trajets.
 */
describe("POST /trips", () => {

  test("Création de trajet réussie par un conducteur", async () => {
    const res = await request(app)
      .post("/trips")
      .send({
        conducteur_id: 1,
        lieu_depart: "Ottawa",
        destination: "Québec",
        date_depart: "2026-05-10 10:00:00",
        places_disponibles: 4,
      });

    expect(res.status).toBe(200);
    expect(res.body.message).toBe("Trajet ajouté.");
  });

  test("Création de trajet refusée pour un passager", async () => {
    const res = await request(app)
      .post("/trips")
      .send({
        conducteur_id: 2,
        lieu_depart: "Ottawa",
        destination: "Montréal",
        date_depart: "2026-05-12 09:00:00",
        places_disponibles: 2,
      });

    expect(res.status).toBe(403);
    expect(res.body.message).toBe("Seuls les conducteurs peuvent créer un trajet.");
  });

  test("Création de trajet refusée pour un utilisateur inexistant", async () => {
    const res = await request(app)
      .post("/trips")
      .send({
        conducteur_id: 999,
        lieu_depart: "Ottawa",
        destination: "Kingston",
        date_depart: "2026-05-15 08:00:00",
        places_disponibles: 3,
      });

    expect(res.status).toBe(404);
    expect(res.body.message).toBe("Utilisateur introuvable.");
  });

});

/**
 * Tests pour la fonctionnalité de réservation.
 * On vérifie la réservation et la gestion des places disponibles.
 */
describe("POST /reservations", () => {

  test("Réservation réussie avec des places disponibles", async () => {
    const res = await request(app)
      .post("/reservations")
      .send({ trip_id: 1, passager_id: 2 });

    expect(res.status).toBe(200);
    expect(res.body.message).toBe("Réservation créée.");
  });

  test("Réservation échouée pour un trajet inexistant", async () => {
    const res = await request(app)
      .post("/reservations")
      .send({ trip_id: 999, passager_id: 2 });

    expect(res.status).toBe(404);
    expect(res.body.message).toBe("Trajet introuvable.");
  });

  test("Les places disponibles diminuent après une réservation", async () => {
    const placesAvant = mockTrips[0].places_disponibles;

    await request(app)
      .post("/reservations")
      .send({ trip_id: 1, passager_id: 2 });

    expect(mockTrips[0].places_disponibles).toBe(placesAvant - 1);
  });

});

/**
 * Tests pour la fonctionnalité de mise à jour du profil.
 * On vérifie la modification des informations personnelles.
 */
describe("PUT /users/:id", () => {

  test("Mise à jour du profil réussie", async () => {
    const res = await request(app)
      .put("/users/1")
      .send({
        nom: "jpuati modifié",
        email: "jpuati_new@mail.com",
        telephone: "613-555-0001",
      });

    expect(res.status).toBe(200);
    expect(res.body.message).toBe("Profil mis à jour avec succès.");
  });

  test("Mise à jour du profil échouée pour un utilisateur inexistant", async () => {
    const res = await request(app)
      .put("/users/999")
      .send({
        nom: "Inconnu",
        email: "inconnu@mail.com",
        telephone: "000-000-0000",
      });

    expect(res.status).toBe(404);
    expect(res.body.message).toBe("Utilisateur introuvable.");
  });

});