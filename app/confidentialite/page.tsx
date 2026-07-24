"use client";

import ParticleBackground from "@/components/ParticleBackground";

const SECTION_STYLE = { marginBottom: 32 };
const H2_STYLE: React.CSSProperties = { color: "#A78BFA", fontSize: "1.1rem", fontWeight: 800, marginBottom: 10, letterSpacing: "-0.3px" };
const P_STYLE: React.CSSProperties = { color: "var(--text-secondary)", lineHeight: 1.7, fontSize: 15, margin: "0 0 10px" };

export default function Confidentialite() {
  return (
    <div style={{ minHeight: "100vh", background: "var(--bg-primary)", fontFamily: "'Inter', sans-serif", overflowX: "hidden" }}>
      <ParticleBackground />
      <div style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none", overflow: "hidden" }}>
        <div style={{ position: "absolute", width: 500, height: 500, top: -150, right: -100, borderRadius: "50%", background: "radial-gradient(circle,#3b82f6 0%,#1e40af 50%,transparent 70%)", filter: "blur(80px)", opacity: 0.12 }} />
      </div>

      {/* Navbar */}
      <nav style={{ position: "sticky", top: 0, zIndex: 50, background: "var(--bg-nav)", backdropFilter: "blur(20px)", borderBottom: "1px solid rgba(59,130,246,0.15)" }}>
        <div style={{ maxWidth: 860, margin: "0 auto", padding: "0 24px", display: "flex", alignItems: "center", justifyContent: "space-between", height: 60 }}>
          <a href="/" style={{ display: "flex", alignItems: "center", gap: 10, textDecoration: "none" }}>
            <div style={{ width: 34, height: 34, borderRadius: 10, background: "linear-gradient(135deg,#7C3AED,#EC4899)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, color: "var(--text-primary)", fontSize: 12 }}>MT</div>
            <span style={{ color: "var(--text-primary)", fontWeight: 800, fontSize: 16 }}>Move Together</span>
          </a>
          <a href="/login" style={{ color: "#A78BFA", textDecoration: "none", fontSize: 14, fontWeight: 600 }}>Connexion →</a>
        </div>
      </nav>

      <div style={{ position: "relative", zIndex: 10, maxWidth: 860, margin: "0 auto", padding: "56px 24px" }}>
        <div style={{ textAlign: "center", marginBottom: 48 }}>
          <h1 style={{ color: "var(--text-primary)", fontSize: "2rem", fontWeight: 900, margin: "0 0 10px", letterSpacing: "-0.5px" }}>Politique de confidentialité</h1>
          <p style={{ color: "rgba(167,139,250,0.6)", fontSize: 14, margin: 0 }}>Dernière mise à jour : {new Date().toLocaleDateString("fr-CA", { year: "numeric", month: "long", day: "numeric" })}</p>
        </div>

        <div style={{ background: "var(--bg-card)", border: "1px solid var(--border-card)", borderRadius: 20, padding: "40px 48px" }}>

          <div style={SECTION_STYLE}>
            <h2 style={H2_STYLE}>1. Données collectées</h2>
            <p style={P_STYLE}>Dans le cadre de l&apos;utilisation de Move Together, nous collectons les informations suivantes :</p>
            <ul style={{ color: "var(--text-secondary)", lineHeight: 1.7, fontSize: 15, paddingLeft: 20 }}>
              <li><strong style={{ color: "var(--text-primary)" }}>Données d&apos;identification :</strong> nom, adresse email, numéro de téléphone, rôle (conducteur/passager)</li>
              <li><strong style={{ color: "var(--text-primary)" }}>Données de trajet :</strong> lieux de départ et destination, date et heure, nombre de places, prix</li>
              <li><strong style={{ color: "var(--text-primary)" }}>Données de réservation :</strong> historique des réservations, statuts</li>
              <li><strong style={{ color: "var(--text-primary)" }}>Messages :</strong> échanges dans le chat entre utilisateurs</li>
              <li><strong style={{ color: "var(--text-primary)" }}>Avis :</strong> notations et commentaires sur les conducteurs</li>
            </ul>
          </div>

          <div style={SECTION_STYLE}>
            <h2 style={H2_STYLE}>2. Finalités du traitement</h2>
            <p style={P_STYLE}>Vos données sont utilisées pour :</p>
            <ul style={{ color: "var(--text-secondary)", lineHeight: 1.7, fontSize: 15, paddingLeft: 20 }}>
              <li>Créer et gérer votre compte utilisateur</li>
              <li>Permettre la mise en relation entre conducteurs et passagers</li>
              <li>Envoyer des notifications par email (confirmation, annulation, réinitialisation)</li>
              <li>Afficher les statistiques de votre activité sur la plateforme</li>
            </ul>
          </div>

          <div style={SECTION_STYLE}>
            <h2 style={H2_STYLE}>3. Conservation des données</h2>
            <p style={P_STYLE}>Vos données personnelles sont conservées aussi longtemps que votre compte est actif. Après suppression de votre compte, vos données sont supprimées dans un délai de 30 jours, à l&apos;exception des données nécessaires à des obligations légales.</p>
          </div>

          <div style={SECTION_STYLE}>
            <h2 style={H2_STYLE}>4. Partage des données</h2>
            <p style={P_STYLE}>Vos données ne sont jamais vendues à des tiers. Elles peuvent être partiellement visibles par d&apos;autres utilisateurs dans le cadre normal de l&apos;utilisation de la plateforme (ex. : votre nom est visible pour les conducteurs/passagers lors d&apos;une réservation).</p>
          </div>

          <div style={SECTION_STYLE}>
            <h2 style={H2_STYLE}>5. Sécurité</h2>
            <p style={P_STYLE}>Les mots de passe sont chiffrés (bcrypt). Les communications sont authentifiées par token JWT. Nous mettons en œuvre des mesures techniques raisonnables pour protéger vos données contre tout accès non autorisé.</p>
          </div>

          <div style={SECTION_STYLE}>
            <h2 style={H2_STYLE}>6. Vos droits (Loi 25 — Québec / LPRPDE)</h2>
            <p style={P_STYLE}>Conformément à la Loi sur la protection des renseignements personnels dans le secteur privé (Loi 25) et à la LPRPDE, vous disposez des droits suivants :</p>
            <ul style={{ color: "var(--text-secondary)", lineHeight: 1.7, fontSize: 15, paddingLeft: 20 }}>
              <li><strong style={{ color: "var(--text-primary)" }}>Accès :</strong> consulter les données que nous détenons sur vous</li>
              <li><strong style={{ color: "var(--text-primary)" }}>Rectification :</strong> corriger des informations inexactes via votre profil</li>
              <li><strong style={{ color: "var(--text-primary)" }}>Suppression :</strong> demander la suppression de votre compte</li>
              <li><strong style={{ color: "var(--text-primary)" }}>Portabilité :</strong> recevoir vos données dans un format structuré</li>
            </ul>
            <p style={{ ...P_STYLE, marginTop: 10 }}>Pour exercer ces droits, contactez-nous à <a href="mailto:support@movetogether.ca" style={{ color: "#A78BFA" }}>support@movetogether.ca</a>.</p>
          </div>

          <div style={SECTION_STYLE}>
            <h2 style={H2_STYLE}>7. Cookies</h2>
            <p style={P_STYLE}>Move Together n&apos;utilise pas de cookies publicitaires. Les informations de session sont stockées localement dans votre navigateur (localStorage) pour maintenir votre connexion.</p>
          </div>

          <div style={SECTION_STYLE}>
            <h2 style={H2_STYLE}>8. Contact</h2>
            <p style={P_STYLE}>Pour toute question relative à votre vie privée : <a href="mailto:support@movetogether.ca" style={{ color: "#A78BFA" }}>support@movetogether.ca</a></p>
          </div>

        </div>

        <div style={{ textAlign: "center", marginTop: 32, display: "flex", justifyContent: "center", gap: 24 }}>
          <a href="/cgu" style={{ color: "rgba(167,139,250,0.6)", fontSize: 13, textDecoration: "none" }}>Conditions d&apos;utilisation</a>
          <a href="/" style={{ color: "rgba(167,139,250,0.6)", fontSize: 13, textDecoration: "none" }}>Accueil</a>
        </div>
      </div>
    </div>
  );
}
