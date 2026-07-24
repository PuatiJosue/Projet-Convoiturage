import { Router } from "express";
import db from "../lib/db.js";
import { authenticateToken, requireRole } from "../lib/auth.js";
import { sendEmail, emailAnnulationTrajet } from "../lib/email.js";

const router = Router();

const TRIP_SELECT = `
  SELECT trips.id, users.nom AS conducteur, users.photo_url AS conducteur_photo,
    users.statut_verification, trips.lieu_depart, trips.destination, trips.date_depart,
    trips.places_disponibles, trips.prix, trips.photo_trajet, trips.duree, trips.distance
  FROM trips JOIN users ON trips.conducteur_id = users.id`;

router.get("/trips", async (req, res) => {
  try {
    const [rows] = await db.query(TRIP_SELECT);
    res.json(rows);
  } catch (error) { res.status(500).json(error); }
});

router.get("/trips/search", async (req, res) => {
  const { depart, destination, date } = req.query;
  try {
    let query = `
      SELECT trips.id, users.nom AS conducteur, users.photo_url AS conducteur_photo,
        users.statut_verification, trips.lieu_depart, trips.destination, trips.date_depart,
        trips.places_disponibles, trips.prix, trips.photo_trajet, trips.duree, trips.distance,
        ROUND(AVG(ratings.note), 1) AS note_moyenne, COUNT(ratings.id) AS nb_avis
      FROM trips JOIN users ON trips.conducteur_id = users.id
      LEFT JOIN ratings ON ratings.conducteur_id = trips.conducteur_id
      WHERE trips.places_disponibles > 0`;
    const params = [];
    if (depart)      { query += " AND trips.lieu_depart LIKE ?";   params.push(`%${depart}%`);      }
    if (destination) { query += " AND trips.destination LIKE ?";   params.push(`%${destination}%`); }
    if (date)        { query += " AND DATE(trips.date_depart) = ?"; params.push(date);               }
    query += " GROUP BY trips.id ORDER BY trips.date_depart ASC";
    const [rows] = await db.query(query, params);
    res.json(rows);
  } catch (error) { res.status(500).json(error); }
});

router.get("/trips/conducteur/:id", async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT id, lieu_depart, destination, date_depart, places_disponibles FROM trips WHERE conducteur_id = ?",
      [req.params.id]
    );
    res.json(rows);
  } catch (error) { res.status(500).json(error); }
});

/**
 * Vérifie que l'utilisateur connecté est bien le conducteur du trajet (ou admin).
 * Renvoie true si l'accès est autorisé, sinon répond 403/404 et renvoie false.
 */
async function verifierProprietaireTrajet(req, res) {
  const [rows] = await db.query("SELECT conducteur_id FROM trips WHERE id = ?", [req.params.id]);
  if (rows.length === 0) { res.status(404).json({ message: "Trajet introuvable." }); return false; }
  if (req.user.role !== "admin" && Number(rows[0].conducteur_id) !== Number(req.user.id)) {
    res.status(403).json({ message: "Accès interdit." });
    return false;
  }
  return true;
}

router.post("/trips", authenticateToken, async (req, res) => {
  const { lieu_depart, destination, date_depart, places_disponibles, prix, photo_trajet, duree, distance } = req.body;
  // Le conducteur vient du token, pas du corps de la requête.
  const conducteur_id = req.user.id;
  try {
    const [users] = await db.query("SELECT role FROM users WHERE id = ?", [conducteur_id]);
    if (users.length === 0) return res.status(404).json({ message: "Utilisateur introuvable." });
    if (users[0].role !== "conducteur") return res.status(403).json({ message: "Seuls les conducteurs peuvent créer un trajet." });
    const [result] = await db.query(
      "INSERT INTO trips (conducteur_id, lieu_depart, destination, date_depart, places_disponibles, prix, photo_trajet, duree, distance) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
      [conducteur_id, lieu_depart, destination, date_depart, places_disponibles, prix || 0, photo_trajet || null, duree || null, distance || null]
    );
    res.json({ message: "Trajet ajouté.", id: result.insertId });
  } catch (error) { res.status(500).json(error); }
});

router.put("/trips/:id", authenticateToken, async (req, res) => {
  const { lieu_depart, destination, date_depart, places_disponibles, duree, distance } = req.body;
  try {
    if (!(await verifierProprietaireTrajet(req, res))) return;
    await db.query(
      "UPDATE trips SET lieu_depart = ?, destination = ?, date_depart = ?, places_disponibles = ?, duree = ?, distance = ? WHERE id = ?",
      [lieu_depart, destination, date_depart, places_disponibles, duree || null, distance || null, req.params.id]
    );
    res.json({ message: "Trajet modifié avec succès." });
  } catch (error) { res.status(500).json(error); }
});

router.delete("/trips/:id/annuler", authenticateToken, async (req, res) => {
  const { id } = req.params;
  try {
    if (!(await verifierProprietaireTrajet(req, res))) return;
    const [passagers] = await db.query(`
      SELECT r.passager_id, u.nom AS passager_nom, u.email AS passager_email,
        t.lieu_depart, t.destination
      FROM reservations r
      JOIN users u ON r.passager_id = u.id
      JOIN trips t ON r.trip_id = t.id
      WHERE r.trip_id = ? AND r.statut IN ('en attente','confirmé')
    `, [id]);
    for (const p of passagers) {
      await db.query("INSERT INTO notifications (user_id, message) VALUES (?, ?)", [
        p.passager_id,
        `Le trajet ${p.lieu_depart} → ${p.destination} a été annulé par le conducteur.`
      ]);
      sendEmail(p.passager_email, "Trajet annulé — Move Together",
        emailAnnulationTrajet(p.passager_nom, p.lieu_depart, p.destination));
    }
    await db.query("DELETE FROM reservations WHERE trip_id = ?", [id]);
    await db.query("DELETE FROM trips WHERE id = ?", [id]);
    res.json({ message: "Trajet annulé avec succès." });
  } catch (error) { res.status(500).json(error); }
});

// Suppression sèche depuis le panneau admin (sans notification aux passagers).
router.delete("/trips/:id", authenticateToken, requireRole("admin"), async (req, res) => {
  try {
    await db.query("DELETE FROM reservations WHERE trip_id = ?", [req.params.id]);
    await db.query("DELETE FROM trips WHERE id = ?", [req.params.id]);
    res.json({ message: "Trajet supprimé avec succès." });
  } catch (error) { res.status(500).json(error); }
});

export default router;
