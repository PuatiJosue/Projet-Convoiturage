-- Table des avis/notations des conducteurs
CREATE TABLE IF NOT EXISTS ratings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  reservation_id INT NOT NULL UNIQUE,
  conducteur_id INT NOT NULL,
  passager_id INT NOT NULL,
  note TINYINT NOT NULL CHECK (note BETWEEN 1 AND 5),
  commentaire TEXT DEFAULT '',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (reservation_id) REFERENCES reservations(id) ON DELETE CASCADE,
  FOREIGN KEY (conducteur_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (passager_id) REFERENCES users(id) ON DELETE CASCADE
);
