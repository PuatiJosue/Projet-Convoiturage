#  Move Together — Plateforme de Covoiturage

## Description

Move Together est une application web de covoiturage développée pour faciliter les déplacements quotidiens des étudiants et enseignants du Collège La Cité (Campus d'Ottawa). Elle permet aux conducteurs de proposer des trajets et aux passagers de réserver des places, avec une communication en temps réel intégrée.

---

## Technologies utilisées

### Frontend
- **Next.js 14** (TypeScript)
- **React** avec hooks (useState, useEffect)
- **CSS inline** et responsive design
- **Socket.io-client** pour le chat en temps réel

### Backend
- **Node.js** avec **Express.js**
- **MySQL** via **mysql2/promise**
- **bcrypt** pour le hashage des mots de passe
- **Socket.io** pour la messagerie en temps réel
- **CORS** pour les requêtes cross-origin

### Base de données
- **MySQL** (via XAMPP)

---

## Fonctionnalités

### Authentification
- Inscription avec choix de rôle (passager / conducteur)
- Connexion avec redirection automatique selon le rôle
- Mots de passe hashés avec bcrypt
- Déconnexion sécurisée
- Blocage des comptes désactivés

### Conducteur
- Publier un trajet (départ, destination, date, places)
- Modifier un trajet existant
- Supprimer un trajet
- Voir ses trajets publiés
- Voir les réservations de ses passagers
- Accepter ou refuser une réservation
- Contacter un passager via le chat

### Passager
- Voir tous les trajets disponibles
- Rechercher un trajet par ville et date (algorithme de matching)
- Réserver un trajet
- Voir ses réservations avec statut
- Annuler une réservation
- Consulter l'historique de ses trajets
- Recevoir des notifications (confirmation/refus)
- Contacter un conducteur via le chat

### Profil utilisateur
- Modifier son nom, email et téléphone
- Activer ou désactiver le mode conducteur

### Chat en temps réel
- Messagerie instantanée entre conducteur et passager
- Historique des messages sauvegardé dans MySQL
- Reconnexion automatique via Socket.io

### Administrateur
- Voir tous les utilisateurs
- Activer ou désactiver un utilisateur
- Supprimer un utilisateur
- Voir tous les trajets
- Supprimer un trajet
- Voir toutes les réservations
- Statistiques globales de la plateforme

---

## Structure du projet
move-together/
├── app/
│   ├── api/
│   │   └── test/
│   │       └── route.js
│   ├── chat/
│   │   └── page.tsx
│   ├── dashboard-admin/
│   │   └── page.tsx
│   ├── dashboard-driver/
│   │   └── page.tsx
│   ├── dashboard-passenger/
│   │   └── page.tsx
│   ├── demandes/
│   │   └── page.tsx
│   ├── demandes-passager/
│   │   └── page.tsx
│   ├── help/
│   │   └── page.tsx
│   ├── historique/
│   │   └── page.tsx
│   ├── login/
│   │   └── page.tsx
│   ├── mes-reservations/
│   │   └── page.tsx
│   ├── mes-trajets/
│   │   └── page.tsx
│   ├── profil/
│   │   └── page.tsx
│   ├── publier/
│   │   └── page.tsx
│   ├── register/
│   │   └── page.tsx
│   ├── reservations/
│   │   └── page.tsx
│   ├── search/
│   │   └── page.tsx
│   ├── trips/
│   │   └── page.js
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── lib/
│   └── db.js
├── public/
├── out/
├── .env
├── .gitignore
├── capacitor.config.ts
├── eslint.config.mjs
├── hash.js
├── next-env.d.ts
├── next.config.ts
├── package-lock.json
├── package.json
├── postcss.config.mjs
├── README.md
├── server.js
└── tsconfig.json

---

## Base de données

### Tables MySQL

```sql
-- Utilisateurs
CREATE DATABASE covoiturage_db;
USE covoiturage_db;

CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nom VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    mot_de_passe VARCHAR(255) NOT NULL,
    telephone VARCHAR(20),
    role ENUM('passager', 'conducteur', 'administrateur') DEFAULT 'passager',
    date_creation TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE messages (
  id INT AUTO_INCREMENT PRIMARY KEY,
  sender VARCHAR(100),
  receiver VARCHAR(100),
  text TEXT,
  date_envoi TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE trips (
    id INT AUTO_INCREMENT PRIMARY KEY,
    conducteur_id INT NOT NULL,
    lieu_depart VARCHAR(255) NOT NULL,
    destination VARCHAR(255) NOT NULL,
    date_depart DATETIME NOT NULL,
    places_disponibles INT NOT NULL,
    date_creation TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (conducteur_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE reservations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    trip_id INT NOT NULL,
    passager_id INT NOT NULL,
    statut ENUM('en_attente', 'acceptee', 'refusee') DEFAULT 'en_attente',
    date_reservation TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (trip_id) REFERENCES trips(id) ON DELETE CASCADE,
    FOREIGN KEY (passager_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE notifications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    message TEXT NOT NULL,
    lu BOOLEAN DEFAULT FALSE,
    date_notification TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);


-- Ajouter un conducteur
INSERT INTO users (nom, email, mot_de_passe, role)
VALUES ('jpuati', 'jpuati@mail.com', '1234', 'conducteur');
-- Ajouter un administrateur
INSERT INTO users (nom, email, mot_de_passe, role)
VALUES ('tidjetkoceila2003', 'tidjetkoceila2003@gmail.com', 'admin123', 'administrateur');
-- Ajouter un conducteur
INSERT INTO users (nom, email, mot_de_passe, role)
VALUES (' Abdirahman', 'Abdi@gmail.com', '543', 'conducteur');

INSERT INTO trips (conducteur_id, lieu_depart, destination, date_depart, places_disponibles)
VALUES
(1, 'Ottawa', 'Toronto', '2026-03-06 12:00:00', 3),
(2, 'Ottawa', 'Montréal', '2026-03-07 09:00:00', 3),
(1, 'Ottawa', 'Québec', '2026-03-08 10:00:00', 4),
(2, 'Ottawa', 'Gatineau', '2026-03-09 11:00:00', 3),
(1, 'Ottawa', 'Kingston', '2026-03-10 12:00:00', 2),
(2, 'Ottawa', 'Toronto', '2026-03-11 09:30:00', 3),
(2, 'Ottawa', 'Montréal', '2026-03-12 10:30:00', 4),
(2, 'Ottawa', 'Québec', '2026-03-13 11:15:00', 2),
(2, 'Ottawa', 'Gatineau', '2026-03-14 12:30:00', 5),
(1, 'Ottawa', 'Kingston', '2026-03-15 09:00:00', 3),
(1, 'Ottawa', 'Toronto', '2026-03-16 10:00:00', 3),
(2, 'Ottawa', 'Montréal', '2026-03-17 11:00:00', 2),
(1, 'Ottawa', 'Québec', '2026-03-18 12:15:00', 4),
(2, 'Ottawa', 'Gatineau', '2026-03-19 09:30:00', 3),
(1, 'Ottawa', 'Kingston', '2026-03-20 10:45:00', 2),
(2, 'Ottawa', 'Toronto', '2026-03-21 11:30:00', 4),
(1, 'Ottawa', 'Montréal', '2026-03-22 12:00:00', 3),
(2, 'Ottawa', 'Québec', '2026-03-23 09:15:00', 2),
(1, 'Ottawa', 'Gatineau', '2026-03-24 10:30:00', 5),
(2, 'Ottawa', 'Kingston', '2026-03-25 11:45:00', 3);

INSERT INTO users (nom, email, mot_de_passe, role) VALUES 
('Gedeon', 'gedeon@mail.com', '1234', 'passager'),
('Marcello', 'marcello@mail.com', '1234', 'passager'),
('Caleb', 'caleb@mail.com', '1234', 'passager'),
('Gladice', 'gladice@mail.com', '1234', 'passager');

ALTER TABLE reservations 
MODIFY COLUMN statut ENUM('en_attente','confirmé','refusé') 
DEFAULT 'en_attente';

SET SQL_SAFE_UPDATES = 0;

UPDATE users SET mot_de_passe = '$2b$10$3BfJiCw8SHfZ.aOzVpr0Wu7AkCZ/fSKyW83BcLB2ZqDOrFmjHJJyG'
WHERE mot_de_passe = '1234';

SET SQL_SAFE_UPDATES = 0;
UPDATE users SET mot_de_passe = '$2b$10$3BfJiCw8SHfZ.aOzVpr0Wu7AkCZ/fSKyW83BcLB2ZqDOrFmjHJJyG' 
WHERE role = 'administrateur';

UPDATE users SET mot_de_passe = '$2b$10$3BfJiCw8SHfZ.aOzVpr0Wu7AkCZ/fSKyW83BcLB2ZqDOrFmjHJJyG'
WHERE mot_de_passe = '543';

SET SQL_SAFE_UPDATES = 0;
UPDATE users SET mot_de_passe = '$2b$10$3BfJiCw8SHfZ.aOzVpr0Wu7AkCZ/fSKyW83BcLB2ZqDOrFmjHJJyG' 
WHERE nom = 'Abdirahman';

ALTER TABLE trips ADD COLUMN prix DECIMAL(10,2) DEFAULT 0.00;

SET SQL_SAFE_UPDATES = 0;
Update users SET email = 'jpuati300@hotmail.com' WHERE nom = 'jpuati';

SELECT * FROM users;
SELECT * FROM trips;
DELETE FROM trips WHERE conducteur_id = 3;
#Verification en montrant le nom du conducteur associe.
SELECT trips.id, users.nom, trips.lieu_depart, trips.destination
FROM trips
JOIN users ON trips.conducteur_id = users.id;

CREATE USER 'covoiturage'@'localhost' IDENTIFIED BY '1234';

GRANT ALL PRIVILEGES ON covoiturage_db.* TO 'covoiturage'@'localhost';

ALTER TABLE users ADD COLUMN actif BOOLEAN DEFAULT TRUE;

FLUSH PRIVILEGES;

CREATE USER 'appuser'@'localhost' IDENTIFIED BY '1234';

GRANT ALL PRIVILEGES ON covoiturage_db.* TO 'appuser'@'localhost';

FLUSH PRIVILEGES;


## Installation et démarrage

### Prérequis
- Node.js
- MySQL (via XAMPP)
- npm

### Étapes

**1. Cloner le projet**
```bash
git clone https://github.com/votre-username/move-together.git
cd move-together
```

**2. Installer les dépendances**
```bash
npm install
```

**3. Configurer la base de données**
- Démarrer XAMPP et activer MySQL
- Créer la base de données `covoiturage_db`
- Exécuter le script SQL fourni dans `/database/schema.sql`

**4. Configurer la connexion MySQL**

Modifier le fichier `lib/db.js` :
```js
const db = mysql.createPool({
    host: 'localhost',
    user: 'votre_utilisateur',
    password: 'votre_mot_de_passe',
    database: 'covoiturage_db',
});
```

**5. Démarrer le backend**
```bash
node server.js
```

**6. Démarrer le frontend**
```bash
npm run dev
```

**7. Ouvrir dans le navigateur**
http://localhost:3000

---

## Routes API

### Utilisateurs
| Méthode | Route | Description |
|---------|-------|-------------|
| GET | /users | Tous les utilisateurs |
| POST | /register | Inscription |
| POST | /login | Connexion |
| PUT | /users/:id | Modifier le profil |
| PUT | /users/:id/role | Changer le rôle |
| PUT | /users/:id/activer | Activer/désactiver |
| DELETE | /users/:id | Supprimer |

### Trajets
| Méthode | Route | Description |
|---------|-------|-------------|
| GET | /trips | Tous les trajets |
| GET | /trips/search | Recherche avec matching |
| GET | /trips/conducteur/:id | Trajets d'un conducteur |
| POST | /trips | Créer un trajet |
| PUT | /trips/:id | Modifier un trajet |
| DELETE | /trips/:id | Supprimer un trajet |

### Réservations
| Méthode | Route | Description |
|---------|-------|-------------|
| GET | /reservations | Toutes les réservations |
| GET | /reservations/passager/:id | Réservations d'un passager |
| GET | /reservations/conducteur/:id | Réservations d'un conducteur |
| POST | /reservations | Créer une réservation |
| PUT | /reservations/:id/statut | Accepter/refuser |
| DELETE | /reservations/:id | Annuler |

### Autres
| Méthode | Route | Description |
|---------|-------|-------------|
| GET | /historique/:id | Historique d'un passager |
| GET | /notifications/:id | Notifications |
| PUT | /notifications/:id/lire | Marquer comme lues |
| GET | /messages/:userA/:userB | Messages entre deux users |

---

## Sécurité

- Mots de passe hashés avec **bcrypt** (salt rounds: 10)
- Vérification du rôle côté serveur avant chaque action sensible
- Comptes désactivés bloqués à la connexion
- Variables d'environnement pour les credentials sensibles

---

## Auteur

**Josué Puat**
Étudiant en Programmation informatique
Collège La Cité — Ottawa, Ontario

---

## Licence

Ce projet a été développé dans le cadre du cours de projet intégrateur au Collège La Cité.
