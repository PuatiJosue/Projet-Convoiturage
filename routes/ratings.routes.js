import { Router } from "express";
import db from "../lib/db.js";
import { authenticateToken } from "../lib/auth.js";

const router = Router();

router.post("/ratings", authenticateToken, async (req, res) => {
  const { reservation_id, conducteur_id, note, commentaire } = req.body;
  if (!reservation_id || !conducteur_id || !note) return res.status(400).json({ message: "Champs obligatoires manquants." });
  if (note < 1 || note > 5) return res.status(400).json({ message: "La note doit être entre 1 et 5." });
  try {
    const [existing] = await db.query("SELECT id FROM ratings WHERE reservation_id = ?", [reservation_id]);
    if (existing.length > 0) return res.status(409).json({ message: "Vous avez déjà noté ce trajet." });
    await db.query(
      "INSERT INTO ratings (reservation_id, conducteur_id, passager_id, note, commentaire) VALUES (?, ?, ?, ?, ?)",
      [reservation_id, conducteur_id, req.user.id, note, commentaire || ""]
    );
    res.json({ message: "Avis soumis avec succès." });
  } catch (error) { res.status(500).json(error); }
});

router.get("/ratings/conducteur/:id", async (req, res) => {
  try {
    const [stats] = await db.query(
      "SELECT ROUND(AVG(note), 1) AS note_moyenne, COUNT(*) AS total_avis FROM ratings WHERE conducteur_id = ?",
      [req.params.id]
    );
    const [avis] = await db.query(`
      SELECT r.note, r.commentaire, r.created_at, u.nom AS passager
      FROM ratings r JOIN users u ON r.passager_id = u.id
      WHERE r.conducteur_id = ? ORDER BY r.created_at DESC LIMIT 20
    `, [req.params.id]);
    res.json({ note_moyenne: stats[0].note_moyenne || 0, total_avis: stats[0].total_avis, avis });
  } catch (error) { res.status(500).json(error); }
});

router.get("/ratings/check/:reservation_id", authenticateToken, async (req, res) => {
  try {
    const [rows] = await db.query("SELECT id FROM ratings WHERE reservation_id = ?", [req.params.reservation_id]);
    res.json({ deja_note: rows.length > 0 });
  } catch (error) { res.status(500).json(error); }
});

export default router;
