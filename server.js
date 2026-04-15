import express from "express";
import cors from "cors";
import db from "./lib/db.js";
import bcrypt from "bcrypt";
import { createServer } from "http";
import { Server } from "socket.io";

const app = express();

// On crée un serveur HTTP à partir de l'application Express pour pouvoir y attacher Socket.io.
const httpServer = createServer(app);

// On initialise Socket.io sur le serveur HTTP avec la configuration CORS nécessaire.
const io = new Server(httpServer, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

app.use(cors({
  origin: ["http://localhost:3000", "http://192.168.2.142:3000"]
}));
app.use(express.json());

/* ---------------------------------
   ROUTE TEST
--------------------------------- */

app.get("/", (req, res) => {
  res.send("API Covoiturage fonctionne");
});

/* ---------------------------------
   USERS
--------------------------------- */

// Cette route retourne tous les utilisateurs de la plateforme.
app.get("/users", async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM users");
    res.json(rows);
  } catch (error) {
    res.status(500).json(error);
  }
});

// Cette route crée un nouvel utilisateur avec un mot de passe hashé.
app.post("/register", async (req, res) => {
  const { nom, email, mot_de_passe, telephone, role } = req.body;
  try {
    const motDePasseHashe = await bcrypt.hash(mot_de_passe, 10);
    const [result] = await db.query(
      "INSERT INTO users (nom, email, mot_de_passe, telephone, role) VALUES (?, ?, ?, ?, ?)",
      [nom, email, motDePasseHashe, telephone, role]
    );
    const [rows] = await db.query(
      "SELECT id, nom, email, role FROM users WHERE id = ?",
      [result.insertId]
    );
    res.json({ user: rows[0] });
  } catch (error) {
    res.status(500).json(error);
  }
});

// Cette route vérifie les identifiants de l'utilisateur et retourne ses informations si valides.
app.post("/login", async (req, res) => {
  const { email, mot_de_passe } = req.body;
  try {
    const [rows] = await db.query("SELECT * FROM users WHERE email = ?", [email]);

    if (rows.length === 0) {
      return res.status(401).json({ message: "Email ou mot de passe incorrect." });
    }

    // On vérifie si le compte est désactivé par l'administrateur.
    if (rows[0].actif === 0) {
      return res.status(403).json({ message: "Votre compte a été désactivé. Contactez l'administrateur." });
    }

    const valide = await bcrypt.compare(mot_de_passe, rows[0].mot_de_passe);
    if (!valide) {
      return res.status(401).json({ message: "Email ou mot de passe incorrect." });
    }

    res.json(rows[0]);
  } catch (error) {
    res.status(500).json(error);
  }
});

// Cette route met à jour les informations du profil d'un utilisateur.
app.put("/users/:id", async (req, res) => {
  const { id } = req.params;
  const { nom, email, telephone } = req.body;
  try {
    await db.query(
      "UPDATE users SET nom = ?, email = ?, telephone = ? WHERE id = ?",
      [nom, email, telephone, id]
    );
    res.json({ message: "Profil mis à jour avec succès." });
  } catch (error) {
    res.status(500).json(error);
  }
});

// Cette route permet à un utilisateur de changer son rôle entre passager et conducteur.
app.put("/users/:id/role", async (req, res) => {
  const { id } = req.params;
  const { role } = req.body;
  try {
    await db.query("UPDATE users SET role = ? WHERE id = ?", [role, id]);
    res.json({ message: "Rôle mis à jour avec succès." });
  } catch (error) {
    res.status(500).json(error);
  }
});

// Cette route active ou désactive un utilisateur selon la décision de l'administrateur.
app.put("/users/:id/activer", async (req, res) => {
  const { id } = req.params;
  const { actif } = req.body;
  try {
    await db.query("UPDATE users SET actif = ? WHERE id = ?", [actif, id]);
    res.json({ message: "Statut de l'utilisateur mis à jour." });
  } catch (error) {
    res.status(500).json(error);
  }
});

// Cette route supprime un utilisateur existant selon son identifiant unique.
app.delete("/users/:id", async (req, res) => {
  const { id } = req.params;
  try {
    await db.query("DELETE FROM users WHERE id = ?", [id]);
    res.json({ message: "Utilisateur supprimé avec succès." });
  } catch (error) {
    res.status(500).json(error);
  }
});

/* ---------------------------------
   TRIPS (TRAJETS)
--------------------------------- */

// Cette route retourne tous les trajets disponibles avec le nom du conducteur.
app.get("/trips", async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT 
        trips.id,
        users.nom AS conducteur,
        trips.lieu_depart,
        trips.destination,
        trips.date_depart,
        trips.places_disponibles
      FROM trips
      JOIN users ON trips.conducteur_id = users.id
    `);
    res.json(rows);
  } catch (error) {
    res.status(500).json(error);
  }
});

// Cette route retourne les trajets correspondant aux critères de recherche du passager.
app.get("/trips/search", async (req, res) => {
  const { depart, destination, date } = req.query;
  try {
    let query = `
      SELECT 
        trips.id,
        users.nom AS conducteur,
        trips.lieu_depart,
        trips.destination,
        trips.date_depart,
        trips.places_disponibles
      FROM trips
      JOIN users ON trips.conducteur_id = users.id
      WHERE trips.places_disponibles > 0
    `;
    const params = [];
    if (depart) { query += " AND trips.lieu_depart LIKE ?"; params.push(`%${depart}%`); }
    if (destination) { query += " AND trips.destination LIKE ?"; params.push(`%${destination}%`); }
    if (date) { query += " AND DATE(trips.date_depart) = ?"; params.push(date); }
    query += " ORDER BY trips.date_depart ASC";
    const [rows] = await db.query(query, params);
    res.json(rows);
  } catch (error) {
    res.status(500).json(error);
  }
});

// Cette route retourne tous les trajets publiés par un conducteur spécifique.
app.get("/trips/conducteur/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const [rows] = await db.query(`
      SELECT trips.id, trips.lieu_depart, trips.destination,
        trips.date_depart, trips.places_disponibles
      FROM trips WHERE conducteur_id = ?
    `, [id]);
    res.json(rows);
  } catch (error) {
    res.status(500).json(error);
  }
});

// Cette route crée un nouveau trajet publié par un conducteur.
app.post("/trips", async (req, res) => {
  const { conducteur_id, lieu_depart, destination, date_depart, places_disponibles, prix } = req.body;
  try {
    const [users] = await db.query("SELECT role FROM users WHERE id = ?", [conducteur_id]);
    if (users.length === 0) return res.status(404).json({ message: "Utilisateur introuvable." });
    if (users[0].role !== "conducteur") return res.status(403).json({ message: "Seuls les conducteurs peuvent créer un trajet." });
    const [result] = await db.query(
      `INSERT INTO trips (conducteur_id, lieu_depart, destination, date_depart, places_disponibles, prix) VALUES (?, ?, ?, ?, ?, ?)`,
      [conducteur_id, lieu_depart, destination, date_depart, places_disponibles, prix || 0]
    );
    res.json({ message: "Trajet ajouté.", id: result.insertId });
  } catch (error) {
    res.status(500).json(error);
  }
});

// Cette route met à jour les informations d'un trajet existant selon son identifiant.
app.put("/trips/:id", async (req, res) => {
  const { id } = req.params;
  const { lieu_depart, destination, date_depart, places_disponibles } = req.body;
  try {
    await db.query(
      `UPDATE trips SET lieu_depart = ?, destination = ?, date_depart = ?, places_disponibles = ? WHERE id = ?`,
      [lieu_depart, destination, date_depart, places_disponibles, id]
    );
    res.json({ message: "Trajet modifié avec succès." });
  } catch (error) {
    res.status(500).json(error);
  }
});

// Cette route supprime un trajet existant selon son identifiant unique.
app.delete("/trips/:id", async (req, res) => {
  const { id } = req.params;
  try {
    await db.query("DELETE FROM trips WHERE id = ?", [id]);
    res.json({ message: "Trajet supprimé avec succès." });
  } catch (error) {
    res.status(500).json(error);
  }
});

/* ---------------------------------
   RESERVATIONS
--------------------------------- */

// Cette route retourne toutes les réservations de la plateforme.
app.get("/reservations", async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT reservations.id, users.nom AS passager,
        trips.destination, reservations.statut
      FROM reservations
      JOIN users ON reservations.passager_id = users.id
      JOIN trips ON reservations.trip_id = trips.id
    `);
    res.json(rows);
  } catch (error) {
    res.status(500).json(error);
  }
});

// Cette route retourne toutes les réservations d'un passager avec le nom du conducteur inclus.
app.get("/reservations/passager/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const [rows] = await db.query(`
      SELECT reservations.id, users.nom AS passager,
        trips.destination, trips.lieu_depart,
        DATE_FORMAT(trips.date_depart, '%Y-%m-%d') AS date_depart,
        reservations.statut, conducteur.nom AS conducteur
      FROM reservations
      JOIN users ON reservations.passager_id = users.id
      JOIN trips ON reservations.trip_id = trips.id
      JOIN users AS conducteur ON trips.conducteur_id = conducteur.id
      WHERE reservations.passager_id = ?
    `, [id]);
    res.json(rows);
  } catch (error) {
    res.status(500).json(error);
  }
});

// Cette route retourne toutes les réservations effectuées sur les trajets d'un conducteur spécifique.
app.get("/reservations/conducteur/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const [rows] = await db.query(`
      SELECT reservations.id, users.nom AS passager,
        trips.destination, trips.lieu_depart,
        trips.date_depart, reservations.statut
      FROM reservations
      JOIN users ON reservations.passager_id = users.id
      JOIN trips ON reservations.trip_id = trips.id
      WHERE trips.conducteur_id = ?
    `, [id]);
    res.json(rows);
  } catch (error) {
    res.status(500).json(error);
  }
});

// Cette route crée une réservation et décrémente automatiquement les places disponibles.
app.post("/reservations", async (req, res) => {
  const { trip_id, passager_id } = req.body;
  try {
    const [trips] = await db.query("SELECT places_disponibles FROM trips WHERE id = ?", [trip_id]);
    if (trips.length === 0) return res.status(404).json({ message: "Trajet introuvable." });
    if (trips[0].places_disponibles <= 0) return res.status(400).json({ message: "Plus de places disponibles." });
    const [result] = await db.query(
      "INSERT INTO reservations (trip_id, passager_id) VALUES (?, ?)",
      [trip_id, passager_id]
    );
    await db.query(
      "UPDATE trips SET places_disponibles = places_disponibles - 1 WHERE id = ?",
      [trip_id]
    );
    res.json({ message: "Réservation créée avec succès.", id: result.insertId });
  } catch (error) {
    res.status(500).json(error);
  }
});

// Cette route retourne les statistiques d'un conducteur incluant ses revenus.
app.get("/stats/conducteur/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const [trajets] = await db.query(
      "SELECT COUNT(*) AS total_trajets, SUM(prix) AS revenus_totaux FROM trips WHERE conducteur_id = ?",
      [id]
    );

    const [reservations] = await db.query(`
      SELECT COUNT(*) AS total_reservations
      FROM reservations
      JOIN trips ON reservations.trip_id = trips.id
      WHERE trips.conducteur_id = ? AND reservations.statut = 'confirmé'
    `, [id]);

    const [passagers] = await db.query(`
      SELECT COUNT(DISTINCT reservations.passager_id) AS total_passagers
      FROM reservations
      JOIN trips ON reservations.trip_id = trips.id
      WHERE trips.conducteur_id = ? AND reservations.statut = 'confirmé'
    `, [id]);

    res.json({
      total_trajets: trajets[0].total_trajets,
      revenus_totaux: trajets[0].revenus_totaux || 0,
      total_reservations: reservations[0].total_reservations,
      total_passagers: passagers[0].total_passagers,
    });

  } catch (error) {
    res.status(500).json(error);
  }
});


// Cette route met à jour le statut d'une réservation et envoie une notification au passager.
app.put("/reservations/:id/statut", async (req, res) => {
  const { id } = req.params;
  const { statut } = req.body;
  try {
    await db.query("UPDATE reservations SET statut = ? WHERE id = ?", [statut, id]);
    const [reservations] = await db.query(`
      SELECT reservations.passager_id, trips.lieu_depart, trips.destination
      FROM reservations
      JOIN trips ON reservations.trip_id = trips.id
      WHERE reservations.id = ?
    `, [id]);
    if (reservations.length > 0) {
      const reservation = reservations[0] ;
      const messageNotif = statut === "confirmé"
        ? `Votre réservation pour le trajet ${reservation.lieu_depart} - ${reservation.destination} a été confirmée !`
        : `Votre réservation pour le trajet ${reservation.lieu_depart} - ${reservation.destination} a été refusée.`;
      await db.query(
        "INSERT INTO notifications (user_id, message) VALUES (?, ?)",
        [reservation.passager_id, messageNotif]
      );
    }
    res.json({ message: "Statut mis à jour avec succès." });
  } catch (error) {
    res.status(500).json(error);
  }
});

// Cette route supprime une réservation existante selon son identifiant unique.
app.delete("/reservations/:id", async (req, res) => {
  const { id } = req.params;
  try {
    await db.query("DELETE FROM reservations WHERE id = ?", [id]);
    res.json({ message: "Réservation annulée avec succès." });
  } catch (error) {
    res.status(500).json(error);
  }
}); 

/* ---------------------------------
   HISTORIQUE
--------------------------------- */

// Cette route retourne l'historique de tous les trajets réservés par un passager.
app.get("/historique/:id", async (req, res) => {
  const { id } = req.params;
  try { 
    const [rows] = await db.query(`
      SELECT reservations.id, trips.lieu_depart, trips.destination,
        DATE_FORMAT(trips.date_depart, '%Y-%m-%d') AS date_depart,
        trips.places_disponibles, reservations.statut, users.nom AS conducteur
      FROM reservations
      JOIN trips ON reservations.trip_id = trips.id
      JOIN users ON trips.conducteur_id = users.id
      WHERE reservations.passager_id = ?
      ORDER BY trips.date_depart DESC
    `, [id]);
    res.json(rows);
  } catch (error) {
    res.status(500).json(error);
  }
});

/* ---------------------------------
   NOTIFICATIONS
--------------------------------- */

// Cette route retourne toutes les notifications d'un utilisateur triées par date.
app.get("/notifications/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const [rows] = await db.query(
      "SELECT * FROM notifications WHERE user_id = ? ORDER BY date_notification DESC",
      [id]
    );
    res.json(rows);
  } catch (error) {
    res.status(500).json(error);
  }
});

// Cette route marque toutes les notifications d'un utilisateur comme lues.
app.put("/notifications/:id/lire", async (req, res) => {
  const { id } = req.params;
  try {
    await db.query("UPDATE notifications SET lu = TRUE WHERE user_id = ?", [id]);
    res.json({ message: "Notifications marquées comme lues." });
  } catch (error) {
    res.status(500).json(error);
  }
});

/* ---------------------------------
   MESSAGES
--------------------------------- */

// Cette route retourne tous les messages échangés entre deux utilisateurs triés par date.
app.get("/messages/:userA/:userB", async (req, res) => {
  const { userA, userB } = req.params;
  try {
    const [rows] = await db.query(`
      SELECT * FROM messages 
      WHERE (sender = ? AND receiver = ?) OR (sender = ? AND receiver = ?)
      ORDER BY date_envoi ASC
    `, [userA, userB, userB, userA]);
    res.json(rows);
  } catch (error) {
    res.status(500).json(error);
  }
});

/* ---------------------------------
   SOCKET.IO - CHAT EN TEMPS RÉEL
--------------------------------- */

// Cette section gère toutes les connexions et déconnexions des utilisateurs au chat en temps réel.
io.on("connection", (socket) => {
  console.log("Un utilisateur s'est connecté au chat :", socket.id);

  // Cette fonction permet à un utilisateur de rejoindre une salle de chat privée.
  socket.on("rejoindre", ({ userA, userB }) => {
    const salle = [userA, userB].sort().join("-");
    socket.join(salle);
    console.log(`${userA} a rejoint la salle : ${salle}`);
  });

  // Cette fonction reçoit un message, le sauvegarde en DB et le diffuse en temps réel.
  socket.on("message", async ({ sender, receiver, text }) => {
    const salle = [sender, receiver].sort().join("-");
    try {
      await db.query(
        "INSERT INTO messages (sender, receiver, text) VALUES (?, ?, ?)",
        [sender, receiver, text]
      );
    } catch (err) {
      console.error("Erreur lors de la sauvegarde du message :", err);
    }
    io.to(salle).emit("message", { sender, receiver, text });
    console.log(`Message de ${sender} à ${receiver} : ${text}`);
  });

  // Cette fonction gère la déconnexion d'un utilisateur du chat.
  socket.on("disconnect", () => {
    console.log("Un utilisateur s'est déconnecté :", socket.id);
  });
});

/* ---------------------------------
   SERVEUR
--------------------------------- */

// On démarre le serveur HTTP avec Socket.io sur le port 4000.
httpServer.listen(4000, () => {
  console.log("Serveur démarré sur http://localhost:4000");
});