import { Router } from "express";
import db from "../lib/db.js";
import { authenticateToken, requireSelf, requireRole } from "../lib/auth.js";
import { sendEmail, emailReservationCreee, emailStatutReservation } from "../lib/email.js";

const router = Router();

// Liste globale (contient les emails des passagers) → admin uniquement.
router.get("/reservations", authenticateToken, requireRole("admin"), async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT r.id, r.statut, r.created_at,
        passager.nom AS passager, passager.email AS passager_email,
        conducteur.nom AS conducteur,
        t.lieu_depart, t.destination, t.date_depart
      FROM reservations r
      JOIN users AS passager   ON r.passager_id  = passager.id
      JOIN trips t             ON r.trip_id      = t.id
      JOIN users AS conducteur ON t.conducteur_id = conducteur.id
      ORDER BY r.created_at DESC
    `);
    res.json(rows);
  } catch (error) { res.status(500).json(error); }
});

router.get("/reservations/passager/:id", authenticateToken, requireSelf(), async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT r.id, u.nom AS passager, t.destination, t.lieu_depart,
        DATE_FORMAT(t.date_depart, '%Y-%m-%dT%H:%i:%s') AS date_depart,
        r.statut, c.nom AS conducteur
      FROM reservations r
      JOIN users u  ON r.passager_id  = u.id
      JOIN trips t  ON r.trip_id      = t.id
      JOIN users c  ON t.conducteur_id = c.id
      WHERE r.passager_id = ?
    `, [req.params.id]);
    res.json(rows);
  } catch (error) { res.status(500).json(error); }
});

router.get("/reservations/conducteur/:id", authenticateToken, requireSelf(), async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT r.id, u.nom AS passager, t.destination, t.lieu_depart, t.date_depart, r.statut
      FROM reservations r
      JOIN users u ON r.passager_id  = u.id
      JOIN trips t ON r.trip_id      = t.id
      WHERE t.conducteur_id = ?
    `, [req.params.id]);
    res.json(rows);
  } catch (error) { res.status(500).json(error); }
});

router.post("/reservations", authenticateToken, async (req, res) => {
  const { trip_id } = req.body;
  // On fait confiance au token plutôt qu'au corps de la requête : empêche un
  // utilisateur de créer une réservation au nom de quelqu'un d'autre.
  const passager_id = req.user.id;
  try {
    const [trips] = await db.query("SELECT places_disponibles, lieu_depart, destination, date_depart, conducteur_id FROM trips WHERE id = ?", [trip_id]);
    if (trips.length === 0) return res.status(404).json({ message: "Trajet introuvable." });
    if (trips[0].places_disponibles <= 0) return res.status(400).json({ message: "Plus de places disponibles." });
    const [existing] = await db.query("SELECT id FROM reservations WHERE trip_id = ? AND passager_id = ?", [trip_id, passager_id]);
    if (existing.length) return res.status(400).json({ message: "Vous avez déjà réservé ce trajet." });
    const [result] = await db.query("INSERT INTO reservations (trip_id, passager_id) VALUES (?, ?)", [trip_id, passager_id]);
    await db.query("UPDATE trips SET places_disponibles = places_disponibles - 1 WHERE id = ?", [trip_id]);
    const { lieu_depart, destination, date_depart, conducteur_id } = trips[0];
    await db.query("INSERT INTO notifications (user_id, message) VALUES (?, ?)", [
      conducteur_id,
      `Nouvelle demande de réservation pour le trajet ${lieu_depart} → ${destination}.`,
    ]);
    const [passagers] = await db.query("SELECT nom, email FROM users WHERE id = ?", [passager_id]);
    if (passagers.length > 0) {
      const { nom, email } = passagers[0];
      sendEmail(email, "Demande de réservation reçue — Move Together",
        emailReservationCreee(nom, lieu_depart, destination, date_depart));
    }
    res.json({ message: "Réservation créée avec succès.", id: result.insertId });
  } catch (error) { res.status(500).json(error); }
});

router.put("/reservations/:id/statut", authenticateToken, async (req, res) => {
  const { statut } = req.body;
  // Le statut vient du client : on le valide contre l'ENUM de la base.
  const STATUTS = ["en attente", "confirmé", "refusé", "annulé"];
  if (!STATUTS.includes(statut)) return res.status(400).json({ message: "Statut invalide." });
  try {
    // On lit d'abord pour vérifier les droits AVANT toute modification.
    const [rows] = await db.query(`
      SELECT r.passager_id, t.lieu_depart, t.destination, t.conducteur_id,
        u.nom AS passager_nom, u.email AS passager_email
      FROM reservations r
      JOIN trips t ON r.trip_id = t.id
      JOIN users u ON r.passager_id = u.id
      WHERE r.id = ?
    `, [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: "Réservation introuvable." });
    // Seul le conducteur du trajet (ou un admin) peut accepter/refuser.
    if (req.user.role !== "admin" && Number(rows[0].conducteur_id) !== Number(req.user.id)) {
      return res.status(403).json({ message: "Accès interdit." });
    }
    await db.query("UPDATE reservations SET statut = ? WHERE id = ?", [statut, req.params.id]);
    {
      const r = rows[0];
      const msg = statut === "confirmé"
        ? `Votre réservation pour le trajet ${r.lieu_depart} - ${r.destination} a été confirmée !`
        : `Votre réservation pour le trajet ${r.lieu_depart} - ${r.destination} a été refusée.`;
      await db.query("INSERT INTO notifications (user_id, message) VALUES (?, ?)", [r.passager_id, msg]);
      sendEmail(r.passager_email,
        statut === "confirmé" ? "Votre réservation est confirmée — Move Together" : "Mise à jour de votre réservation — Move Together",
        emailStatutReservation(r.passager_nom, r.lieu_depart, r.destination, statut));
    }
    res.json({ message: "Statut mis à jour avec succès." });
  } catch (error) { res.status(500).json(error); }
});

router.delete("/reservations/:id", authenticateToken, async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT r.trip_id, r.passager_id, t.lieu_depart, t.destination, t.conducteur_id,
        p.nom AS passager_nom, c.nom AS conducteur_nom
      FROM reservations r
      JOIN trips t ON r.trip_id = t.id
      JOIN users p ON r.passager_id = p.id
      JOIN users c ON t.conducteur_id = c.id
      WHERE r.id = ?
    `, [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: "Réservation introuvable." });
    const r = rows[0];
    // Seuls le passager concerné, le conducteur du trajet, ou un admin peuvent annuler.
    const estProprietaire =
      Number(r.passager_id) === Number(req.user.id) ||
      Number(r.conducteur_id) === Number(req.user.id);
    if (req.user.role !== "admin" && !estProprietaire) {
      return res.status(403).json({ message: "Accès interdit." });
    }
    await db.query("DELETE FROM reservations WHERE id = ?", [req.params.id]);
    await db.query("UPDATE trips SET places_disponibles = places_disponibles + 1 WHERE id = ?", [r.trip_id]);
    await db.query("INSERT INTO notifications (user_id, message) VALUES (?, ?)", [
      r.conducteur_id,
      `${r.passager_nom} a annulé sa réservation pour le trajet ${r.lieu_depart} → ${r.destination}.`
    ]);
    res.json({ message: "Réservation annulée avec succès." });
  } catch (error) { res.status(500).json(error); }
});

export default router;
