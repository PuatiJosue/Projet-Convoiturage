import jwt from "jsonwebtoken";

export const JWT_SECRET = process.env.JWT_SECRET || "fallback_secret_change_me";

export function authenticateToken(req, res, next) {
  const token = req.headers["authorization"]?.split(" ")[1];
  if (!token) return res.status(401).json({ message: "Accès non autorisé." });
  jwt.verify(token, JWT_SECRET, (err, payload) => {
    if (err) return res.status(403).json({ message: "Token invalide ou expiré." });
    req.user = payload;
    next();
  });
}

/**
 * N'autorise que le propriétaire de la ressource (ou un admin).
 * Empêche de lire/modifier les données d'autrui en changeant l'ID dans l'URL (IDOR).
 * À utiliser APRÈS authenticateToken.
 */
export function requireSelf(param = "id") {
  return (req, res, next) => {
    if (req.user?.role === "admin") return next();
    if (Number(req.user?.id) === Number(req.params[param])) return next();
    return res.status(403).json({ message: "Accès interdit." });
  };
}

/** N'autorise que les rôles listés. À utiliser APRÈS authenticateToken. */
export function requireRole(...roles) {
  return (req, res, next) => {
    if (roles.includes(req.user?.role)) return next();
    return res.status(403).json({ message: "Accès interdit." });
  };
}
