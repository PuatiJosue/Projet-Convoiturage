-- Migration : ajout photo de voiture sur les trajets
ALTER TABLE trips
  ADD COLUMN photo_trajet MEDIUMTEXT DEFAULT NULL;
