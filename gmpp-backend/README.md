# GMPP Backend — Gestion de Maintenance Préventive Planifiée

Backend **Spring Boot 3.2** / **Java 17** pour le système GMPP.

## Stack technique
| Composant | Technologie |
|-----------|-------------|
| API REST | Spring Boot 3.2, Spring MVC |
| Sécurité | Spring Security 6 + JWT (jjwt 0.11) |
| Persistance | Spring Data JPA / Hibernate, PostgreSQL 15 |
| Documentation | SpringDoc OpenAPI 3 (Swagger UI) |
| Conteneurisation | Docker + Docker Compose |

## Lancement rapide avec Docker

```bash
docker-compose up --build
```

L'API sera disponible sur **http://localhost:8080**  
Swagger UI : **http://localhost:8080/swagger-ui.html**

## Lancement local (sans Docker)

1. Démarrer PostgreSQL et créer la base `gmpp_db`
2. Adapter `src/main/resources/application.yml` si nécessaire
3. Lancer :
```bash
mvn spring-boot:run
```

## Comptes de démonstration (créés au démarrage)

| Email | Mot de passe | Rôle |
|-------|-------------|------|
| admin@gmpp.com | Admin@123 | ADMIN |
| responsable@gmpp.com | Resp@123 | RESPONSABLE_MAINTENANCE |
| chef@gmpp.com | Chef@123 | CHEF_EQUIPE |
| tech1@gmpp.com | Tech@123 | TECHNICIEN |
| tech2@gmpp.com | Tech@123 | TECHNICIEN |

## Endpoints principaux

### Authentification
| Méthode | URL | Description |
|---------|-----|-------------|
| POST | `/api/auth/register` | Créer un compte |
| POST | `/api/auth/login` | Se connecter (retourne JWT) |
| POST | `/api/auth/refresh` | Renouveler le token |
| POST | `/api/auth/logout` | Se déconnecter |

### Machines
| Méthode | URL | Description |
|---------|-----|-------------|
| GET | `/api/machines` | Lister toutes les machines |
| GET | `/api/machines/{id}` | Détail machine |
| GET | `/api/machines/page` | Liste paginée + recherche |
| GET | `/api/machines/statut/{statut}` | Filtrer par statut |
| POST | `/api/machines` | Créer une machine |
| PUT | `/api/machines/{id}` | Modifier |
| PATCH | `/api/machines/{id}/statut` | Changer le statut |
| PATCH | `/api/machines/{id}/compteur` | Mettre à jour le compteur horaire |
| DELETE | `/api/machines/{id}` | Supprimer |

### Points de Maintenance
| Méthode | URL | Description |
|---------|-----|-------------|
| GET | `/api/points-maintenance` | Lister tous |
| GET | `/api/points-maintenance/machine/{id}` | Par machine |
| GET | `/api/points-maintenance/en-retard` | Points en retard |
| GET | `/api/points-maintenance/a-venir?jours=7` | À intervenir sous N jours |
| POST | `/api/points-maintenance` | Créer |
| PUT | `/api/points-maintenance/{id}` | Modifier |
| PATCH | `/api/points-maintenance/{id}/toggle` | Activer/désactiver |
| DELETE | `/api/points-maintenance/{id}` | Supprimer |

### Interventions
| Méthode | URL | Description |
|---------|-----|-------------|
| GET | `/api/interventions` | Lister toutes |
| GET | `/api/interventions/page` | Liste paginée |
| GET | `/api/interventions/machine/{id}` | Par machine |
| GET | `/api/interventions/technicien/{id}` | Par technicien |
| GET | `/api/interventions/statut/{statut}` | Par statut |
| GET | `/api/interventions/periode?debut=...&fin=...` | Sur une période |
| GET | `/api/interventions/en-retard` | En retard |
| POST | `/api/interventions` | Créer |
| POST | `/api/interventions/{id}/demarrer` | Démarrer |
| POST | `/api/interventions/{id}/confirmer` | Terminer avec rapport |
| POST | `/api/interventions/{id}/annuler` | Annuler |
| POST | `/api/interventions/{id}/valider` | Valider (responsable) |

### Rapports
| Méthode | URL | Description |
|---------|-----|-------------|
| GET | `/api/rapports/dashboard` | KPIs globaux |
| GET | `/api/rapports/interventions-par-mois` | Historique 6 mois |
| GET | `/api/rapports/machine/{id}/stats` | Stats par machine |

### Planning
| Méthode | URL | Description |
|---------|-----|-------------|
| POST | `/api/planning/generer?jours=30` | Générer les interventions |
| POST | `/api/planning/detecter-retards` | Marquer les retards |

## Architecture des packages

```
com.gmpp/
├── config/          # SecurityConfig, SwaggerConfig, DataInitializer
├── controller/      # REST Controllers
├── dto/
│   ├── request/     # DTOs entrée (validation)
│   └── response/    # DTOs sortie
├── entity/          # Entités JPA
├── enums/           # Enums métier
├── exception/       # Gestion globale des erreurs
├── repository/      # Spring Data JPA
├── security/        # JwtService, JwtAuthenticationFilter
└── service/         # Logique métier
```

## Rôles et permissions

| Rôle | Machines | Points | Interventions | Utilisateurs | Rapports |
|------|----------|--------|---------------|--------------|---------|
| ADMIN | CRUD | CRUD | CRUD + actions | CRUD | ✅ |
| RESPONSABLE | CRUD | CRUD | CRUD + valider | Lecture/Edit | ✅ |
| CHEF_EQUIPE | Lecture + statut | Lecture | Créer + actions | Lecture | ✅ |
| TECHNICIEN | Lecture | Lecture | Démarrer + confirmer | — | — |
