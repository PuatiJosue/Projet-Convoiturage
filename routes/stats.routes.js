import { Router } from "express";
import db from "../lib/db.js";
import { authenticateToken, requireSelf, requireRole } from "../lib/auth.js";

const router = Router();

router.get("/stats/conducteur/:id", authenticateToken, requireSelf(), async (req, res) => {
  const { id } = req.params;
  try {
    const [trajets]      = await db.query("SELECT COUNT(*) AS total_trajets, SUM(prix) AS revenus_totaux FROM trips WHERE conducteur_id = ?", [id]);
    const [reservations] = await db.query(`
      SELECT COUNT(*) AS total_reservations FROM reservations
      JOIN trips ON reservations.trip_id = trips.id
      WHERE trips.conducteur_id = ? AND reservations.statut = 'confirmé'
    `, [id]);
    const [passagers]    = await db.query(`
      SELECT COUNT(DISTINCT reservations.passager_id) AS total_passagers FROM reservations
      JOIN trips ON reservations.trip_id = trips.id
      WHERE trips.conducteur_id = ? AND reservations.statut = 'confirmé'
    `, [id]);
    res.json({
      total_trajets:      trajets[0].total_trajets,
      revenus_totaux:     trajets[0].revenus_totaux || 0,
      total_reservations: reservations[0].total_reservations,
      total_passagers:    passagers[0].total_passagers,
    });
  } catch (error) { res.status(500).json(error); }
});

router.get("/stats/passager/:id", authenticateToken, requireSelf(), async (req, res) => {
  const { id } = req.params;
  try {
    const [totaux] = await db.query(`
      SELECT COUNT(*) AS total_reservations,
        SUM(CASE WHEN statut = 'confirmé' THEN 1 ELSE 0 END) AS confirmees,
        SUM(CASE WHEN statut = 'refusé'   THEN 1 ELSE 0 END) AS refusees,
        SUM(CASE WHEN statut = 'annulé'   THEN 1 ELSE 0 END) AS annulees
      FROM reservations WHERE passager_id = ?`, [id]);
    const [depenses] = await db.query(`
      SELECT COALESCE(SUM(trips.prix), 0) AS total_depenses FROM reservations
      JOIN trips ON reservations.trip_id = trips.id
      WHERE reservations.passager_id = ? AND reservations.statut = 'confirmé'`, [id]);
    const [conducteurs] = await db.query(`
      SELECT COUNT(DISTINCT trips.conducteur_id) AS conducteurs_differents FROM reservations
      JOIN trips ON reservations.trip_id = trips.id
      WHERE reservations.passager_id = ?`, [id]);
    res.json({
      total_reservations:     totaux[0].total_reservations,
      confirmees:             totaux[0].confirmees,
      refusees:               totaux[0].refusees,
      annulees:               totaux[0].annulees,
      total_depenses:         depenses[0].total_depenses,
      conducteurs_differents: conducteurs[0].conducteurs_differents,
    });
  } catch (error) { res.status(500).json(error); }
});

router.get("/stats/admin/monthly", authenticateToken, requireRole("admin"), async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT DATE_FORMAT(created_at, '%Y-%m') AS mois_key,
             DATE_FORMAT(created_at, '%b')    AS mois,
             COUNT(*)                         AS reservations
      FROM reservations
      WHERE created_at >= DATE_SUB(NOW(), INTERVAL 7 MONTH)
      GROUP BY mois_key, mois ORDER BY mois_key ASC
    `);
    res.json(rows);
  } catch (error) { res.status(500).json(error); }
});

router.get("/historique/:id", authenticateToken, requireSelf(), async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT r.id, t.lieu_depart, t.destination,
        DATE_FORMAT(t.date_depart, '%Y-%m-%dT%H:%i:%s') AS date_depart,
        t.places_disponibles, r.statut, u.nom AS conducteur, t.conducteur_id
      FROM reservations r
      JOIN trips t ON r.trip_id = t.id
      JOIN users u ON t.conducteur_id = u.id
      WHERE r.passager_id = ? ORDER BY t.date_depart DESC
    `, [req.params.id]);
    res.json(rows);
  } catch (error) { res.status(500).json(error); }
});

export default router;
