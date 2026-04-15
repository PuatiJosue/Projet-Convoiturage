import Link from "next/link";

export default function Help() {
  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center">
      <div className="bg-gray-900 p-10 rounded-xl w-[600px] shadow-2xl">
        <h2 className="text-3xl font-bold mb-6 text-center">
          Centre aide
        </h2>

        <p className="mb-4 text-gray-300">
          Bienvenue sur Move Together.
        </p>

        <p className="mb-4 text-gray-400">
          Pour creer un compte cliquez sur Inscription.
          Pour acceder a votre compte cliquez sur Connexion.
          En cas de probleme contactez le support.
        </p>

        <div className="text-center mt-6">
          <Link
            href="/"
            className="border border-white px-6 py-2 rounded hover:bg-white hover:text-black transition"
          >
            Retour accueil
          </Link>
        </div>
      </div>
    </div>
  );
}