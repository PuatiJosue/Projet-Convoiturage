/**
 * Initialise une base MySQL distante (TiDB Cloud, Aiven, Railway…) :
 * crée la base si besoin, applique database/schema.sql, puis liste les
 * tables obtenues pour vérification.
 *
 * Utilisation :
 *   1. Créer un fichier .env.tidb (ignoré par git) contenant :
 *        REMOTE_DB_URL=mysql://user:motdepasse@hote:4000/test
 *   2. node scripts/init-remote-db.js
 *
 * Le script se connecte SANS sélectionner de base, crée `covoiturage_db`,
 * puis y applique le schéma. Il est réexécutable sans risque : schema.sql
 * utilise CREATE TABLE IF NOT EXISTS.
 */

import mysql from "mysql2/promise";
import dotenv from "dotenv";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

dotenv.config({ path: [".env.tidb"] });

const url = process.env.REMOTE_DB_URL;
if (!url) {
  console.error("REMOTE_DB_URL manquant. Créez .env.tidb (voir l'en-tête de ce fichier).");
  process.exit(1);
}

const DB_NAME = process.env.REMOTE_DB_NAME || "covoiturage_db";
const racine = join(dirname(fileURLToPath(import.meta.url)), "..");

const parsed = new URL(url);

const connexion = await mysql.createConnection({
  host: parsed.hostname,
  port: Number(parsed.port || 3306),
  user: decodeURIComponent(parsed.username),
  password: decodeURIComponent(parsed.password),
  // Les fournisseurs infogérés imposent TLS.
  ssl: { minVersion: "TLSv1.2", rejectUnauthorized: true },
  multipleStatements: true,
});

console.log(`Connecté à ${parsed.hostname}:${parsed.port || 3306}`);

await connexion.query(`CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\``);
console.log(`Base « ${DB_NAME} » prête.`);

await connexion.changeUser({ database: DB_NAME });

const schema = readFileSync(join(racine, "database", "schema.sql"), "utf8");
await connexion.query(schema);
console.log("Schéma appliqué.");

const [tables] = await connexion.query("SHOW TABLES");
const noms = tables.map((t) => Object.values(t)[0]);
console.log(`\n${noms.length} tables créées :`);
for (const nom of noms) {
  const [[{ n }]] = await connexion.query(`SELECT COUNT(*) AS n FROM \`${nom}\``);
  console.log(`  - ${nom} (${n} lignes)`);
}

await connexion.end();
console.log("\nTerminé.");
