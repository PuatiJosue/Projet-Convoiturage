import mysql from "mysql2/promise";
import dotenv from "dotenv";

// Charge .env.local en priorité (variables DB, ALLOWED_ORIGINS, PORT…) puis .env.
// dotenv ne lit pas .env.local par défaut : sans ça le backend retombait sur les
// valeurs codées en dur ci-dessous. Le premier fichier gagne pour les clés communes.
dotenv.config({ path: [".env.local", ".env"] });

const db = mysql.createPool(
  process.env.DATABASE_URL
    ? {
        uri: process.env.DATABASE_URL,
        waitForConnections: true,
        connectionLimit: 10,
        ssl: { rejectUnauthorized: false },
      }
    : {
        host:     process.env.DB_HOST     || "127.0.0.1",
        user:     process.env.DB_USER     || "appuser",
        password: process.env.DB_PASSWORD || "1234",
        database: process.env.DB_NAME     || "covoiturage_db",
        port:     parseInt(process.env.DB_PORT || "3306"),
        waitForConnections: true,
        connectionLimit: 10,
      }
);

export default db;
