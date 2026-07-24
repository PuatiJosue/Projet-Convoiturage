import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: "smtp-mail.outlook.com",
  port: 587,
  secure: false,
  auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
  tls: { ciphers: "SSLv3" },
});

export async function sendEmail(to, subject, html) {
  try {
    await transporter.sendMail({ from: process.env.EMAIL_FROM, to, subject, html });
  } catch (err) {
    console.error("Erreur envoi email :", err.message);
  }
}

const YEAR = new Date().getFullYear();
const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

function shell(subtitle, body) {
  return `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;background:#0a0e27;color:#fff;border-radius:12px;overflow:hidden;">
      <div style="background:linear-gradient(135deg,#3b82f6,#a855f7);padding:32px;text-align:center;">
        <h1 style="margin:0;font-size:28px;letter-spacing:-0.5px;">Move Together</h1>
        <p style="margin:8px 0 0;opacity:0.85;">${subtitle}</p>
      </div>
      <div style="padding:32px;">${body}
        <p style="color:rgba(255,255,255,0.45);font-size:12px;text-align:center;margin-top:32px;">&copy; ${YEAR} Move Together — Tous droits réservés</p>
      </div>
    </div>`;
}

function tripBlock(depart, destination, extra = "") {
  return `
    <div style="background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.1);border-radius:10px;padding:20px;margin:20px 0;">
      <p style="margin:6px 0;font-size:15px;"><strong style="color:#60a5fa;">Départ :</strong> ${depart}</p>
      <p style="margin:6px 0;font-size:15px;"><strong style="color:#60a5fa;">Destination :</strong> ${destination}</p>
      ${extra}
    </div>`;
}

export function emailWelcome(nom) {
  return shell("Votre partenaire de covoiturage", `
    <h2 style="color:#60a5fa;margin-top:0;">Bienvenue, ${nom} !</h2>
    <p style="color:rgba(255,255,255,0.75);line-height:1.6;">Votre compte Move Together a été créé avec succès. Vous pouvez dès maintenant rechercher des trajets, faire des réservations ou publier vos propres trajets.</p>
    <div style="text-align:center;margin:28px 0;">
      <a href="${APP_URL}" style="background:linear-gradient(135deg,#3b82f6,#1e40af);color:#fff;text-decoration:none;padding:14px 32px;border-radius:10px;font-weight:600;font-size:15px;">Accéder à la plateforme</a>
    </div>`);
}

export function emailReservationCreee(nomPassager, depart, destination, dateDepart) {
  const dateFormatee = new Date(dateDepart).toLocaleDateString("fr-CA", { weekday: "long", year: "numeric", month: "long", day: "numeric" });
  return shell("Confirmation de demande", `
    <h2 style="color:#60a5fa;margin-top:0;">Réservation soumise, ${nomPassager} !</h2>
    <p style="color:rgba(255,255,255,0.75);line-height:1.6;">Votre demande est en attente de confirmation par le conducteur.</p>
    ${tripBlock(depart, destination, `<p style="margin:6px 0;font-size:15px;"><strong style="color:#60a5fa;">Date :</strong> ${dateFormatee}</p>`)}`);
}

export function emailStatutReservation(nomPassager, depart, destination, statut) {
  const confirme = statut === "confirmé";
  const couleur  = confirme ? "#10b981" : "#ef4444";
  const titre    = confirme ? "Réservation confirmée !" : "Réservation refusée";
  const msg      = confirme
    ? "Bonne nouvelle ! Le conducteur a accepté votre réservation. Bon voyage !"
    : "Le conducteur n'a pas pu accepter votre réservation. N'hésitez pas à chercher un autre trajet.";
  return shell("Mise à jour de votre réservation", `
    <h2 style="color:${couleur};margin-top:0;">${titre}</h2>
    <p style="color:rgba(255,255,255,0.75);line-height:1.6;">Bonjour ${nomPassager},<br/><br/>${msg}</p>
    ${tripBlock(depart, destination, `<p style="margin:6px 0;font-size:15px;"><strong style="color:${couleur};">Statut :</strong> ${statut.charAt(0).toUpperCase() + statut.slice(1)}</p>`)}`);
}

export function emailResetPassword(nom, resetUrl) {
  return shell("Réinitialisation de mot de passe", `
    <h2 style="color:#60a5fa;margin-top:0;">Bonjour, ${nom}</h2>
    <p style="color:rgba(255,255,255,0.75);line-height:1.6;">Vous avez demandé la réinitialisation de votre mot de passe. Ce lien expire dans 1 heure.</p>
    <div style="text-align:center;margin:28px 0;">
      <a href="${resetUrl}" style="background:linear-gradient(135deg,#3b82f6,#1e40af);color:#fff;text-decoration:none;padding:14px 32px;border-radius:10px;font-weight:600;font-size:15px;">Réinitialiser mon mot de passe</a>
    </div>
    <p style="color:rgba(255,255,255,0.45);font-size:12px;">Si vous n'avez pas fait cette demande, ignorez cet email.</p>`);
}

export function emailAnnulationTrajet(nomPassager, depart, destination) {
  return `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;background:#0a0e27;color:#fff;border-radius:12px;overflow:hidden;">
      <div style="background:linear-gradient(135deg,#ef4444,#b91c1c);padding:32px;text-align:center;">
        <h1 style="margin:0;font-size:28px;">Move Together</h1>
        <p style="margin:8px 0 0;opacity:0.85;">Annulation de trajet</p>
      </div>
      <div style="padding:32px;">
        <h2 style="color:#fca5a5;margin-top:0;">Trajet annulé, ${nomPassager}</h2>
        <p style="color:rgba(255,255,255,0.75);line-height:1.6;">Le conducteur a annulé le trajet suivant. Votre réservation a été automatiquement supprimée.</p>
        <div style="background:rgba(255,255,255,0.05);border:1px solid rgba(239,68,68,0.3);border-radius:10px;padding:20px;margin:20px 0;">
          <p style="margin:6px 0;font-size:15px;"><strong style="color:#60a5fa;">Départ :</strong> ${depart}</p>
          <p style="margin:6px 0;font-size:15px;"><strong style="color:#60a5fa;">Destination :</strong> ${destination}</p>
        </div>
        <p style="color:rgba(255,255,255,0.45);font-size:12px;text-align:center;margin-top:32px;">&copy; ${YEAR} Move Together — Tous droits réservés</p>
      </div>
    </div>`;
}
