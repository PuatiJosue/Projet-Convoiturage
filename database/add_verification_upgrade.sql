-- Migration : photo du permis de conduire + statut de vérification 3 états
ALTER TABLE users
  ADD COLUMN photo_permis MEDIUMTEXT DEFAULT NULL,
  ADD COLUMN statut_verification ENUM('en_attente','en_cours','valide','refuse') NOT NULL DEFAULT 'en_attente';
