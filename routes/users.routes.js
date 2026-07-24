import { Router } from "express";
import db from "../lib/db.js";
import { authenticateToken, requireSelf, requireRole } from "../lib/auth.js";

const router = Router();

router.get("/users", authenticateToken, requireRole("admin"), async (req, res) => {
  try {
    // On n'utilise plus SELECT * : cela renvoyait le hash du mot de passe.
    const [rows] = await db.query(
      "SELECT id, nom, email, telephone, role, actif, photo_url, type_voiture, plaque, num_permis, identite_verifiee, statut_verification, created_at FROM users"
    );
    res.json(rows);
  } catch (error) { res.status(500).json(error); }
});

router.get("/users/:id", authenticateToken, requireSelf(), async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT id, nom, email, telephone, role, photo_url, type_voiture, plaque, num_permis, identite_verifiee, photo_permis, statut_verification FROM users WHERE id = ?",
      [req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ message: "Utilisateur introuvable." });
    res.json(rows[0]);
  } catch (error) { res.status(500).json(error); }
});

router.put("/users/:id", authenticateToken, requireSelf(), async (req, res) => {
  const { nom, email, telephone, photo_url, type_voiture, plaque, num_permis, photo_permis } = req.body;
  try {
    await db.query(
      "UPDATE users SET nom = ?, email = ?, telephone = ?, photo_url = ?, type_voiture = ?, plaque = ?, num_permis = ?, photo_permis = ? WHERE id = ?",
      [nom, email, telephone, photo_url ?? null, type_voiture ?? null, plaque ?? null, num_permis ?? null, photo_permis ?? null, req.params.id]
    );
    res.json({ message: "Profil mis à jour avec succès." });
  } catch (error) { res.status(500).json(error); }
});

// Réservé à l'admin : sans ce contrôle, n'importe quel utilisateur connecté
// pouvait se promouvoir administrateur (escalade de privilèges).
router.put("/users/:id/role", authenticateToken, requireRole("admin"), async (req, res) => {
  try {
    await db.query("UPDATE users SET role = ? WHERE id = ?", [req.body.role, req.params.id]);
    res.json({ message: "Rôle mis à jour avec succès." });
  } catch (error) { res.status(500).json(error); }
});

router.put("/users/:id/verifier", authenticateToken, requireRole("admin"), async (req, res) => {
  const { statut_verification } = req.body;
  const allowed = ["en_attente", "en_cours", "valide", "refuse"];
  if (!allowed.includes(statut_verification)) return res.status(400).json({ message: "Statut invalide." });
  try {
    const identite_verifiee = statut_verification === "valide" ? 1 : 0;
    await db.query(
      "UPDATE users SET statut_verification = ?, identite_verifiee = ? WHERE id = ?",
      [statut_verification, identite_verifiee, req.params.id]
    );
    res.json({ message: "Statut de vérification mis à jour." });
  } catch (error) { res.status(500).json(error); }
});

router.put("/users/:id/activer", authenticateToken, requireRole("admin"), async (req, res) => {
  try {
    await db.query("UPDATE users SET actif = ? WHERE id = ?", [req.body.actif, req.params.id]);
    res.json({ message: "Statut de l'utilisateur mis à jour." });
  } catch (error) { res.status(500).json(error); }
});

// Était totalement ouvert : n'importe qui pouvait supprimer n'importe quel compte.
router.delete("/users/:id", authenticateToken, requireRole("admin"), async (req, res) => {
  try {
    await db.query("DELETE FROM users WHERE id = ?", [req.params.id]);
    res.json({ message: "Utilisateur supprimé avec succès." });
  } catch (error) { res.status(500).json(error); }
});

export default router;
