import { Router } from "express";
import db from "../lib/db.js";
import { authenticateToken, requireSelf, requireRole } from "../lib/auth.js";

const router = Router();

router.get("/notifications/:id", authenticateToken, requireSelf(), async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT * FROM notifications WHERE user_id = ? ORDER BY date_notification DESC",
      [req.params.id]
    );
    res.json(rows);
  } catch (error) { res.status(500).json(error); }
});

router.put("/notifications/:id/lire", authenticateToken, requireSelf(), async (req, res) => {
  try {
    await db.query("UPDATE notifications SET lu = TRUE WHERE user_id = ?", [req.params.id]);
    res.json({ message: "Notifications marquées comme lues." });
  } catch (error) { res.status(500).json(error); }
});

router.get("/admin/notifications", authenticateToken, requireRole("admin"), async (req, res) => {
  try {
    const [drivers] = await db.query(`
      SELECT id, nom, email, created_at FROM users
      WHERE role = 'conducteur' AND created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)
      ORDER BY created_at DESC`);
    const [payments] = await db.query(`
      SELECT p.id, p.montant, p.created_at, u.nom AS passager, t.lieu_depart, t.destination
      FROM paiements p JOIN users u ON p.passager_id = u.id JOIN trips t ON p.trip_id = t.id
      WHERE p.created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY) ORDER BY p.created_at DESC`);
    const [pending] = await db.query(`
      SELECT id, nom, created_at FROM users
      WHERE role = 'conducteur' AND statut_verification = 'en_attente'
      ORDER BY created_at DESC`);
    const notifs = [
      ...drivers.map(d => ({ id: `driver-${d.id}`,  type: "driver",       message: "Nouveau conducteur inscrit",       detail: `${d.nom} — ${d.email}`,                          created_at: d.created_at })),
      ...payments.map(p => ({ id: `payment-${p.id}`, type: "payment",      message: `Paiement reçu — ${p.montant} $`,  detail: `${p.passager} · ${p.lieu_depart} → ${p.destination}`, created_at: p.created_at })),
      ...pending.map(p =>  ({ id: `verif-${p.id}`,   type: "verification", message: "Vérification en attente",          detail: p.nom,                                            created_at: p.created_at })),
    ].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    res.json(notifs);
  } catch (error) { res.status(500).json(error); }
});

// Conversation privée : la table `messages` identifie les participants par leur NOM,
// alors que le token ne contient que l'id. On récupère donc le nom de l'utilisateur
// connecté pour vérifier qu'il fait bien partie des deux interlocuteurs.
router.get("/messages/:userA/:userB", authenticateToken, async (req, res) => {
  const { userA, userB } = req.params;
  try {
    const [me] = await db.query("SELECT nom FROM users WHERE id = ?", [req.user.id]);
    if (me.length === 0) return res.status(403).json({ message: "Accès interdit." });
    const monNom = me[0].nom;
    if (req.user.role !== "admin" && monNom !== userA && monNom !== userB) {
      return res.status(403).json({ message: "Accès interdit." });
    }
    const [rows] = await db.query(
      "SELECT * FROM messages WHERE (sender = ? AND receiver = ?) OR (sender = ? AND receiver = ?) ORDER BY date_envoi ASC",
      [userA, userB, userB, userA]
    );
    res.json(rows);
  } catch (error) { res.status(500).json(error); }
});

export default router;
