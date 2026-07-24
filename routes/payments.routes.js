import { Router } from "express";
import db from "../lib/db.js";
import { stripe } from "../lib/stripe.js";
import { authenticateToken, requireSelf, requireRole } from "../lib/auth.js";
import { sendEmail, emailReservationCreee } from "../lib/email.js";

const router = Router();

router.post("/create-checkout-session", authenticateToken, async (req, res) => {
  const { trip_id, passager_id, success_url, cancel_url } = req.body;
  try {
    const [trips] = await db.query("SELECT lieu_depart, destination, prix FROM trips WHERE id = ?", [trip_id]);
    if (!trips.length) return res.status(404).json({ message: "Trajet introuvable." });
    const trip = trips[0];
    const prix = trip.prix > 0 ? trip.prix : 1;
    const [passagers] = await db.query("SELECT email FROM users WHERE id = ?", [passager_id]);
    const session = await stripe.checkout.sessions.create({
      customer_email: passagers[0]?.email,
      payment_method_types: ["card"],
      line_items: [{
        price_data: {
          currency: "cad",
          product_data: { name: `Trajet ${trip.lieu_depart} → ${trip.destination}`, description: "Move Together — Covoiturage" },
          unit_amount: Math.round(prix * 100),
        },
        quantity: 1,
      }],
      mode: "payment",
      success_url: `${success_url}?session_id={CHECKOUT_SESSION_ID}&trip_id=${trip_id}&passager_id=${passager_id}`,
      cancel_url,
      invoice_creation: { enabled: true },
      metadata: { trip_id: String(trip_id), passager_id: String(passager_id) },
    });
    res.json({ url: session.url });
  } catch (error) { res.status(500).json({ message: error.message }); }
});

router.post("/confirm-payment", authenticateToken, async (req, res) => {
  const { session_id, trip_id } = req.body;
  // On ignore le passager_id envoyé par le client : on prend celui du token.
  const passager_id = req.user.id;
  try {
    const session = await stripe.checkout.sessions.retrieve(session_id);
    if (session.payment_status !== "paid") return res.status(400).json({ message: "Paiement non confirmé." });
    const [existing] = await db.query("SELECT id FROM reservations WHERE trip_id = ? AND passager_id = ?", [trip_id, passager_id]);
    if (existing.length) return res.json({ message: "Réservation déjà existante." });
    const [trips] = await db.query("SELECT places_disponibles, lieu_depart, destination, date_depart FROM trips WHERE id = ?", [trip_id]);
    if (!trips.length || trips[0].places_disponibles <= 0) return res.status(400).json({ message: "Plus de places disponibles." });
    await db.query("INSERT INTO reservations (trip_id, passager_id, statut) VALUES (?, ?, 'en attente')", [trip_id, passager_id]);
    await db.query("UPDATE trips SET places_disponibles = places_disponibles - 1 WHERE id = ?", [trip_id]);
    const montant = (session.amount_total ?? 0) / 100;
    await db.query(
      "INSERT INTO paiements (passager_id, trip_id, stripe_session_id, montant, statut) VALUES (?, ?, ?, ?, 'payé')",
      [passager_id, trip_id, session_id, montant]
    );
    const [passagers] = await db.query("SELECT nom, email FROM users WHERE id = ?", [passager_id]);
    if (passagers.length) {
      const p = passagers[0];
      await db.query("INSERT INTO notifications (user_id, message) VALUES (?, ?)", [
        passager_id,
        `Réservation confirmée pour ${trips[0].lieu_depart} → ${trips[0].destination}. Paiement reçu.`
      ]);
      sendEmail(p.email, "Réservation confirmée — Move Together",
        emailReservationCreee(p.nom, trips[0].lieu_depart, trips[0].destination, trips[0].date_depart));
    }
    res.json({ message: "Réservation créée avec succès !" });
  } catch (error) { res.status(500).json({ message: error.message }); }
});

router.get("/paiements/passager/:id", authenticateToken, requireSelf(), async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT p.id, p.montant, p.statut, p.stripe_session_id, p.created_at,
        t.lieu_depart, t.destination, t.date_depart
      FROM paiements p JOIN trips t ON p.trip_id = t.id
      WHERE p.passager_id = ? ORDER BY p.created_at DESC
    `, [req.params.id]);
    res.json(rows);
  } catch (error) { res.status(500).json(error); }
});

router.get("/paiements/admin", authenticateToken, requireRole("admin"), async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT p.id, p.montant, p.statut, p.stripe_session_id, p.created_at,
        u.nom AS passager, u.email AS passager_email, t.lieu_depart, t.destination
      FROM paiements p JOIN users u ON p.passager_id = u.id JOIN trips t ON p.trip_id = t.id
      ORDER BY p.created_at DESC
    `);
    res.json(rows);
  } catch (error) { res.status(500).json(error); }
});

export default router;
