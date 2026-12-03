# Guide de la plateforme (vue d'ensemble et administration)

**Plateforme de parrainage TS STIC 25 INP – 26 INP**

Ce guide décrit l'ensemble du site. Il s'adresse en priorité à l'administrateur, qui doit connaître les trois espaces pour aider les utilisateurs.

Les guides détaillés pour les utilisateurs sont disponibles séparément :
- `1_Guide_Filleul.md` : pour les étudiants de la promotion 26 INP ;
- `2_Guide_Parrain.md` : pour les étudiants de la promotion 25 INP.

## Vue d'ensemble

La plateforme permet aux étudiants de 26 INP (filleuls) de faire valider leur parrainage par ceux de 25 INP (parrains et marraines). Chaque parrainage est confirmé par une signature : le parrain saisit lui-même son mot de passe de signature sur le téléphone du filleul.

Pour commencer, on ouvre le site, on clique sur **Connectez-vous**, puis on choisit son espace : **Espace filleul(e)** ou **Espace parrain / marraine**.

| Espace | Ce qu'on y fait |
|---|---|
| **Filleul** | Inscription, liste des parrains, demande de signature |
| **Parrain / marraine** | Création de compte, deux mots de passe, signature, révocation |
| **Administrateur** | Validation des inscriptions, suivi, déblocage, export |

## Les trois statuts d'un parrainage

| Statut | Signification |
|---|---|
| **En attente** | Le parrainage existe, mais le parrain ne l'a pas encore signé. |
| **Signé** | Le parrain a validé le parrainage avec son mot de passe de signature. |
| **Révoqué** | Le parrain a annulé sa signature. Une nouvelle signature est possible après une semaine. |

## Espace administrateur

### 1. Se connecter

L'administrateur se connecte depuis **Espace parrain / marraine**, avec son e-mail et son mot de passe. Il est envoyé automatiquement vers le back-office.

Le menu donne accès à cinq pages : **Tableau de bord**, **Inscriptions**, **Parrains**, **Journal** et **Sécurité**.

### 2. Tableau de bord

Vue d'ensemble :
- nombre de parrainages ;
- taux de signature ;
- liste de tous les parrainages (filleul, parrain, promotion, statut, date de signature), filtrable par promotion.

Le bouton **Exporter en CSV** télécharge la liste au format CSV, ouvrable dans Excel.

### 3. Inscriptions : valider ou refuser un compte

1. Ouvrez **Inscriptions** : les comptes en attente s'affichent avec leurs coordonnées, leur promotion et leur date d'inscription.
2. Vérifiez que la personne fait bien partie de la filière.
3. Cliquez sur **Valider** : le compte est activé. Pour un filleul, un parrainage « en attente » est créé avec chaque parrain et marraine.
4. Ou cliquez sur **Refuser** : un e-mail est envoyé à la personne, et son compte est supprimé définitivement.

> **Attention :** un compte déjà validé ne peut plus être refusé. Vérifiez avant de valider.

### 4. Parrains et filleuls

La page **Parrains** présente deux onglets, **parrains** et **filleuls**. Pour chaque personne : ses coordonnées et le nombre de parrainages signés, en attente et révoqués.

Une recherche par nom et un filtre « avec signature / sans signature » permettent de repérer ceux qui n'ont encore rien signé, pour une relance ciblée.

### 5. Journal

Le **Journal** garde l'historique de toutes les actions : signatures, révocations, tentatives échouées, blocages et déblocages, avec la date, le filleul, le parrain et le résultat.

Il sert à vérifier une situation en cas de litige.

### 6. Sécurité : débloquer un parrainage

Après 3 mots de passe de signature faux de suite, ou 5 au total, un parrainage est **verrouillé**. La page **Sécurité** liste les parrainages verrouillés, avec le nombre d'échecs.

1. Contactez le parrain et le filleul pour comprendre ce qui s'est passé.
2. Si la situation est normale (simple erreur de frappe), cliquez sur **Débloquer**.

> **Attention :** des échecs répétés peuvent signaler qu'une personne essaie de deviner un mot de passe de signature. Consultez le **Journal** avant de débloquer.

## Rappel

- Ne communiquez jamais vos identifiants.
- Ne demandez jamais un mot de passe de signature.
- La signature est une **confirmation d'engagement**. Elle n'est pas une signature électronique certifiée.