import { Router } from "express";
import db from "../lib/db.js";
import { authenticateToken } from "../lib/auth.js";

const router = Router();

router.post("/tickets", authenticateToken, async (req, res) => {
  const { type, message } = req.body;
  if (!type || !message?.trim()) return res.status(400).json({ message: "Champs manquants." });
  try {
    await db.query(
      "INSERT INTO tickets (user_id, type, message, statut) VALUES (?, ?, ?, 'pending')",
      [req.user.id, type, message.trim()]
    );
    res.json({ ok: true });
  } catch (error) { res.status(500).json({ message: "Erreur serveur." }); }
});

router.get("/tickets/user/:id", authenticateToken, async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT id, type, message, statut, reponse_admin, created_at FROM tickets WHERE user_id = ? ORDER BY created_at DESC",
      [req.params.id]
    );
    res.json(rows);
  } catch (error) { res.status(500).json({ message: "Erreur serveur." }); }
});

router.get("/tickets/admin", authenticateToken, async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT t.id, t.type, t.message, t.statut, t.reponse_admin, t.created_at,
        u.nom AS user_nom, u.email AS user_email, u.role AS user_role
      FROM tickets t JOIN users u ON t.user_id = u.id
      ORDER BY t.created_at DESC
    `);
    res.json(rows);
  } catch (error) { res.status(500).json({ message: "Erreur serveur." }); }
});

router.put("/tickets/:id/statut", authenticateToken, async (req, res) => {
  const { statut, reponse_admin } = req.body;
  const valid = ["pending", "en_cours", "resolu", "ferme"];
  if (!valid.includes(statut)) return res.status(400).json({ message: "Statut invalide." });
  try {
    await db.query(
      "UPDATE tickets SET statut = ?, reponse_admin = COALESCE(?, reponse_admin) WHERE id = ?",
      [statut, reponse_admin || null, req.params.id]
    );
    res.json({ ok: true });
  } catch (error) { res.status(500).json({ message: "Erreur serveur." }); }
});

export default router;
