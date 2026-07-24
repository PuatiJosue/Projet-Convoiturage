-- Move Together — Schéma complet de la base de données
-- Exécuter ce fichier pour initialiser une nouvelle instance MySQL (ex: Railway)

CREATE DATABASE IF NOT EXISTS covoiturage_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE covoiturage_db;

-- =====================
-- USERS
-- =====================
CREATE TABLE IF NOT EXISTS users (
  id                INT AUTO_INCREMENT PRIMARY KEY,
  nom               VARCHAR(100)  NOT NULL,
  email             VARCHAR(150)  NOT NULL UNIQUE,
  mot_de_passe      VARCHAR(255)  NOT NULL,
  telephone         VARCHAR(20)   DEFAULT NULL,
  role              ENUM('passager','conducteur','admin') NOT NULL DEFAULT 'passager',
  actif             TINYINT(1)    NOT NULL DEFAULT 1,
  photo_url         MEDIUMTEXT    DEFAULT NULL,
  type_voiture      VARCHAR(100)  DEFAULT NULL,
  plaque            VARCHAR(20)   DEFAULT NULL,
  num_permis        VARCHAR(50)   DEFAULT NULL,
  identite_verifiee   TINYINT(1)                                              NOT NULL DEFAULT 0,
  photo_permis        MEDIUMTEXT                                              DEFAULT NULL,
  statut_verification ENUM('en_attente','en_cours','valide','refuse')         NOT NULL DEFAULT 'en_attente',
  created_at          TIMESTAMP                                               NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- =====================
-- TRIPS
-- =====================
CREATE TABLE IF NOT EXISTS trips (
  id                  INT AUTO_INCREMENT PRIMARY KEY,
  conducteur_id       INT           NOT NULL,
  lieu_depart         VARCHAR(200)  NOT NULL,
  destination         VARCHAR(200)  NOT NULL,
  date_depart         DATETIME      NOT NULL,
  places_disponibles  INT           NOT NULL DEFAULT 1,
  prix                DECIMAL(8,2)  NOT NULL DEFAULT 0,
  photo_trajet        MEDIUMTEXT    DEFAULT NULL,
  duree               VARCHAR(20)   DEFAULT NULL,
  distance            VARCHAR(20)   DEFAULT NULL,
  created_at          TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (conducteur_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- =====================
-- RESERVATIONS
-- =====================
CREATE TABLE IF NOT EXISTS reservations (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  trip_id     INT  NOT NULL,
  passager_id INT  NOT NULL,
  statut      ENUM('en attente','confirmé','refusé','annulé') NOT NULL DEFAULT 'en attente',
  created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (trip_id)     REFERENCES trips(id) ON DELETE CASCADE,
  FOREIGN KEY (passager_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- =====================
-- RATINGS
-- =====================
CREATE TABLE IF NOT EXISTS ratings (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  reservation_id INT           NOT NULL UNIQUE,
  conducteur_id  INT           NOT NULL,
  passager_id    INT           NOT NULL,
  note           TINYINT       NOT NULL CHECK (note BETWEEN 1 AND 5),
  commentaire    TEXT          DEFAULT NULL,
  created_at     TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (reservation_id) REFERENCES reservations(id) ON DELETE CASCADE,
  FOREIGN KEY (conducteur_id)  REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (passager_id)    REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- =====================
-- NOTIFICATIONS
-- =====================
CREATE TABLE IF NOT EXISTS notifications (
  id                INT AUTO_INCREMENT PRIMARY KEY,
  user_id           INT           NOT NULL,
  message           TEXT          NOT NULL,
  lu                TINYINT(1)    NOT NULL DEFAULT 0,
  date_notification TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- =====================
-- MESSAGES (Chat)
-- =====================
-- sender/receiver stockent le NOM de l'utilisateur (et non son id) : c'est
-- ainsi que le chat les envoie et les recherche (socket/chat.js,
-- GET /messages/:userA/:userB). Pas de cle etrangere pour cette raison.
CREATE TABLE IF NOT EXISTS messages (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  sender     VARCHAR(100) NOT NULL,
  receiver   VARCHAR(100) NOT NULL,
  text       TEXT         NOT NULL,
  date_envoi TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- =====================
-- PAIEMENTS (Stripe)
-- =====================
CREATE TABLE IF NOT EXISTS paiements (
  id                INT AUTO_INCREMENT PRIMARY KEY,
  passager_id       INT           NOT NULL,
  trip_id           INT           NOT NULL,
  stripe_session_id VARCHAR(255)  NOT NULL,
  montant           DECIMAL(10,2) NOT NULL,
  statut            VARCHAR(50)   DEFAULT 'payé',
  created_at        TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (passager_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (trip_id)     REFERENCES trips(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- =====================
-- TICKETS (Support)
-- =====================
CREATE TABLE IF NOT EXISTS tickets (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  user_id       INT          NOT NULL,
  type          VARCHAR(30)  NOT NULL,
  message       TEXT         NOT NULL,
  statut        VARCHAR(20)  DEFAULT 'pending',
  reponse_admin TEXT         DEFAULT NULL,
  created_at    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Index utiles pour les performances
CREATE INDEX IF NOT EXISTS idx_trips_conducteur    ON trips(conducteur_id);
CREATE INDEX IF NOT EXISTS idx_trips_date          ON trips(date_depart);
CREATE INDEX IF NOT EXISTS idx_reservations_trip   ON reservations(trip_id);
CREATE INDEX IF NOT EXISTS idx_reservations_pass   ON reservations(passager_id);
CREATE INDEX IF NOT EXISTS idx_ratings_conducteur  ON ratings(conducteur_id);
CREATE INDEX IF NOT EXISTS idx_messages_sender     ON messages(sender);
CREATE INDEX IF NOT EXISTS idx_messages_receiver   ON messages(receiver);
CREATE INDEX IF NOT EXISTS idx_notifs_user         ON notifications(user_id);
