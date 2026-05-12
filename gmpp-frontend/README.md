# GMPP — Système de Gestion de Maintenance Préventive Planifiée

Application Web Full Stack : Spring Boot 3 + React 18 + PostgreSQL + Docker

---

## Architecture

```
gmpp/
├── gmpp-backend/        ← Spring Boot 3 (Java 17+)
│   ├── src/main/java/com/gmpp/
│   │   ├── controller/  ← REST endpoints
│   │   ├── service/     ← Business logic
│   │   ├── entity/      ← JPA entities
│   │   ├── repository/  ← Spring Data JPA
│   │   ├── dto/         ← Request/Response DTOs
│   │   ├── security/    ← JWT filter + config
│   │   └── config/      ← Security, Swagger, DataInitializer
│   ├── Dockerfile
│   └── docker-compose.yml
│
├── gmpp-frontend/       ← React 18
│   ├── src/
│   │   ├── api/         ← client.js + services.js (tous les appels API)
│   │   ├── context/     ← AuthContext (JWT géré ici)
│   │   ├── hooks/       ← useAsync, useToast
│   │   ├── components/  ← Layout, UI (Modal, Toast, Badge...)
│   │   └── pages/       ← 8 pages connectées au backend
│   ├── Dockerfile
│   └── nginx.conf
│
└── docker-compose.yml   ← Orchestre les 3 services
```

---

## Démarrage rapide (Docker Compose)

### Prérequis
- Docker Desktop installé et démarré
- Ports libres : 3000 (frontend), 8080 (backend), 5432 (postgres)

### 1. Organiser les dossiers
```
mkdir gmpp && cd gmpp
# Placer gmpp-backend/ et gmpp-frontend/ dans ce dossier
# Copier docker-compose.yml à la racine
```

### 2. Démarrer tous les services
```bash
docker-compose up --build
```

### 3. Accès
| Service     | URL                              |
|-------------|----------------------------------|
| Frontend    | http://localhost:3000            |
| Backend API | http://localhost:8080            |
| Swagger UI  | http://localhost:8080/swagger-ui.html |

---

## Démarrage développement (sans Docker)

### Backend
```bash
cd gmpp-backend

# Démarrer PostgreSQL via Docker
docker-compose up postgres -d

# Lancer Spring Boot
./mvnw spring-boot:run
# ou avec Maven installé :
mvn spring-boot:run
```

### Frontend
```bash
cd gmpp-frontend
npm install
npm start
# → http://localhost:3000
```

> Le fichier `package.json` contient `"proxy": "http://localhost:8080"` — les appels
> vers `/api/*` sont automatiquement redirigés vers le backend.

---

## Comptes par défaut (DataInitializer)

Le backend crée automatiquement ces comptes au premier démarrage :

| Email               | Mot de passe | Rôle                    |
|---------------------|-------------|-------------------------|
| admin@gmpp.ma       | Admin@123   | ADMIN                   |
| resp@gmpp.ma        | Resp@123    | RESPONSABLE_MAINTENANCE |
| chef@gmpp.ma        | Chef@123    | CHEF_EQUIPE             |
| tech@gmpp.ma        | Tech@123    | TECHNICIEN              |

---

## Fonctionnalités implémentées

### Backend (Spring Boot)
- [x] Authentification JWT (access token 24h + refresh token 7j)
- [x] CRUD Machines (avec compteur horaire)
- [x] CRUD Points de maintenance (avec calcul date automatique)
- [x] CRUD Interventions (démarrer / confirmer / annuler)
- [x] CRUD Utilisateurs (rôles + spécialités)
- [x] Génération automatique du planning
- [x] Détection des interventions en retard
- [x] Dashboard KPI en temps réel
- [x] Documentation Swagger/OpenAPI
- [x] Sécurité par rôles (@PreAuthorize)
- [x] CORS configuré pour le frontend

### Frontend (React 18)
- [x] Login connecté au JWT réel (avec auto-refresh)
- [x] Dashboard avec graphiques Recharts (données réelles)
- [x] Gestion machines (CRUD + compteur horaire)
- [x] Points de maintenance (CRUD + toggle actif)
- [x] Interventions (CRUD + démarrer + confirmer + annuler)
- [x] Planning calendrier interactif + vue liste
- [x] Génération planning automatique (N jours)
- [x] Gestion utilisateurs/techniciens (CRUD + toggle)
- [x] Rapports avec graphiques + export CSV/JSON/HTML
- [x] Contrôle d'accès basé sur les rôles (côté frontend)
- [x] Toast notifications
- [x] Sidebar collapsible

---

## API REST — Endpoints principaux

```
POST   /api/auth/login          ← Connexion
POST   /api/auth/register       ← Création compte
POST   /api/auth/refresh        ← Renouvellement token
POST   /api/auth/logout         ← Déconnexion

GET    /api/machines            ← Liste machines
POST   /api/machines            ← Créer machine
PUT    /api/machines/{id}       ← Modifier machine
DELETE /api/machines/{id}       ← Supprimer machine
PATCH  /api/machines/{id}/compteur  ← MAJ compteur

GET    /api/points-maintenance  ← Liste points
POST   /api/points-maintenance  ← Créer point
PATCH  /api/points-maintenance/{id}/toggle  ← Activer/désactiver

GET    /api/interventions       ← Liste interventions
POST   /api/interventions       ← Créer intervention
POST   /api/interventions/{id}/demarrer    ← Démarrer
POST   /api/interventions/{id}/confirmer   ← Confirmer
POST   /api/interventions/{id}/annuler     ← Annuler

GET    /api/utilisateurs        ← Liste utilisateurs
GET    /api/utilisateurs/techniciens  ← Techniciens actifs

POST   /api/planning/generer    ← Générer planning
POST   /api/planning/detecter-retards  ← Détecter retards

GET    /api/rapports/dashboard  ← KPIs
```

---

## Technologies utilisées

| Couche     | Technologie                          |
|------------|--------------------------------------|
| Backend    | Java 17, Spring Boot 3.x             |
| Sécurité   | Spring Security + JWT (JJWT)         |
| Persistance| Spring Data JPA / Hibernate          |
| Base de données | PostgreSQL 15                   |
| Frontend   | React 18, React Router 6             |
| Graphiques | Recharts 2.x                         |
| Icônes     | Lucide React                         |
| Déploiement| Docker, Docker Compose, Nginx        |
| API Docs   | Swagger / OpenAPI 3                  |
