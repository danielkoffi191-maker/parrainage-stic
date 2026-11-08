# PLATEFORME DE PARRAINAGE TS STIC 25 INP – 26 INP

**Application web de gestion du programme de parrainage entre les étudiants de la promotion 25 INP et ceux de la promotion 26 INP.**

---

# 1. PRÉSENTATION GÉNÉRALE

## 1.1 Contexte

La plateforme de parrainage STIC a pour objectif de faciliter l'organisation, le suivi et la gestion du programme de parrainage entre les étudiants des promotions TS STIC 25 INP et TS STIC 26 INP.

Elle permet de centraliser les informations des parrains, marraines et filleuls, de gérer les relations de parrainage et d'assurer le suivi des signatures physiques.

## 1.2 Objectifs

- Centraliser les informations des participants.
- Faciliter la recherche des parrains et marraines.
- Permettre aux filleuls de demander un parrainage.
- Organiser le suivi des relations de parrainage.
- Assurer la validation physique des signatures.
- Permettre aux parrains de révoquer une signature selon les règles établies.
- Informer les utilisateurs des événements importants.
- Fournir au bureau de la promotion 25 des outils de suivi et de gestion.

## 1.3 Participants

- Promotion 25 INP : parrains et marraines.
- Promotion 26 INP : filleuls.

---

# 2. UTILISATEURS ET RÔLES

## 2.1 Administrateur

L'administrateur assure la gestion générale de la plateforme.

Responsabilités prévues :

- Ajouter les parrains et marraines.
- Consulter les informations des participants.
- Superviser les relations de parrainage.
- Suivre les signatures et les révocations.
- Contrôler les activités de la plateforme.
- Assurer la gestion administrative.

## 2.2 Filleul

Le filleul utilise la plateforme pour :

- Créer un compte.
- Se connecter.
- Consulter les parrains et marraines disponibles.
- Consulter leurs informations de contact.
- Effectuer des demandes de parrainage.
- Suivre l'état de ses parrainages.
- Demander la validation physique de sa signature.

## 2.3 Parrain ou marraine

Le parrain ou la marraine peut :

- Se connecter à son espace.
- Consulter ses filleuls.
- Consulter les relations de parrainage qui le concernent.
- Valider physiquement une signature à l'aide de son mot de passe de signature.
- Révoquer une signature selon les règles définies.

---

# 3. ARCHITECTURE TECHNIQUE

## 3.1 Technologies utilisées

| Composant                      | Technologie              |
| ------------------------------ | ------------------------ |
| Frontend                       | Next.js                  |
| Bibliothèque UI                | React                    |
| Langage frontend               | TypeScript               |
| Backend                        | Supabase                 |
| Base de données                | PostgreSQL               |
| Authentification               | Supabase Auth            |
| Sécurité des données           | Row Level Security (RLS) |
| Fonctions backend              | Supabase Edge Functions  |
| Notifications email            | Resend                   |
| Gestion des versions           | Git                      |
| Hébergement du code            | GitHub                   |
| Environnement de développement | Visual Studio Code       |
| Exécution JavaScript           | Node.js                  |

## 3.2 Vue générale de l'architecture

```text
                 UTILISATEURS
                       |
                       v
              APPLICATION WEB
             Next.js / React
                       |
                       v
             COUCHE D'AUTHENTIFICATION
                 Supabase Auth
                       |
                       v
              COUCHE BACKEND
              Supabase Edge Functions
                       |
             +---------+---------+
             |                   |
             v                   v
       PostgreSQL          SERVICE EMAIL
       Supabase                  Resend
             |
             v
       DONNÉES MÉTIER
       - profiles
       - parrainages
       - secrets_parrains
       - journal_signatures
       - notification_outbox
```

Le frontend communique avec Supabase. Les opérations sensibles sont exécutées par des fonctions backend sécurisées.

---

# 4. ORGANISATION DU DÉPÔT GITHUB

Nom du dépôt : `parrainage-stic`

Organisation générale :

```text
parrainage-stic/
│
├── .gitignore
├── README.md
├── package.json
├── package-lock.json
│
├── supabase/
│   ├── .gitignore
│   ├── config.toml
│   │
│   ├── functions/
│   │   ├── notifier-signature/
│   │   │   ├── index.ts
│   │   │   ├── deno.json
│   │   │   └── .npmrc
│   │   │
│   │   ├── traiter-notifications/
│   │   │   ├── index.ts
│   │   │   ├── deno.json
│   │   │   └── .npmrc
│   │   │
│   │   └── revoquer-signature/
│   │       ├── index.ts
│   │       └── deno.json
│   │
│   └── migrations/
│       ├── 001_create_profiles.sql
│       ├── 002_create_secrets_parrains.sql
│       ├── 003_create_parrainages.sql
│       ├── 004_create_journal_signatures.sql
│       ├── 005_create_parrains_public.sql
│       ├── 006_enable_rls.sql
│       ├── 007_rls_policies.sql
│       ├── 008_create_ajouter_parrain.sql
│       ├── 009_create_signer.sql
│       ├── 010_adapter_signer.sql
│       ├── 011_create_notification_outbox.sql
│       ├── 012_integrer_notifications_signer.sql
│       ├── 013_claim_notification_outbox.sql
│       ├── 014_limit_notification_attempts.sql
│       └── 015_create_revoquer.sql
│
└── web/
    ├── .gitignore
    ├── package.json
    ├── package-lock.json
    ├── next.config.ts
    ├── proxy.ts
    ├── tsconfig.json
    ├── eslint.config.mjs
    ├── public/
    └── src/
        ├── app/
        │   ├── layout.tsx
        │   ├── page.tsx
        │   └── globals.css
        │
        └── lib/
            └── supabase/
                ├── clients.ts
                ├── server.ts
                └── proxy.ts
```

Cette structure présente les fichiers actuellement identifiés. Les futurs espaces métier du frontend seront développés dans `web/src/app/`.

---

# 5. BRANCHES GITHUB ET ORGANISATION DU TRAVAIL

## 5.1 Structure des branches

| Branche                    | Fonction                                       |
| -------------------------- | ---------------------------------------------- |
| `main`                     | Version stable du projet                       |
| `develop`                  | Intégration des développements                 |
| `feature/database-schema`  | Base de données et architecture backend        |
| `feature/frontend-auth`    | Authentification et gestion des accès frontend |
| `feature/frontend-filleul` | Espace filleul                                 |
| `feature/frontend-parrain` | Espace parrain et marraine                     |
| `feature/frontend-admin`   | Espace administrateur                          |

## 5.2 Rôle des branches

### main

Contient les versions stables et validées du projet.

### develop

Branche centrale d'intégration. Les fonctionnalités développées par les différents membres y sont regroupées après vérification.

### feature/database-schema

Responsable : KOFFI ANSAH MAX DANIEL

- Architecture PostgreSQL.
- Tables et relations.
- Migrations SQL.
- Politiques RLS.
- Fonctions SQL sécurisées.
- Fonctions Edge.
- Notifications backend.
- Sécurité et permissions Supabase.

### feature/frontend-auth

Responsable : KOUASSI KOFFI CHANCE EMMANUEL

- Pages de connexion.
- Pages d'inscription.
- Gestion des sessions.
- Redirections selon les rôles.
- Interfaces liées à l'authentification.

### feature/frontend-filleul

Responsable : COULIBALY ZIE IBRAHIM MALICK

- Tableau de bord filleul.
- Consultation des parrains et marraines.
- Consultation des informations.
- Gestion des demandes de parrainage.
- Suivi des signatures.

### feature/frontend-parrain

Responsable : KEBE ORLI GIFT TRESOR

- Tableau de bord parrain.
- Consultation des filleuls.
- Validation des signatures.
- Interface de révocation.

### feature/frontend-admin

Responsable : KOUADIO YAO N'DA KONAN BORIS

- Tableau de bord administrateur.
- Gestion des parrains et marraines.
- Consultation des utilisateurs.
- Supervision des parrainages.
- Suivi des signatures et des notifications.

## 5.3 Workflow Git

```text
                 main
                  |
                  |
                develop
                  |
       +----------+----------+
       |          |          |
       v          v          v
  frontend-    frontend-   frontend-
     auth       filleul     parrain
       |
       +--------------------------+
                  |
                  v
           Pull Requests
                  |
                  v
               develop
                  |
                  v
          Tests et validation
                  |
                  v
                 main
```

Règles de collaboration :

1. Chaque membre travaille sur sa branche.
2. Ne pas développer directement sur `main`.
3. Ne pas développer directement sur `develop`.
4. Envoyer régulièrement les modifications sur GitHub.
5. Créer une Pull Request vers `develop`.
6. Faire vérifier les changements avant fusion.
7. Publier sur `main` après validation globale.

---

# 6. BASE DE DONNÉES

La base de données utilise PostgreSQL via Supabase.

## 6.1 Table `profiles`

Contient les profils des utilisateurs.

Informations principales :

- Identifiant utilisateur.
- Nom.
- Prénom.
- Adresse email.
- Téléphone.
- Rôle.
- Promotion.
- Genre.
- État de validation.
- Date de création.
- Chambre.

Rôles :

- `admin`
- `filleul`
- `parrain`

## 6.2 Table `secrets_parrains`

Contient les informations sensibles nécessaires à la validation des signatures des parrains et marraines.

Les données sensibles sont isolées des accès directs des utilisateurs.

## 6.3 Table `parrainages`

Représente les relations entre filleuls et parrains.

Chaque relation associe :

- Un filleul.
- Un parrain ou une marraine.
- Un état de parrainage.
- Les dates liées aux opérations.

Une contrainte unique empêche la création de doublons pour une même paire filleul-parrain.

## 6.4 Table `journal_signatures`

Conserve les événements liés aux opérations de signature et de révocation.

Elle permet notamment le suivi des tentatives et des opérations effectuées.

## 6.5 Table `notification_outbox`

Centralise les notifications à envoyer.

Elle permet :

- La mise en attente des notifications.
- Leur récupération par le traitement backend.
- Le suivi des tentatives.
- La gestion des échecs.
- La limitation du nombre de tentatives.

---

# 7. FONCTIONS BACKEND

Les opérations sensibles sont centralisées dans des fonctions SQL et des fonctions Edge.

## 7.1 Fonctions SQL

| Fonction                   | Responsabilité                        |
| -------------------------- | ------------------------------------- |
| `current_user_role()`      | Récupérer le rôle de l'utilisateur    |
| `ajouter_parrain()`        | Ajouter un parrain ou une marraine    |
| `signer()`                 | Traiter la validation d'une signature |
| `revoquer()`               | Révoquer une signature                |
| `reclamer_notifications()` | Récupérer les notifications à traiter |

## 7.2 Fonctions Edge

### `notifier-signature`

- Reçoit une demande de signature.
- Vérifie l'identité de l'utilisateur.
- Valide les données reçues.
- Appelle la fonction SQL `signer()`.
- Transmet les événements nécessaires au système de notifications.

### `traiter-notifications`

- Récupère les notifications en attente.
- Traite les envois.
- Communique avec Resend.
- Met à jour l'état des notifications.
- Gère les tentatives et les échecs.

### `revoquer-signature`

- Vérifie l'identité de l'utilisateur.
- Contrôle les données de la demande.
- Appelle la fonction SQL `revoquer()`.
- Retourne le résultat de l'opération.

---

# 8. FONCTIONNEMENT DU PARRAINAGE

## 8.1 Parcours général

```text
INSCRIPTION DU FILLEUL
          |
          v
VALIDATION DU COMPTE
          |
          v
CONSULTATION DES PARRAINS
          |
          v
DEMANDE DE PARRAINAGE
          |
          v
SUIVI DE LA RELATION
          |
          v
PRÉSENCE PHYSIQUE DU PARRAIN
          |
          v
VALIDATION DE LA SIGNATURE
          |
          v
ENREGISTREMENT EN BASE
          |
          v
ENVOI DES NOTIFICATIONS
```

## 8.2 Signature physique

La signature doit être validée en présence physique du parrain ou de la marraine.

Le parrain saisit son mot de passe de signature sur le dispositif utilisé par le filleul.

Le backend :

- Vérifie l'identité et les autorisations.
- Vérifie le mot de passe de signature.
- Vérifie l'état du parrainage.
- Enregistre la signature si les contrôles sont satisfaits.
- Enregistre l'événement dans le journal.
- Déclenche les notifications.

## 8.3 Gestion des échecs

Les règles de sécurité prévues sont :

- Trois échecs consécutifs : verrouillage temporaire de 24 heures.
- Cinq échecs cumulés : verrouillage permanent.
- Déverrouillage administratif selon les règles définies.

## 8.4 Révocation

Un parrain peut révoquer une signature qui le concerne.

Le changement d'état est :

```text
signe
  |
  v
revoque
```

Une nouvelle demande est possible après le délai d'une semaine prévu par les règles métier.

---

# 9. SYSTÈME DE NOTIFICATIONS

Le service Resend est utilisé pour l'envoi des emails.

Expéditeur configuré :

`notifications@mail.parrainagets-stic.app`

Les notifications sont gérées par une file d'attente (`notification_outbox`).

Le traitement automatique repose sur :

- Une fonction Edge de traitement.
- PostgreSQL.
- `pg_cron`.
- `pg_net`.
- Resend.

Le traitement automatique est programmé toutes les minutes.

La limite de tentatives est fixée à cinq.

---

# 10. SÉCURITÉ

La sécurité est un élément central du projet.

## 10.1 Authentification

L'authentification repose sur Supabase Auth.

## 10.2 Row Level Security

La RLS contrôle l'accès aux données en fonction des politiques définies.

## 10.3 Protection des informations sensibles

- Les secrets de signature sont isolés.
- Les clés de service ne doivent jamais être exposées au frontend.
- Les variables d'environnement ne doivent jamais être publiées.
- Les fonctions sensibles contrôlent les rôles et les autorisations.
- Les permissions SQL sont limitées selon les responsabilités.

## 10.4 Journalisation

Les opérations sensibles sont enregistrées dans le journal des signatures.

## 10.5 Règle fondamentale

Les opérations sensibles ne doivent pas être réalisées directement par le frontend en contournant les contrôles backend.

---

# 11. ENVIRONNEMENT DE DÉVELOPPEMENT

## Prérequis

- Windows, Linux ou macOS.
- Node.js.
- npm.
- Git.
- Visual Studio Code.
- Compte GitHub.
- Projet Supabase.

## Installation du frontend

```powershell
cd web
npm install
```

## Variables d'environnement

Créer `web/.env.local` :

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
```

Ne jamais publier ce fichier.

## Démarrage

```powershell
npm run dev
```

Application accessible sur :

`http://localhost:3000`

## Commandes disponibles

```powershell
npm run dev
npm run lint
npm run build
npm run start
```

---

# 12. CONVENTIONS DE DÉVELOPPEMENT

## Nommage des branches

```text
feature/nom-fonctionnalite
fix/nom-correction
hotfix/nom-correction-urgente
```

## Messages de commit

Exemples :

```text
feat: ajout d'une fonctionnalité
fix: correction d'une anomalie
docs: mise à jour de la documentation
refactor: amélioration du code
security: renforcement de la sécurité
```

Les messages de commit du projet sont rédigés en français lorsque cela est possible.

## Pull Requests

Chaque Pull Request doit préciser :

- L'objectif du changement.
- Les fichiers concernés.
- Les fonctionnalités ajoutées ou corrigées.
- Les vérifications réalisées.
- Les éventuelles migrations nécessaires.

---

# 13. ÉQUIPE DU PROJET

1. COULIBALY ZIE IBRAHIM MALICK
2. KEBE ORLI GIFT TRESOR
3. KOFFI ANSAH MAX DANIEL
4. KOUADIO YAO N'DA KONAN BORIS
5. KOUASSI KOFFI CHANCE EMMANUEL

---

# 14. ÉTAT D'AVANCEMENT DU PROJET

Les éléments suivants ont déjà été réalisés ou configurés :

- Structure GitHub et branches principales.
- Base de données PostgreSQL.
- Migrations 001 à 015.
- Tables et relations principales.
- Activation de la RLS.
- Politiques d'accès.
- Fonctions SQL de gestion et de signature.
- Gestion des révocations.
- Fonctions Edge de notification.
- Intégration de Resend.
- File d'attente des notifications.
- Traitement automatique des notifications.
- Configuration initiale du frontend Next.js.
- Connexion technique de Supabase au frontend.

Les interfaces métier et leur intégration complète restent à développer et à valider.

---

# 15. OBJECTIF FINAL

Mettre à disposition une plateforme centralisée, sécurisée et simple d'utilisation pour assurer la gestion du programme de parrainage des promotions TS STIC 25 INP – 26 INP.

**Dépôt GitHub :** `danielkoffi191-maker/parrainage-stic`