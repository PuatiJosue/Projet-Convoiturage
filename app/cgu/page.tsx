"use client";

import ParticleBackground from "@/components/ParticleBackground";

const SECTION_STYLE = { marginBottom: 32 };
const H2_STYLE: React.CSSProperties = { color: "#A78BFA", fontSize: "1.1rem", fontWeight: 800, marginBottom: 10, letterSpacing: "-0.3px" };
const P_STYLE: React.CSSProperties = { color: "var(--text-secondary)", lineHeight: 1.7, fontSize: 15, margin: "0 0 10px" };

export default function CGU() {
  return (
    <div style={{ minHeight: "100vh", background: "var(--bg-primary)", fontFamily: "'Inter', sans-serif", overflowX: "hidden" }}>
      <ParticleBackground />
      <div style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none", overflow: "hidden" }}>
        <div style={{ position: "absolute", width: 500, height: 500, top: -150, left: -100, borderRadius: "50%", background: "radial-gradient(circle,#7C3AED 0%,#4F46E5 50%,transparent 70%)", filter: "blur(80px)", opacity: 0.12 }} />
      </div>

      {/* Navbar */}
      <nav style={{ position: "sticky", top: 0, zIndex: 50, background: "var(--bg-nav)", backdropFilter: "blur(20px)", borderBottom: "1px solid rgba(124,58,237,0.15)" }}>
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
          <h1 style={{ color: "var(--text-primary)", fontSize: "2rem", fontWeight: 900, margin: "0 0 10px", letterSpacing: "-0.5px" }}>Conditions Générales d&apos;Utilisation</h1>
          <p style={{ color: "rgba(167,139,250,0.6)", fontSize: 14, margin: 0 }}>Dernière mise à jour : {new Date().toLocaleDateString("fr-CA", { year: "numeric", month: "long", day: "numeric" })}</p>
        </div>

        <div style={{ background: "var(--bg-card)", border: "1px solid var(--border-card)", borderRadius: 20, padding: "40px 48px" }}>

          <div style={SECTION_STYLE}>
            <h2 style={H2_STYLE}>1. Présentation de la plateforme</h2>
            <p style={P_STYLE}>Move Together est une plateforme de covoiturage permettant à des conducteurs et des passagers de se mettre en relation pour partager des trajets au Canada. Elle est exploitée à titre de projet académique.</p>
          </div>

          <div style={SECTION_STYLE}>
            <h2 style={H2_STYLE}>2. Acceptation des conditions</h2>
            <p style={P_STYLE}>En accédant à la plateforme Move Together et en créant un compte, vous acceptez sans réserve les présentes conditions générales d&apos;utilisation. Si vous n&apos;acceptez pas ces conditions, veuillez ne pas utiliser la plateforme.</p>
          </div>

          <div style={SECTION_STYLE}>
            <h2 style={H2_STYLE}>3. Inscription et compte utilisateur</h2>
            <p style={P_STYLE}>L&apos;inscription est gratuite. Vous devez fournir des informations exactes et à jour lors de votre inscription. Vous êtes responsable de la confidentialité de vos identifiants de connexion. Tout accès à votre compte avec vos identifiants est présumé vous être attribuable.</p>
          </div>

          <div style={SECTION_STYLE}>
            <h2 style={H2_STYLE}>4. Utilisation du service</h2>
            <p style={P_STYLE}>La plateforme est réservée aux personnes physiques majeures. Les utilisateurs s&apos;engagent à :</p>
            <ul style={{ color: "var(--text-secondary)", lineHeight: 1.7, fontSize: 15, paddingLeft: 20 }}>
              <li>Fournir des informations de trajet exactes (lieu, heure, prix)</li>
              <li>Respecter leurs engagements de covoiturage</li>
              <li>Adopter un comportement respectueux envers les autres utilisateurs</li>
              <li>Ne pas utiliser la plateforme à des fins illicites</li>
            </ul>
          </div>

          <div style={SECTION_STYLE}>
            <h2 style={H2_STYLE}>5. Prix et paiement</h2>
            <p style={P_STYLE}>Le prix indiqué par le conducteur représente le partage de frais. Move Together ne perçoit aucune commission et n&apos;intervient pas dans les transactions financières entre utilisateurs.</p>
          </div>

          <div style={SECTION_STYLE}>
            <h2 style={H2_STYLE}>6. Annulation</h2>
            <p style={P_STYLE}>Un passager peut annuler sa réservation depuis son espace personnel. Un conducteur peut annuler un trajet, auquel cas tous les passagers réservés en seront notifiés automatiquement par email et notification.</p>
          </div>

          <div style={SECTION_STYLE}>
            <h2 style={H2_STYLE}>7. Responsabilité</h2>
            <p style={P_STYLE}>Move Together agit en tant qu&apos;intermédiaire et ne peut être tenu responsable des accidents, litiges ou pertes survenant lors d&apos;un covoiturage. Chaque utilisateur est responsable des conséquences de ses actes sur la plateforme.</p>
          </div>

          <div style={SECTION_STYLE}>
            <h2 style={H2_STYLE}>8. Suspension de compte</h2>
            <p style={P_STYLE}>Move Together se réserve le droit de suspendre ou supprimer un compte en cas de non-respect des présentes conditions, de comportement abusif ou d&apos;utilisation frauduleuse de la plateforme.</p>
          </div>

          <div style={SECTION_STYLE}>
            <h2 style={H2_STYLE}>9. Modification des conditions</h2>
            <p style={P_STYLE}>Move Together peut modifier les présentes conditions à tout moment. Les utilisateurs seront informés des changements importants par email. L&apos;utilisation continue de la plateforme après modification vaut acceptation des nouvelles conditions.</p>
          </div>

          <div style={SECTION_STYLE}>
            <h2 style={H2_STYLE}>10. Contact</h2>
            <p style={P_STYLE}>Pour toute question relative aux présentes conditions, vous pouvez nous contacter à l&apos;adresse : <a href="mailto:support@movetogether.ca" style={{ color: "#A78BFA" }}>support@movetogether.ca</a></p>
          </div>

        </div>

        <div style={{ textAlign: "center", marginTop: 32, display: "flex", justifyContent: "center", gap: 24 }}>
          <a href="/confidentialite" style={{ color: "rgba(167,139,250,0.6)", fontSize: 13, textDecoration: "none" }}>Politique de confidentialité</a>
          <a href="/" style={{ color: "rgba(167,139,250,0.6)", fontSize: 13, textDecoration: "none" }}>Accueil</a>
        </div>
      </div>
    </div>
  );
}
