import Stripe from "stripe";

if (!process.env.STRIPE_SECRET_KEY) {
  console.warn("[stripe] STRIPE_SECRET_KEY manquant — les paiements échoueront tant que la clé n'est pas définie.");
}

// On fournit un placeholder si la clé est absente pour éviter que le constructeur
// Stripe ne lève une exception au chargement du module (ce qui ferait crasher tout
// le serveur). Les appels API échoueront alors proprement, capturés par les try/catch.
export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "sk_test_placeholder");
