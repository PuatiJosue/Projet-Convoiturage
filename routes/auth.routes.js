import { Router } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import db from "../lib/db.js";
import { JWT_SECRET, authenticateToken } from "../lib/auth.js";
import { limiterAuth } from "../lib/rateLimiter.js";
import { sendEmail, emailWelcome, emailResetPassword } from "../lib/email.js";

const router = Router();

const PASS_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[^A-Za-z0-9]).{8,}$/;

router.post("/register", limiterAuth, async (req, res) => {
  const { nom, email: rawEmail, mot_de_passe, telephone, role } = req.body;
  const email = rawEmail?.trim().toLowerCase();
  if (!PASS_REGEX.test(mot_de_passe)) {
    return res.status(400).json({ message: "Le mot de passe doit contenir au moins 8 caractères, une majuscule, une minuscule, un chiffre et un caractère spécial." });
  }
  try {
    const hash = await bcrypt.hash(mot_de_passe, 10);
    const [result] = await db.query(
      "INSERT INTO users (nom, email, mot_de_passe, telephone, role) VALUES (?, ?, ?, ?, ?)",
      [nom, email, hash, telephone, role]
    );
    const [rows] = await db.query("SELECT id, nom, email, role, telephone FROM users WHERE id = ?", [result.insertId]);
    const { id, nom: userNom, email: userEmail, role: userRole, telephone: userTel } = rows[0];
    const token = jwt.sign({ id, role: userRole }, JWT_SECRET, { expiresIn: "7d" });
    sendEmail(email, "Bienvenue sur Move Together !", emailWelcome(nom));
    res.json({ user: { id, nom: userNom, email: userEmail, role: userRole, telephone: userTel }, token });
  } catch (error) {
    res.status(500).json(error);
  }
});

router.post("/login", limiterAuth, async (req, res) => {
  const { email: rawEmail, mot_de_passe } = req.body;
  const email = rawEmail?.trim().toLowerCase();
  try {
    const [rows] = await db.query("SELECT * FROM users WHERE email = ?", [email]);
    if (rows.length === 0) return res.status(401).json({ message: "Email ou mot de passe incorrect." });
    if (rows[0].actif === 0) return res.status(403).json({ message: "Votre compte a été désactivé. Contactez l'administrateur." });
    const valide = await bcrypt.compare(mot_de_passe, rows[0].mot_de_passe);
    if (!valide) return res.status(401).json({ message: "Email ou mot de passe incorrect." });
    const { id, nom, email: userEmail, role, telephone, photo_url, type_voiture, plaque, num_permis, identite_verifiee, photo_permis, statut_verification } = rows[0];
    const token = jwt.sign({ id, role }, JWT_SECRET, { expiresIn: "7d" });
    res.json({ user: { id, nom, email: userEmail, role, telephone, photo_url, type_voiture, plaque, num_permis, identite_verifiee, photo_permis, statut_verification }, token });
  } catch (error) {
    res.status(500).json(error);
  }
});

router.post("/forgot-password", limiterAuth, async (req, res) => {
  const { email } = req.body;
  try {
    const [rows] = await db.query("SELECT id, nom FROM users WHERE email = ?", [email]);
    if (rows.length === 0) return res.json({ message: "Si cet email existe, un lien a été envoyé." });
    const token = jwt.sign({ id: rows[0].id }, JWT_SECRET, { expiresIn: "1h" });
    const resetUrl = `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/reset-password?token=${token}`;
    await sendEmail(email, "Réinitialisation de mot de passe — Move Together", emailResetPassword(rows[0].nom, resetUrl));
    res.json({ message: "Si cet email existe, un lien a été envoyé." });
  } catch (error) {
    res.status(500).json(error);
  }
});

router.post("/reset-password", limiterAuth, async (req, res) => {
  const { token, nouveau_mot_de_passe } = req.body;
  if (!PASS_REGEX.test(nouveau_mot_de_passe)) {
    return res.status(400).json({ message: "Le mot de passe doit contenir au moins 8 caractères, une majuscule, une minuscule, un chiffre et un caractère spécial." });
  }
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    const hash = await bcrypt.hash(nouveau_mot_de_passe, 10);
    await db.query("UPDATE users SET mot_de_passe = ? WHERE id = ?", [hash, payload.id]);
    res.json({ message: "Mot de passe réinitialisé avec succès." });
  } catch {
    res.status(400).json({ message: "Lien invalide ou expiré." });
  }
});

router.put("/users/:id/password", authenticateToken, async (req, res) => {
  const { id } = req.params;
  const { ancien_mot_de_passe, nouveau_mot_de_passe } = req.body;
  if (!PASS_REGEX.test(nouveau_mot_de_passe)) {
    return res.status(400).json({ message: "Le nouveau mot de passe ne respecte pas les critères de sécurité." });
  }
  try {
    const [rows] = await db.query("SELECT mot_de_passe FROM users WHERE id = ?", [id]);
    if (rows.length === 0) return res.status(404).json({ message: "Utilisateur introuvable." });
    const valide = await bcrypt.compare(ancien_mot_de_passe, rows[0].mot_de_passe);
    if (!valide) return res.status(401).json({ message: "Mot de passe actuel incorrect." });
    const hash = await bcrypt.hash(nouveau_mot_de_passe, 10);
    await db.query("UPDATE users SET mot_de_passe = ? WHERE id = ?", [hash, id]);
    res.json({ message: "Mot de passe modifié avec succès." });
  } catch (error) {
    res.status(500).json(error);
  }
});

export default router;
