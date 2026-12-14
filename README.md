# PLATEFORME DE PARRAINAGE TS STIC 25 INP – 26 INP

**Application web de gestion du programme de parrainage entre les étudiants de la promotion 25 INP et ceux de la promotion 26 INP (TS - STIC).**
---
# 1. PRÉSENTATION GÉNÉRALE
## 1.1 Contexte

La plateforme de parrainage TS STIC a pour objectif de faciliter l'organisation, le suivi et la gestion du programme de parrainage entre les étudiants des promotions TS STIC 25 INP et TS STIC 26 INP.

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
- Révoquer une signature selon les règles définies (mot de passe de signature exigé).
- Modifier ses coordonnées (téléphone et chambre).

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
| Hébergement du site | Vercel (avec Vercel Web Analytics) |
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

Site en production :
https://parrainagets-stic.app

## 4.2 Structure générale du projet

```text
parrainage-stic/
│
├── .gitignore
├── README.md
├── package.json
├── package-lock.json
│
├── docs/
│   └── guides/
│       ├── 1_Guide_Filleul.md
│       ├── 2_Guide_Parrain.md
│       └── 3_Guide_Administrateur.md
│
├── supabase/
│   ├── .gitignore
│   ├── config.toml
│   ├── seed.sql                      (données de test, base locale uniquement)
│   ├── templates/
│   │   └── recovery.html             (e-mail « mot de passe oublié » aux couleurs STIC)
│   │
│   ├── functions/                    (chaque dossier : index.ts + deno.json)
│   │   ├── notifier-signature/
│   │   ├── traiter-notifications/
│   │   ├── revoquer-signature/
│   │   ├── inscription-parrain/
│   │   ├── refuser-inscription/
│   │   ├── reinitialiser-signature/
│   │   └── definir-mot-de-passe-signature/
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
│       ├── 015_create_revoquer.sql
│       ├── 016_create_filleuls_du_parrain.sql
│       ├── 017_create_modifier_profil_parrain.sql
│       ├── 018_revoquer_avec_mot_de_passe.sql
│       ├── 019_create_inscrire_parrain.sql
│       ├── 020_reinitialiser_signature.sql
│       ├── 021_changer_mdp_signature.sql
│       ├── 022_securiser_parrains_public.sql
│       ├── 023_ajouter_parrain.sql
│       ├── 024_parrainages_automatiques.sql
│       ├── 025_corrections_et_optimisations.sql
│       ├── 026_inscription_nom_parrain.sql
│       ├── 027_unicite_nom_prenom_parrain.sql
│       ├── 028_modifier_pseudo_parrain.sql
│       ├── 029_blocage_journal_deblocage_admin.sql
│       ├── 030_disponibilite_email_telephone.sql
│       └── 031_limite_frequence_appels.sql
│
└── web/
    ├── .gitignore
    ├── package.json
    ├── package-lock.json
    ├── next.config.ts                (en-têtes de sécurité, allowedDevOrigins)
    ├── proxy.ts
    ├── tsconfig.json
    ├── eslint.config.mjs
    ├── public/
    │   ├── logo-tic-jour.png         (logo pour fond clair)
    │   ├── logo-tic-nuit.png         (logo pour fond bleu marine)
    │   └── equipe/                   (photos de l'équipe, page « À propos »)
    └── src/
        ├── app/
        │   ├── page.tsx                    (accueil)
        │   ├── acces/                      (choix de l'espace : filleul ou parrain)
        │   ├── a-propos/                   (présentation de l'équipe)
        │   ├── (auth)/
        │   │   ├── connexion/              (connexion filleul)
        │   │   ├── connexion/en-attente/   (page commune « En attente de validation »)
        │   │   ├── inscription/            (inscription filleul)
        │   │   ├── mot-de-passe-filleul/   (mot de passe oublié filleul)
        │   │   └── nouveau-mot-de-passe-filleul/
        │   ├── filleul/
        │   │   ├── tableau-de-bord/
        │   │   └── parrains/ et parrains/[id]/   (annuaire, fiche, bouton « Signer »)
        │   ├── parrain/
        │   │   ├── connexion/              (connexion parrain et admin)
        │   │   ├── tableau-de-bord/        (filleuls, révocation, profil)
        │   │   ├── creer-compte/
        │   │   ├── nouveau-mot-de-passe/
        │   │   ├── mot-de-passe-signature/
        │   │   └── nouveau-mot-de-passe-signature/
        │   ├── admin/
        │   │   ├── dashboard/  inscriptions/  inscrits/
        │   │   └── parrains/  journal/  securite/
        │   ├── layout.tsx
        │   └── globals.css           (couleurs de la charte, mode jour/nuit)
        │
        ├── components/
        │   ├── Logo.tsx              (logo jour/nuit automatique)
        │   ├── BoutonTheme.tsx       (bouton jour/nuit)
        │   ├── ChampMdpSignature.tsx (champ masqué, jamais enregistré par le navigateur)
        │   ├── RafraichissementAuto.tsx (relecture des données toutes les 30 s)
        │   └── EnTeteEspace.tsx, CercleStatistiques.tsx, BoutonThemeFlottant.tsx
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

## 6.6 Table `limites_appels`
Enregistre les appels aux fonctions publiques (inscription parrain, mot de passe de signature oublié) pour limiter leur fréquence (migration 031).
Aucun accès depuis le site : seules les fonctions Edge l'utilisent, via `autoriser_appel()`.

---

# 7. FONCTIONS BACKEND

Les opérations sensibles sont centralisées dans des fonctions SQL et des fonctions Edge.

## 7.1 Fonctions SQL

| Fonction | Responsabilité |
|---|---|
| `current_user_role()` | Récupérer le rôle de l'utilisateur. |
| `ajouter_parrain()` | Ajouter un parrain ou une marraine. |
| `signer()` | Traiter la validation d'une signature (accepte aussi un parrainage révoqué depuis au moins une semaine, migration 024). |
| `revoquer()` | Révoquer une signature après vérification du mot de passe de signature (migration 018). |
| `modifier_profil_parrain()` | Permettre au parrain connecté de modifier son téléphone et sa chambre (migration 017). |
| `changer_mdp_signature()` | Changer son mot de passe de signature en donnant l'ancien ; 3 échecs → blocage 24 h (migration 021). |
| `modifier_pseudo_parrain()` | Le parrain connecté choisit ou modifie son pseudo, 3 à 30 caractères, unique (migration 028, onglet « Mon profil »). |
| `debloquer_parrainage()` | Débloquer un parrainage bloqué (admin uniquement) ; inscrit `deblocage` au journal (migration 029). |
| `valider_inscription()` | Valider un filleul ou un parrain (admin uniquement) ; crée ses parrainages en attente (migrations 024 et 025). |
| `inscrire_parrain()` | Créer le profil d'un parrain qui s'inscrit (non validé) et stocker son mot de passe de signature haché (migrations 019 et 026). |
| `demarrer_reinitialisation_signature()` | Enregistrer un jeton haché pour le « mot de passe de signature oublié » (migration 020). |
| `definir_mdp_signature()` | Vérifier le jeton reçu par e-mail et enregistrer le nouveau mot de passe de signature (migration 020). |
| `verifier_disponibilite_inscription()` | Avant une inscription : refuser un e-mail déjà utilisé ou un téléphone d'un compte validé (migration 030). |
| `normaliser_telephone()` | Ramener « 07 00 00 00 00 », « +225 0700000000 », etc. au même numéro (migration 030). |
| `autoriser_appel()` | Limiter la fréquence des appels aux fonctions publiques (migration 031, fonctions Edge uniquement). |
| `reclamer_notifications()` | Récupérer les notifications à traiter. |

Déclencheurs : `inscription_filleul` crée le profil filleul non validé à l'inscription et `parrainages_a_la_validation` crée un parrainage `en_attente` entre chaque filleul validé et chaque parrain / marraine validé (migration 024) ; `telephone_disponible` refuse un profil portant le numéro d'un compte déjà validé (migration 030).

La vue `parrains_public` ne montre que les parrains **validés**, sans nom ni prénom mais avec leur pseudonyme `nom_parrain`, et est en **lecture seule** (migrations 022 et 025) : toute nouvelle version doit garder ce filtre et refaire `REVOKE ALL` puis `GRANT SELECT`. Les politiques RLS appellent `(SELECT public.current_user_role())` une seule fois par requête (migration 025).

Vue utilisée par l'espace parrain :

| Vue | Responsabilité |
|---|---|
| `filleuls_du_parrain` | Donner au parrain connecté le nom, le prénom et la promotion de **ses** filleuls uniquement (migration 016). |

## 7.2 Fonctions Edge

### `notifier-signature`
- Reçoit une demande de signature.
- Vérifie l'identité de l'utilisateur.
- Valide les données reçues.
- Appelle la fonction SQL `signer()`.
- Transmet les événements nécessaires au système de notifications.

### `traiter-notifications`
- Récupère les notifications en attente.
- Construit les e-mails (charte TIC, version HTML et version texte).
- Ajoute dans l'e-mail du parrain les informations du filleul et l'encadré « Ce n'était pas moi ».
- Communique avec Resend.
- Met à jour l'état des notifications.
- Gère les tentatives et les échecs.

### `revoquer-signature`
- Vérifie l'identité de l'utilisateur.
- Contrôle les données de la demande : `parrainage_id` et `mdp_signature` (obligatoire).
- Appelle la fonction SQL `revoquer()`.
- Retourne le résultat de l'opération :

| Code | Signification |
|---|---|
| `ok` | Signature révoquée. |
| `mdp_invalide` | Mot de passe de signature incorrect. |
| `bloque` | Trop de tentatives : parrainage bloqué jusqu'au déblocage par un admin. |
| `statut_invalide` | Le parrainage n'est pas signé. |
| `acces_refuse` | Le parrainage n'appartient pas au parrain connecté. |
| `erreur_configuration` | Aucun mot de passe de signature n'est configuré pour ce parrain. |

### `inscription-parrain` (publique)
- Inscription d'un parrain ou d'une marraine : crée le compte (mot de passe de connexion, 8 caractères minimum) puis appelle `inscrire_parrain()`.
- Refuse un e-mail déjà utilisé, un téléphone d'un compte validé, un pseudo ou un nom déjà pris.
- Codes : `ok`, `email_existe`, `telephone_existe`, `pseudo_existe`, `nom_existe`, `trop_de_demandes`, `donnees_invalides`, `erreur`.

### `refuser-inscription` (admin)
- Vérifie que l'appelant est un administrateur et que le compte n'est pas encore validé.
- Envoie l'e-mail « inscription refusée », puis supprime le compte (la personne peut se réinscrire).

### `reinitialiser-signature` (publique)
- « Mot de passe de signature oublié » : envoie un e-mail avec un lien construit à partir du secret `SITE_URL`, jamais d'une adresse envoyée par le navigateur.
- Répond toujours `ok`, même si l'adresse n'a pas de compte ; `trop_de_demandes` au-delà de 3 demandes par heure et par adresse, ou 10 par heure et par IP.

### `definir-mot-de-passe-signature` (publique)
- Reçoit le jeton de l'e-mail et le nouveau mot de passe de signature, puis appelle `definir_mdp_signature()`.
- Codes : `ok`, `jeton_invalide`, `jeton_expire`, `donnees_invalides`.

Les fonctions publiques n'acceptent, depuis un navigateur, que les appels venant du site officiel (secret `SITE_URL`).

**Ordre de déploiement :** toujours appliquer la migration d'abord, puis déployer la fonction Edge qui en dépend.

---

# 8. FONCTIONNEMENT DU PARRAINAGE

## 8.1 Parcours général

```text
INSCRIPTION DU FILLEUL            profil créé non validé
          |
          v
VALIDATION PAR L'ADMIN            /admin/inscriptions → valider_inscription()
                                  (ou refus → refuser-inscription : e-mail puis suppression du compte)
          |
          v
EN ATTENTE CHEZ TOUS LES PARRAINS un parrainage en_attente par parrain / marraine validé
          |
          v
SIGNATURE PHYSIQUE                fiche du parrain → « Signer » → notifier-signature → signe
          |
          v
NOTIFICATIONS                     e-mails au filleul, au parrain et aux admins
          |
          v
RÉVOCATION (facultative)          tableau de bord parrain → revoque
          |
          v
NOUVELLE SIGNATURE                possible une semaine après la révocation
```

Un filleul peut être signé par plusieurs parrains : chaque parrainage évolue séparément. Les administrateurs se connectent sur la page de connexion parrain (`/parrain/connexion`) et sont redirigés vers `/admin/dashboard`.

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

Règles (migration 029), communes à la signature et à la révocation d'un même parrainage :

- Trois mots de passe de signature faux d'affilée, ou cinq au total : le parrainage est **bloqué**.
- Il le reste **jusqu'au déblocage par un administrateur** (back-office → Sécurité → « Débloquer », fonction `debloquer_parrainage()`). Plus de déblocage automatique.
- Journal : « mdp_invalide » à chaque erreur, puis « bloque » **une seule fois**, au moment du blocage. Pendant le blocage, les nouveaux essais renvoient « bloque » sans rien ajouter au journal. Le déblocage y est inscrit (action `deblocage`).
- Le déblocage remet à zéro les échecs consécutifs ; les échecs cumulés sont gardés.

## 8.4 Révocation

Un parrain peut révoquer une signature qui le concerne.

Le changement d'état est :

```text
en_attente → signe → revoque → (une semaine plus tard) signe
```
Le même parrain peut signer à nouveau **une semaine après la révocation** (contrôlé par `signer()`, migration 024). Avant ce délai, la signature renvoie `statut_invalide`.

La révocation exige le **mot de passe de signature** du parrain. Les mêmes règles de blocage que la signature s'appliquent, avec les mêmes compteurs sur le parrainage :

- mêmes blocages que la signature (voir 8.3) : bloqué jusqu'au déblocage par un admin ;
- le blocage n'est inscrit qu'une fois dans `journal_signatures`.

## 8.5 Espace parrain (interface)

| Page | Rôle |
|---|---|
| `/parrain/connexion` | Connexion avec l'e-mail et le **mot de passe de connexion**. Vérifie que le compte est un parrain validé. |
| `/parrain/tableau-de-bord` | Espace du parrain, en deux onglets (voir ci-dessous). |
| `/connexion/en-attente?role=parrain` | Page commune (filleul / parrain) affichée quand le compte n'est pas encore validé. |

Après la connexion :

- un compte parrain validé arrive sur le tableau de bord ;
- un compte non validé est redirigé vers la page « En attente de validation » ;
- un compte qui n'est pas un parrain est refusé, avec un lien vers la connexion filleul.

**Onglet « Mes filleuls »**

- Liste des filleuls avec leur statut et la date correspondante.
- Filtres par statut et **recherche par nom** (sans tenir compte des accents ni des majuscules).
- Bouton **Révoquer** sur les parrainages signés : fenêtre de confirmation, saisie du mot de passe de signature, puis écran de confirmation avec la date et l'heure.

**Onglet « Mon profil »**

- Nom, prénom, e-mail et rôle en lecture seule (gérés par l'administrateur).
- Téléphone et chambre modifiables via `modifier_profil_parrain()`.
- Changement du mot de passe de connexion (Supabase Auth). Le mot de passe de signature n'est pas modifié ici.

**Règles respectées**

- Aucune écriture directe dans les tables : uniquement des fonctions SQL et des fonctions Edge.
- Toutes les erreurs sont affichées en français.
- Pages testées sur mobile et sur ordinateur, en mode jour et en mode nuit.
- La déconnexion recharge complètement la page pour effacer les données gardées en mémoire.
- Le mot de passe de signature est toujours masqué et le navigateur ne propose ni de l'enregistrer ni de l'afficher (`<ChampMdpSignature />`).
- Les données se mettent à jour toutes les 30 secondes et au retour sur l'onglet, sans recharger la page ni effacer les champs (`<RafraichissementAuto />`, aussi utilisé dans les espaces filleul et admin).

## 8.6 Lien « Ce n'était pas moi »

Après chaque signature, le parrain reçoit un e-mail contenant les informations du filleul (nom, promotion, chambre, téléphone, date de signature) et un bouton **« Révoquer cette signature »**.

Ce bouton ouvre :

```text
/parrain/tableau-de-bord?parrainage=<identifiant du parrainage>
```

- Si le parrain n'est pas connecté, il passe par la page de connexion puis revient automatiquement sur ce lien (paramètre `?suite=`, limité aux pages `/parrain/…`).
- Le filleul concerné est encadré en jaune et un bandeau propose de révoquer la signature.
- Le bandeau disparaît après la révocation, avec la croix ×, ou au rechargement de la page.

## 8.7 Charte graphique et mode jour / nuit

| Rôle | Couleur |
|---|---|
| Fond en mode nuit (bleu marine du logo) | `#172A40` |
| Accent : boutons, liens (jaune du logo) | `#F4C01F` |
| Jaune au survol | `#E0AD0F` |
| Titres sur fond clair | `#16235C` |

- Mode jour : fond blanc. Mode nuit : fond bleu marine.
- Au premier chargement, le site suit le réglage de l'appareil ; ensuite, le choix fait avec le bouton jour/nuit est gardé dans le navigateur.
- Les couleurs sont disponibles comme classes Tailwind : `bg-fond`, `bg-carte`, `text-titre`, `text-texte`, `text-texte-doux`, `bg-accent`, `hover:bg-accent-survol`, `text-sur-accent`, `border-bordure`, `bg-champ`, `text-erreur`, `bg-erreur-fond`.
- Composants réutilisables : `<Logo />` (choisit tout seul la version jour ou nuit) et `<BoutonTheme />` (flottant par défaut, ou `<BoutonTheme integre />` dans un en-tête).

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

Le traitement automatique est programmé toutes les minutes (tâche `pg_cron` : `traiter-notifications-chaque-minute`).

La limite de tentatives est fixée à cinq.

Secrets de la fonction `traiter-notifications` :

| Secret | Rôle |
|---|---|
| `RESEND_API_KEY` | Clé d'envoi Resend (obligatoire). |
| `SITE_URL` | Adresse publique du site, pour le bouton « Révoquer cette signature ». Sans elle, l'e-mail est envoyé sans bouton. |
| `LOGO_URL` | Adresse publique du logo de l'e-mail (par exemple dans le stockage Supabase). Sans elle, le logo est cherché sur `SITE_URL`. |

```bash
supabase secrets set SITE_URL=https://adresse-du-site LOGO_URL=https://…/logo-tic-nuit.png
```

Le logo ne peut pas s'afficher depuis une adresse `localhost` : les messageries doivent pouvoir le télécharger sur Internet.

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

## 10.4 Protections ajoutées après l'audit de sécurité

- En-têtes HTTP (`next.config.ts`) : le site ne peut pas être affiché dans une autre page (`X-Frame-Options: DENY`, `frame-ancestors 'none'`), `nosniff`, `Referrer-Policy`, caméra / micro / position désactivés.
- Fonctions publiques limitées en fréquence (migration 031) et appelables seulement depuis le site officiel.
- Liens des e-mails construits avec le secret `SITE_URL` ; textes insérés dans les e-mails échappés.
- Inscription refusée si l'e-mail est déjà utilisé ou si le téléphone appartient à un compte validé (migration 030).

## 10.5 Journalisation

Les opérations sensibles sont enregistrées dans le journal des signatures.

## 10.6 Règle fondamentale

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

## 11.7 Base de données locale (Docker)

Une copie complète de la base peut tourner sur l'ordinateur pour tester sans toucher aux données de l'équipe.

Prérequis : **Docker Desktop** installé et ouvert.

Depuis la racine `parrainage-stic` :

```bash
./web/node_modules/.bin/supabase start       # démarre la base locale
./web/node_modules/.bin/supabase db reset    # recrée la base : migrations 001 → 031 + seed.sql
```

Studio local : http://127.0.0.1:54323

Dans `web/.env.local`, utiliser les valeurs affichées par `supabase start` :

```env
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<clé publishable locale>
```

Pour revenir à la base de l'équipe, remettre ses valeurs puis **redémarrer `npm run dev`**.

**Comptes de test créés par `seed.sql`** (mot de passe de connexion : `test1234`) :

| Compte | Rôle | Détail |
|---|---|---|
| `parrain@test.com` | parrain | mot de passe de signature : `signature1234` |
| `marraine@test.com` | marraine | mot de passe de signature : `signature1234` |
| `admin@test.com` | administrateur | se connecte sur `/parrain/connexion` |
| `aya@test.com` | filleule | signé avec le parrain |
| `marie@test.com` | filleule | révoqué il y a 3 jours (nouvelle signature impossible) |
| `yao@test.com` | filleul | révoqué il y a 8 jours (peut être signé à nouveau) |
| `ismael@test.com`, `fatou@test.com`, `awa@test.com` | filleuls | en attente |
| `nouveau@test.com` | filleul | non validé, à valider dans `/admin/inscriptions` |

Chaque filleul validé est aussi « en attente » chez la marraine.

**Fonctions Edge en local** (nécessaires pour la révocation et les e-mails) :

```bash
./web/node_modules/.bin/supabase functions serve --env-file supabase/functions/.env
```

- Une seule commande `functions serve` à la fois.
- Lancer `db reset` **avant** `functions serve` (le reset redémarre les conteneurs).
- `supabase/functions/.env` contient `RESEND_API_KEY`, `SITE_URL`, `LOGO_URL` et n'est jamais publié sur GitHub.

**Tester sur un téléphone** (même réseau Wi-Fi) : remplacer `127.0.0.1` par l'adresse réseau de l'ordinateur (ligne `Network` de `npm run dev`) dans `NEXT_PUBLIC_SUPABASE_URL`, redémarrer `npm run dev`, puis ouvrir `http://<adresse>:3000` sur le téléphone. Les adresses du réseau local sont autorisées dans `next.config.ts` (`allowedDevOrigins`).

## 11.8 Appliquer les migrations sur la base de l'équipe

Les commandes visent la base **locale** par défaut. L'option `--remote` vise la base de l'équipe.

```bash
./web/node_modules/.bin/supabase link --project-ref sgoefbqqutwdgxrjmzmd
./web/node_modules/.bin/supabase migration list --remote
./web/node_modules/.bin/supabase db push --remote --dry-run   # vérification, ne modifie rien
./web/node_modules/.bin/supabase db push --remote             # après validation du responsable base de données
./web/node_modules/.bin/supabase functions deploy <nom-de-la-fonction>
```

`seed.sql` n'est jamais appliqué sur la base de l'équipe.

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

# 14. ÉTAT D'AVANCEMENT DU PROJET

Les éléments suivants ont déjà été réalisés ou configurés :

- Dépôt GitHub `parrainage-stic`.
- Organisation Git simplifiée avec une seule branche : `main`.
- Synchronisation de la branche locale `main` avec `origin/main`.
- Base de données PostgreSQL.
- Migrations 001 à 031, toutes appliquées sur la base de l'équipe.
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
- Charte graphique TIC : logo, couleurs, mode jour / nuit.
- Espace parrain : connexion, tableau de bord, recherche, révocation avec mot de passe de signature, onglet « Mon profil ».
- Page commune « En attente de validation ».
- E-mail de signature au parrain avec le lien « Ce n'était pas moi ».
- Base de données locale (Docker) avec données de test (`seed.sql`).
- Textes parrain / marraine selon le genre ; changement et oubli du mot de passe de signature dans « Mon profil ».
- Parcours complet : inscription filleul → validation admin → en attente chez tous les parrains → signature → révocation → nouvelle signature après une semaine.
- Vue `parrains_public` en lecture seule (faille d'écriture corrigée, migration 022).
- Refus d'une inscription par l'admin, avec e-mail (`refuser-inscription`).
- Mot de passe oublié filleul (page dédiée et e-mail aux couleurs STIC) ; mot de passe de signature oublié (lien basé sur `SITE_URL`, même gabarit d'e-mail).
- Inscription refusée pour un e-mail ou un téléphone déjà utilisé (migration 030) ; limite de fréquence des fonctions publiques (migration 031).
- Back-office : page « Inscrits » (comptes validés) avec export CSV, colonne « Nom parrain ».
- Rafraîchissement automatique des pages filleul, parrain et admin.
- Pages « Accès » (choix de l'espace) et « À propos » (équipe).
- Site en production sur Vercel (https://parrainagets-stic.app), avec Vercel Web Analytics.
- Guides d'utilisation dans `docs/guides/` : filleul, parrain, administrateur.

Le développement est centralisé sur la branche `main`, qui constitue l'unique branche locale et distante du dépôt.

---

# 15. OBJECTIF FINAL

Mettre à disposition une plateforme centralisée, sécurisée et simple d'utilisation pour assurer la gestion du programme de parrainage des promotions TS STIC 25 INP – 26 INP.

**Dépôt GitHub :**

https://github.com/danielkoffi191-maker/parrainage-stic
---
**PLATEFORME DE PARRAINAGE TS STIC 25 INP – 26 INP**

*Un outil numérique pour faciliter le parrainage, renforcer les relations entre promotions et assurer un suivi fiable des signatures.*
