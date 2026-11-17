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
- Organiser le suivi des relations de parrainage.
- Assurer la validation physique des signatures.
- Permettre aux parrains de révoquer une signature selon les règles établies.
- Fournir au bureau de la promotion 25 des outils de suivi et de gestion.

## 1.3 Participants

- Promotion 25 INP : parrains et marraines.
- Promotion 26 INP : filleuls.

---

# 2. UTILISATEURS ET RÔLES
## 2.1 Administrateur

L'administrateur assure la gestion générale de la plateforme.

Responsabilités prévues :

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

---

# 4. ORGANISATION DU DÉPÔT GITHUB

- Nom du dépôt : `parrainage-stic`
- Compte GitHub : `danielkoffi191-maker`
- Branche principale et unique : `main`
- Branche distante : `origin/main`

Dépôt GitHub :
https://github.com/danielkoffi191-maker/parrainage-stic

---

# 5. REPARTITION DES RESPONSABILITES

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
Responsable de l'Espace parrain : suivi et révocation.

- Page de connexion du parrain : parrain/connexion.
- Tableau de bord : liste de tous les filleuls du parrain, avec le statut de chaque parrainage.
- Statistiques du parrain : nombre de filleuls en attente, signés, révoqués.
- Bouton « Révoquer » sur un parrainage signé : confirmation, puis ressaisie du mot de passe de signature.
- Écran de confirmation à chaque changement de statut, avec horodatage.
- Page « Ce n'était pas moi », ouverte depuis l'e-mail de signature.
- Pages responsives, testées sur mobile et ordinateur.

### COULIBALY ZIE IBRAHIM MALICK
Responsable de l'espace filleul.

- Inscription et connexion du filleul : (auth)/inscription, (auth)/connexion.
- Page d'attente de validation par l'administrateur : (auth)/en-attente.
- Tableau de bord filleul : statistiques (en attente, signés, révoqués) et leur évolution.
- Annuaire des parrains : liste complète, filtre, tri, coordonnées.
- Fiche d'un parrain : informations disponibles et statut du parrainage.
- Bouton « Signer » : fenêtre de confirmation, puis champ masqué pour le mot de passe de signature, saisi par le parrain présent.
- Pages responsives, testées sur mobile et ordinateur.

### KEBE ORLI GIFT TRESOR
Responsable de Comptes parrain, mots de passe, e-mails.

- Création de compte sur invitation : parrain/creer-compte et la route api/parrain/creer-compte.
- Explication à l'écran que le mot de passe de connexion et le mot de passe de signature sont deux mots de passe distincts, et pourquoi.
- Réinitialisation séparée du mot de passe de connexion et du mot de passe de signature : parrain/mot-de-passe-signature.
- Modèles HTML des e-mails : invitation, bienvenue, confirmation de signature, notification de révocation, alerte.
- Pages responsives, testées sur mobile et ordinateur.

### KOUADIO YAO N'DA KONAN BORIS
Responsable du Back-office administrateur.

- Connexion du coordinateur (rôle admin).
- Tableau de bord : vue d'ensemble de tous les parrainages, filtre par statut et par promotion (25 INP ou 26 INP), statistiques globales (taux de signature, nombre de révocations).
- Validation ou refus des inscriptions de filleuls : admin/inscriptions.
- Vue nominative des parrains : repérer ceux qui n'ont pas encore signé, pour une relance manuelle ciblée.
- Historique des révocations et des changements de statut : admin/journal.
- Déblocage des parrainages verrouillés : admin/securite.
- Import initial de la liste des parrains, en lien avec Personne 5.
- Export CSV des données pour le suivi hors plateforme.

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

# 12. CONVENTIONS DE DÉVELOPPEMENT
## 12.1 Règles de collaboration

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

# 15. OBJECTIF FINAL

Mettre à disposition une plateforme centralisée, sécurisée et simple d'utilisation pour assurer la gestion du programme de parrainage des promotions TS STIC 25 INP – 26 INP.

**Dépôt GitHub :**

https://github.com/danielkoffi191-maker/parrainage-stic
---
**PLATEFORME DE PARRAINAGE TS STIC 25 INP – 26 INP**

*Un outil numérique pour faciliter le parrainage, renforcer les relations entre promotions et assurer un suivi fiable des signatures.*
