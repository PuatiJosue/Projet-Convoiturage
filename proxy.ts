import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const ROLE_ROUTES: Record<string, string[]> = {
  "/dashboard-admin":    ["admin"],
  "/stats":              ["admin", "conducteur"],
  "/dashboard-driver":   ["conducteur"],
  "/mes-trajets":        ["conducteur"],
  "/publier":            ["conducteur"],
  "/reservations":       ["conducteur"],
  "/demandes":           ["conducteur"],
  "/dashboard-passenger":["passager"],
  "/mes-reservations":   ["passager"],
  "/demandes-passager":  ["passager"],
  "/stats/passager":     ["passager"],
  "/noter":              ["passager"],
  "/paiement-succes":    ["passager"],
  "/profil":             ["admin", "conducteur", "passager"],
  "/chat":               ["admin", "conducteur", "passager"],
  "/historique":         ["admin", "conducteur", "passager"],
  "/search":             ["admin", "conducteur", "passager"],
};

const GUEST_ONLY = ["/login", "/register"];

function dashboardFor(role: string) {
  if (role === "admin")      return "/dashboard-admin";
  if (role === "conducteur") return "/dashboard-driver";
  return "/dashboard-passenger";
}

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const role = req.cookies.get("mt_role")?.value ?? "";

  // Utilisateur déjà connecté → pas besoin de revoir login/register
  if (GUEST_ONLY.some((r) => pathname.startsWith(r)) && role) {
    return NextResponse.redirect(new URL(dashboardFor(role), req.url));
  }

  // Vérification des routes protégées.
  // On sélectionne la route la PLUS spécifique qui correspond (ex: /stats/passager
  // doit l'emporter sur /stats), sinon /stats intercepterait /stats/passager.
  const matched = Object.entries(ROLE_ROUTES)
    .filter(([route]) => pathname === route || pathname.startsWith(route + "/"))
    .sort((a, b) => b[0].length - a[0].length)[0];

  if (matched) {
    const [, allowed] = matched;
    if (!role) {
      return NextResponse.redirect(new URL("/login", req.url));
    }
    if (!allowed.includes(role)) {
      return NextResponse.redirect(new URL(dashboardFor(role), req.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard-admin/:path*",
    "/dashboard-driver/:path*",
    "/dashboard-passenger/:path*",
    "/mes-trajets/:path*",
    "/mes-reservations/:path*",
    "/profil/:path*",
    "/chat/:path*",
    "/historique/:path*",
    "/publier/:path*",
    "/reservations/:path*",
    "/demandes/:path*",
    "/demandes-passager/:path*",
    "/stats/:path*",
    "/noter/:path*",
    "/paiement-succes/:path*",
    "/search/:path*",
    "/login",
    "/register",
  ],
};
