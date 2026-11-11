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

| Composant | Technologie |
|---|---|
| Frontend | Next.js |
| Bibliothèque UI | React |
| Langage frontend | TypeScript |
| Backend | Supabase |
| Base de données | PostgreSQL |
| Authentification | Supabase Auth |
| Sécurité des données | Row Level Security (RLS) |
| Fonctions backend | Supabase Edge Functions |
| Notifications email | Resend |
| Gestion des versions | Git |
| Hébergement du code | GitHub |
| Environnement de développement | Visual Studio Code |
| Exécution JavaScript | Node.js |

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

## 4.1 Informations du dépôt

- Nom du dépôt : `parrainage-stic`
- Compte GitHub : `danielkoffi191-maker`
- Branche principale et unique : `main`
- Branche distante : `origin/main`

Dépôt GitHub :

https://github.com/danielkoffi191-maker/parrainage-stic

## 4.2 Structure générale du projet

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
        │   ├── (auth)/
        │   ├── admin/
        │   ├── filleul/
        │   ├── parrain/
        │   ├── layout.tsx
        │   ├── page.tsx
        │   └── globals.css
        │
        └── lib/
            ├── admin/
            └── supabase/
                ├── clients.ts
                ├── server.ts
                └── proxy.ts
```

Cette structure représente l'organisation générale du dépôt. Elle peut évoluer au fur et à mesure du développement.

---

# 5. ORGANISATION GIT ET MÉTHODE DE TRAVAIL

## 5.1 Structure des branches

Le projet utilise une organisation Git simplifiée reposant sur une seule branche.

| Branche | Fonction |
|---|---|
| `main` | Branche unique contenant le code source et l'ensemble des évolutions du projet. |

Les anciennes branches secondaires ont été supprimées :

- `develop`
- `feature/database-schema`
- `feature/frontend-auth`
- `feature/frontend-filleul`
- `feature/frontend-parrain`
- `feature/frontend-admin`

Tous les membres travaillent directement sur `main`.

## 5.2 Répartition des responsabilités

Même si tous les membres travaillent sur la même branche, les responsabilités fonctionnelles restent réparties.

### KOFFI ANSAH MAX DANIEL

Responsable de la base de données et du backend.

- Architecture PostgreSQL.
- Tables et relations.
- Migrations SQL.
- Politiques RLS.
- Fonctions SQL sécurisées.
- Fonctions Edge.
- Notifications backend.
- Sécurité et permissions Supabase.

### KARAMOKO HASSAN CHEIK IMAD

Responsable de l'authentification frontend.

- Pages de connexion.
- Pages d'inscription.
- Gestion des sessions.
- Redirections selon les rôles.
- Interfaces liées à l'authentification.

### COULIBALY ZIE IBRAHIM MALICK

Responsable de l'espace filleul.

- Tableau de bord filleul.
- Consultation des parrains et marraines.
- Consultation des informations.
- Gestion des demandes de parrainage.
- Suivi des signatures.

### KEBE ORLI GIFT TRESOR

Responsable de l'espace parrain et marraine.

- Tableau de bord parrain.
- Consultation des filleuls.
- Validation des signatures.
- Interface de révocation.

### KOUADIO YAO N'DA KONAN BORIS

Responsable de l'espace administrateur.

- Tableau de bord administrateur.
- Gestion des parrains et marraines.
- Consultation des utilisateurs.
- Supervision des parrainages.
- Suivi des signatures et des notifications.

## 5.3 Workflow Git

Tous les développements sont effectués directement sur la branche `main`.

```text
                  DÉPÔT GITHUB
                  parrainage-stic
                         |
                         v
                        main
                         |
          +--------------+--------------+
          |              |              |
          v              v              v
       BACKEND         FRONTEND       FRONTEND
       SUPABASE        FILLEUL        PARRAIN
          |              |              |
          +--------------+--------------+
                         |
                         v
                 MODIFICATIONS
                         |
                         v
                 TESTS LOCAUX
                         |
                         v
                    GIT COMMIT
                         |
                         v
                GIT PUSH ORIGIN MAIN
                         |
                         v
                    GITHUB MAIN
```

## 5.4 Synchronisation du travail

Avant de commencer une session de développement, chaque membre doit récupérer les dernières modifications :

```powershell
git switch main
git pull --ff-only origin main
```

Après avoir réalisé ses modifications et effectué les vérifications nécessaires :

```powershell
git add .
git commit -m "description de la modification"
git push origin main
```

## 5.5 Règles de collaboration

- Chaque membre travaille sur les fonctionnalités qui lui sont attribuées.
- Tous les membres utilisent la branche `main`.
- Avant de commencer une modification, récupérer les dernières modifications de GitHub.
- Vérifier les fichiers modifiés avant de créer un commit.
- Utiliser des messages de commit explicites.
- Envoyer régulièrement les modifications vers GitHub.
- Éviter de modifier simultanément les mêmes fichiers sans coordination.
- Informer les autres membres avant toute modification importante de la structure du projet.

**Important :** le travail sur une branche unique exige une bonne coordination entre les membres afin d'éviter les conflits de modifications et les écrasements de code.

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

| Fonction | Responsabilité |
|---|---|
| `current_user_role()` | Récupérer le rôle de l'utilisateur. |
| `ajouter_parrain()` | Ajouter un parrain ou une marraine. |
| `signer()` | Traiter la validation d'une signature. |
| `revoquer()` | Révoquer une signature. |
| `reclamer_notifications()` | Récupérer les notifications à traiter. |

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

## 11.1 Prérequis

- Windows, Linux ou macOS.
- Node.js.
- npm.
- Git.
- Visual Studio Code.
- Compte GitHub.
- Projet Supabase.

## 11.2 Récupération du projet

Cloner le dépôt :

```powershell
git clone https://github.com/danielkoffi191-maker/parrainage-stic.git
```

Accéder au projet :

```powershell
cd parrainage-stic
```

Vérifier la branche active :

```powershell
git branch
```

La branche attendue est :

```text
* main
```

## 11.3 Installation du frontend

```powershell
cd web
npm install
```

## 11.4 Variables d'environnement

Créer le fichier `web/.env.local` :

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
```

Renseigner les valeurs fournies par le projet Supabase.

Ne jamais publier ce fichier sur GitHub.

## 11.5 Démarrage de l'application

Depuis le dossier `web` :

```powershell
npm run dev
```

Application accessible à l'adresse :

http://localhost:3000

## 11.6 Commandes disponibles

```powershell
npm run dev
npm run lint
npm run build
npm run start
```

---

# 12. CONVENTIONS DE DÉVELOPPEMENT

## 12.1 Organisation Git

Le projet utilise une seule branche :

```text
main
```

Toutes les modifications sont réalisées directement sur cette branche.

La création de branches secondaires et l'utilisation de Pull Requests ne font pas partie du workflow actuel.

## 12.2 Synchronisation du projet

Avant de commencer à travailler :

```powershell
git switch main
git pull --ff-only origin main
```

Après avoir effectué les modifications et les vérifications nécessaires :

```powershell
git add .
git commit -m "description de la modification"
git push origin main
```

## 12.3 Messages de commit

Les messages de commit doivent être explicites et rédigés en français lorsque cela est possible.

Exemples :

```text
feat: ajout d'une fonctionnalité
fix: correction d'une anomalie
docs: mise à jour de la documentation
refactor: amélioration du code
security: renforcement de la sécurité
```

## 12.4 Vérifications avant chaque envoi

Avant de pousser les modifications :

```powershell
git status
```

Vérifier que les fichiers concernés sont bien ceux qui doivent être enregistrés.

Pour contrôler la qualité et la compilation du frontend :

```powershell
cd web
npm run lint
npm run build
```

En cas de modifications de la base de données, vérifier également les migrations concernées.

## 12.5 Règles de collaboration

- Synchroniser régulièrement le dépôt.
- Ne pas écraser les modifications d'un autre membre.
- Communiquer avant de modifier un fichier partagé.
- Tester les fonctionnalités avant de les envoyer.
- Ne jamais publier les fichiers contenant des secrets ou des clés privées.
- Conserver un historique de commits compréhensible.
- Vérifier les modifications avant chaque envoi sur GitHub.

**Remarque :** cette organisation simplifiée pourra évoluer si l'équipe décide ultérieurement de réintroduire des branches de fonctionnalités.
---

# 13. ÉQUIPE DU PROJET

1. COULIBALY ZIE IBRAHIM MALICK
2. KARAMOKO HASSAN CHEIK IMAD
3. KEBE ORLI GIFT TRESOR
4. KOFFI ANSAH MAX DANIEL
5. KOUADIO YAO N'DA KONAN BORIS

---

# 14. ÉTAT D'AVANCEMENT DU PROJET

Les éléments suivants ont déjà été réalisés ou configurés :

- Dépôt GitHub `parrainage-stic`.
- Organisation Git simplifiée avec une seule branche : `main`.
- Synchronisation de la branche locale `main` avec `origin/main`.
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
- Intégration de l'interface administrateur.

Les interfaces métier et leur intégration complète restent à développer et à valider.

Le développement est centralisé sur la branche `main`, qui constitue l'unique branche locale et distante du dépôt.

---

# 15. OBJECTIF FINAL

Mettre à disposition une plateforme centralisée, sécurisée et simple d'utilisation pour assurer la gestion du programme de parrainage des promotions TS STIC 25 INP – 26 INP.

**Dépôt GitHub :**

https://github.com/danielkoffi191-maker/parrainage-stic
---
**PLATEFORME DE PARRAINAGE TS STIC 25 INP – 26 INP**

*Un outil numérique pour faciliter le parrainage, renforcer les relations entre promotions et assurer un suivi fiable des signatures.*
