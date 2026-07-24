-- Migration : ajout des champs profil conducteur
ALTER TABLE users
  ADD COLUMN photo_url MEDIUMTEXT DEFAULT NULL,
  ADD COLUMN type_voiture VARCHAR(100) DEFAULT NULL,
  ADD COLUMN plaque VARCHAR(20) DEFAULT NULL,
  ADD COLUMN num_permis VARCHAR(50) DEFAULT NULL,
  ADD COLUMN identite_verifiee TINYINT(1) DEFAULT 0;
