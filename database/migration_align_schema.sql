-- =====================================================================
-- Migration : aligner la base sur database/schema.sql et sur le code
-- =====================================================================
-- Contexte : la base Docker avait été initialisée depuis un ancien backup
-- XAMPP. Elle utilisait encore `date_creation` / `date_reservation` alors
-- que le code et schema.sql utilisent `created_at`. Résultat : les routes
-- admin (/users, /reservations, /stats/admin/monthly, /admin/notifications)
-- renvoyaient toutes une erreur 500 "Unknown column 'created_at'".
--
-- L'ENUM `reservations.statut` utilisait aussi 'en_attente' (underscore) et
-- ne contenait pas 'annulé', alors que le code attend 'en attente' (espace).
--
-- ATTENTION : `users.statut_verification` garde volontairement ses valeurs
-- avec underscore ('en_attente','en_cours','valide','refuse') — c'est une
-- colonne DIFFÉRENTE, ne pas la modifier.
--
-- Idempotent : non. À n'exécuter qu'une seule fois par base.
-- =====================================================================

-- --- 1. Colonnes de date : convention created_at -----------------------
ALTER TABLE users
  CHANGE COLUMN date_creation created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP;

ALTER TABLE trips
  CHANGE COLUMN date_creation created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP;

ALTER TABLE reservations
  CHANGE COLUMN date_reservation created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- --- 2. ENUM statut : 'en_attente' -> 'en attente' + ajout de 'annulé' --
-- On élargit d'abord l'ENUM pour accueillir les deux graphies, on convertit
-- les lignes existantes, puis on referme sur les valeurs finales.
ALTER TABLE reservations MODIFY COLUMN statut
  ENUM('en_attente','en attente','confirmé','refusé','annulé')
  NOT NULL DEFAULT 'en_attente';

UPDATE reservations SET statut = 'en attente' WHERE statut = 'en_attente';

ALTER TABLE reservations MODIFY COLUMN statut
  ENUM('en attente','confirmé','refusé','annulé')
  NOT NULL DEFAULT 'en attente';
