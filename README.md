# Move Together — Plateforme de covoiturage

Application web de covoiturage : les conducteurs publient leurs trajets, les passagers réservent et paient en ligne, et les deux échangent par messagerie instantanée.

Le projet est né d'un besoin concret au Collège La Cité (campus d'Ottawa), où beaucoup d'étudiants font le même trajet chaque jour sans le savoir.

> 🔗 **Démo en ligne** : **[move-together-plum.vercel.app](https://move-together-plum.vercel.app)**
> 📦 **Démarrage local en une commande** : `docker compose --env-file .env.docker up -d --build`
>
> ⏳ Le backend est hébergé sur un plan gratuit qui se met en veille : le tout premier chargement peut prendre ~50 s, le temps que le serveur se réveille.

## 🔑 Comptes de démonstration

Testez l'application **sans inscription** — ces comptes contiennent déjà des trajets, des réservations et des statistiques :

| Rôle | Email | Mot de passe |
|---|---|---|
| 🧍 Passagère | `demo.passager@movetogether.ca` | `Demo1234!` |
| 🚗 Conducteur | `demo.conducteur@movetogether.ca` | `Demo1234!` |

Connectez-vous en **conducteur** pour gérer les réservations reçues et voir les statistiques de revenus, ou en **passagère** pour parcourir les trajets, réserver et suivre vos réservations.

---

## Sommaire

- [Comptes de démonstration](#-comptes-de-démonstration)
- [Captures d'écran](#captures-décran)
- [Fonctionnalités](#fonctionnalités)
- [Stack technique](#stack-technique)
- [Démarrage rapide (Docker)](#démarrage-rapide-docker)
- [Installation manuelle](#installation-manuelle)
- [Variables d'environnement](#variables-denvironnement)
- [Architecture](#architecture)
- [Sécurité](#sécurité)
- [API](#api)
- [Base de données](#base-de-données)
- [Tests](#tests)
- [Déploiement](#déploiement)

---

## Captures d'écran

### Espace passager

| Trajets disponibles | Recherche de trajets |
|:---:|:---:|
| ![Trajets disponibles](docs/dashboard-passager1.png) | ![Recherche de trajets](docs/recherche-carte.png) |

### Espace conducteur & administration

| Statistiques conducteur | Tableau de bord administrateur |
|:---:|:---:|
| ![Statistiques conducteur](docs/stats-conducteur.png) | ![Tableau de bord administrateur](docs/dashboard-admin.png) |

### Paiement & page d'accueil

| Paiement sécurisé (Stripe Checkout) | Page d'accueil |
|:---:|:---:|
| ![Paiement Stripe](docs/paiement-stripe1.png) | ![Page d'accueil](docs/accueil.png) |

---

## Fonctionnalités

### Passager
- Recherche de trajets par ville, date et prix maximum
- Carte interactive des trajets (Leaflet)
- Réservation avec **paiement en ligne par carte** (Stripe Checkout)
- Suivi des réservations, historique et reçus de paiement
- Notation du conducteur après le trajet
- Statistiques personnelles (dépenses, trajets, conducteurs rencontrés)
- Notifications en temps réel

### Conducteur
- Publication d'un trajet avec photo, prix, durée et distance
- Gestion des demandes : accepter ou refuser une réservation
- Annulation d'un trajet avec notification automatique des passagers (courriel + notification)
- Tableau de bord et statistiques de revenus
- Vérification d'identité (permis de conduire) validée par un administrateur

### Administrateur
- Gestion des utilisateurs, trajets, réservations et paiements
- Validation des vérifications d'identité des conducteurs
- Statistiques mensuelles de la plateforme
- Traitement des signalements et tickets de support

### Transversal
- Authentification JWT avec réinitialisation de mot de passe par courriel
- Messagerie instantanée conducteur ↔ passager (Socket.io) avec indicateur de présence
- Interface **bilingue français / anglais** et thème clair / sombre
- Design responsive, pensé mobile d'abord

---

## Stack technique

| Domaine | Technologies |
|---|---|
| Frontend | Next.js 16 (App Router), React 19, TypeScript |
| Backend | Node.js, Express 5, architecture modulaire par routeurs |
| Base de données | MySQL 8 (`mysql2/promise`, pool de connexions) |
| Authentification | JWT (`jsonwebtoken`), bcrypt |
| Paiement | Stripe Checkout + facturation automatique |
| Temps réel | Socket.io |
| Cartographie | Leaflet / React-Leaflet |
| Graphiques | Recharts |
| Courriel | Nodemailer (SMTP) |
| Conteneurisation | Docker, Docker Compose (multi-stage) |
| Mobile | Capacitor (packaging Android) |

---

## Démarrage rapide (Docker)

C'est la méthode recommandée : elle lance la base de données, le backend et le frontend d'un coup, sans installer MySQL sur votre machine.

**Prérequis** : Docker Desktop.

```bash
git clone https://github.com/PuatiJosue/move-together.git
cd move-together

# Créer le fichier d'environnement à partir de l'exemple
cp .env.example .env.docker
# → renseigner au minimum DB_PASSWORD, JWT_SECRET et STRIPE_SECRET_KEY

docker compose --env-file .env.docker up -d --build
```

| Service | URL |
|---|---|
| Application | http://localhost:3000 |
| API | http://localhost:4000 |
| phpMyAdmin | http://localhost:8080 |

Le schéma de la base est appliqué automatiquement au premier démarrage depuis `database/schema.sql`.

> ⚠️ Le code source est **intégré aux images** (aucun volume monté sur les sources). Après toute modification, relancer avec `--build`, sinon les conteneurs continuent d'exécuter l'ancienne version.

Pour arrêter la stack :

```bash
docker compose down          # conserve les données
docker compose down -v       # supprime aussi la base
```

---

## Installation manuelle

**Prérequis** : Node.js 20+, MySQL 8.

```bash
npm install

# 1. Créer la base et appliquer le schéma
mysql -u root -p -e "CREATE DATABASE covoiturage_db;"
mysql -u root -p covoiturage_db < database/schema.sql

# 2. Configurer l'environnement
cp .env.example .env.local   # puis renseigner les valeurs

# 3. Lancer le backend (port 4000) et le frontend (port 3000)
npm run server
npm run dev
```

---

## Variables d'environnement

| Variable | Rôle |
|---|---|
| `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `DB_PORT` | Connexion MySQL |
| `DATABASE_URL` | Alternative aux variables ci-dessus (utile en hébergement) |
| `JWT_SECRET` | Signature des jetons — **doit être long et aléatoire en production** |
| `STRIPE_SECRET_KEY` | Clé secrète Stripe (`sk_test_…` en développement) |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Clé publique Stripe |
| `EMAIL_USER`, `EMAIL_PASS`, `EMAIL_FROM` | Envoi des courriels (SMTP) |
| `ALLOWED_ORIGINS` | Domaines autorisés par CORS, séparés par des virgules |
| `NEXT_PUBLIC_API_URL` | URL publique de l'API consommée par le frontend |
| `NEXT_PUBLIC_APP_URL` | URL publique de l'application |
| `PORT` | Port du backend (4000 par défaut) |

Les fichiers `.env*` sont exclus du dépôt. Voir `.env.example` pour le gabarit complet.

---

## Architecture

Le backend est découpé par domaine plutôt que concentré dans un fichier unique : `server.js` se contente de monter les routeurs et d'initialiser Socket.io.

```
move-together/
├── app/                    # Pages Next.js (App Router)
├── components/             # Composants d'affichage
│   ├── admin/              #   — par rôle : admin, driver,
│   ├── driver/             #     passenger, profil
│   ├── passenger/
│   └── profil/
├── hooks/                  # Logique métier (usePassengerData, useAdminData)
├── contexts/               # Langue et thème
├── lib/
│   ├── auth.js             # JWT + gardes d'autorisation
│   ├── db.js               # Pool MySQL
│   ├── email.js            # Gabarits de courriels
│   ├── stripe.js           # Client Stripe
│   ├── rateLimiter.js      # Limitation de débit
│   ├── api.ts              # URL de l'API + en-têtes authentifiés (frontend)
│   └── translations/       # Dictionnaires fr / en
├── routes/                 # Routeurs Express par domaine
│   ├── auth.routes.js      #   auth, users, trips, reservations,
│   ├── users.routes.js     #   payments, stats, notifications,
│   └── …                   #   ratings, tickets
├── socket/chat.js          # Messagerie temps réel
├── database/               # schema.sql + migrations
├── proxy.ts                # Contrôle d'accès par rôle (middleware Next 16)
└── server.js               # Point d'entrée de l'API
```

**Séparation des responsabilités.** Les pages ne contiennent pas d'appels réseau : elles consomment des hooks (`usePassengerData`, `useAdminData`) qui centralisent les requêtes et l'état. `lib/api.ts` centralise l'URL de l'API et l'en-tête d'authentification, ce qui évite d'oublier le jeton sur un appel.

---

## Sécurité

- **Mots de passe** hachés avec bcrypt (10 tours) ; politique imposée à l'inscription (8 caractères minimum, majuscule, minuscule, chiffre, caractère spécial).
- **Jetons JWT** signés, expirant après 7 jours.
- **Autorisation à deux niveaux** :
  - `requireSelf()` — un utilisateur ne peut lire ou modifier que ses propres données. Changer l'identifiant dans l'URL renvoie `403` (protection contre les références directes non sécurisées / IDOR).
  - `requireRole('admin')` — réservé aux opérations d'administration.
- **Contrôle de propriété** sur les actions métier : seul le conducteur d'un trajet peut accepter ou refuser une réservation, seul le propriétaire peut modifier ou annuler son trajet.
- **Identité issue du jeton**, jamais du corps de la requête : impossible de réserver, publier ou payer au nom d'un tiers.
- **Contrôle d'accès par rôle côté frontend** via `proxy.ts`, avec correspondance sur la route la plus spécifique.
- **Limitation de débit** sur les routes d'authentification (`express-rate-limit`).
- **CORS** restreint aux domaines déclarés dans `ALLOWED_ORIGINS`.
- **Paiements** : la réservation n'est enregistrée qu'après vérification du statut `paid` auprès de Stripe.

---

## API

Toutes les routes hors authentification et consultation publique des trajets exigent un en-tête `Authorization: Bearer <jeton>`.

### Authentification
| Méthode | Route | Accès |
|---|---|---|
| `POST` | `/register` | public |
| `POST` | `/login` | public |
| `POST` | `/forgot-password` | public |
| `POST` | `/reset-password` | public |
| `PUT` | `/users/:id/password` | propriétaire |

### Utilisateurs
| Méthode | Route | Accès |
|---|---|---|
| `GET` | `/users` | admin |
| `GET` · `PUT` | `/users/:id` | propriétaire |
| `PUT` | `/users/:id/role` · `/verifier` · `/activer` | admin |
| `DELETE` | `/users/:id` | admin |

### Trajets
| Méthode | Route | Accès |
|---|---|---|
| `GET` | `/trips` · `/trips/search` | public |
| `POST` | `/trips` | conducteur |
| `PUT` | `/trips/:id` | propriétaire |
| `DELETE` | `/trips/:id/annuler` | propriétaire |
| `DELETE` | `/trips/:id` | admin |

### Réservations
| Méthode | Route | Accès |
|---|---|---|
| `GET` | `/reservations` | admin |
| `GET` | `/reservations/passager/:id` · `/conducteur/:id` | propriétaire |
| `POST` | `/reservations` | authentifié |
| `PUT` | `/reservations/:id/statut` | conducteur du trajet |
| `DELETE` | `/reservations/:id` | passager ou conducteur concerné |

### Paiements, statistiques et divers
| Méthode | Route | Accès |
|---|---|---|
| `POST` | `/create-checkout-session` · `/confirm-payment` | authentifié |
| `GET` | `/paiements/passager/:id` | propriétaire |
| `GET` | `/paiements/admin` | admin |
| `GET` | `/stats/conducteur/:id` · `/stats/passager/:id` | propriétaire |
| `GET` | `/stats/admin/monthly` | admin |
| `GET` | `/historique/:id` · `/notifications/:id` | propriétaire |
| `GET` | `/messages/:userA/:userB` | participants |

---

## Base de données

Le schéma complet se trouve dans [`database/schema.sql`](database/schema.sql) : `users`, `trips`, `reservations`, `paiements`, `messages`, `notifications`, `ratings`, `tickets`.

Les migrations successives sont versionnées dans le même dossier (profil conducteur, notes et avis, photo et durée des trajets, vérification d'identité, alignement du schéma).

> ℹ️ `reservations.statut` utilise l'énumération `('en attente','confirmé','refusé','annulé')` — avec une **espace**. À ne pas confondre avec `users.statut_verification`, qui utilise des soulignés (`'en_attente'`).

---

## Tests

```bash
npm test
```

Tests d'intégration de l'API avec Jest et Supertest.

---

## Déploiement

L'application se déploie en deux services, car le backend maintient des connexions WebSocket persistantes (Socket.io) incompatibles avec un hébergement serverless.

| Composant | Hébergeur | Configuration |
|---|---|---|
| Frontend Next.js | Vercel | détection automatique |
| Backend Express + Socket.io | Render | [`render.yaml`](render.yaml) |
| MySQL | fournisseur externe | via `DATABASE_URL` |

> Render ne propose pas de MySQL géré : la base est hébergée séparément (TiDB Cloud, Aiven, Clever Cloud…). `lib/db.js` bascule automatiquement en connexion SSL lorsque `DATABASE_URL` est fournie, ce qu'exigent ces fournisseurs. Une configuration [`railway.json`](railway.json) est également incluse pour un déploiement sur Railway, qui fournit MySQL nativement.

**Ordre de déploiement :**

1. Provisionner MySQL, puis appliquer `database/schema.sql`.
2. Déployer le backend et renseigner ses variables d'environnement → récupérer son URL publique.
3. Déployer le frontend sur Vercel avec `NEXT_PUBLIC_API_URL` pointant vers cette URL.
4. Ajouter le domaine Vercel à `ALLOWED_ORIGINS` du backend, puis redémarrer celui-ci.

Les variables `NEXT_PUBLIC_*` étant figées dans le bundle au moment de la compilation, l'étape 2 doit précéder l'étape 3.

---

## Auteur

**Josué Puati** — Étudiant en programmation informatique
Collège La Cité, Ottawa (Ontario)

## Licence

Projet personnel réalisé initialement dans le cadre du projet intégrateur au Collège La Cité, puis poursuivi et étendu de façon indépendante.
