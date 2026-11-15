# Back-office administrateur

Pages réservées au coordinateur (rôle `admin`). Branche : `feature/frontend-admin`.

**État actuel : toutes les pages utilisent des données fictives** (dossier `src/lib/admin/*-fictif*.ts`). Aucune n'est encore reliée à Supabase, et aucune écriture ne passe par la base.

## Pages

| Route | Contenu |
|---|---|
| `/admin/dashboard` | Statistiques, filtres statut et promotion, export CSV |
| `/admin/inscriptions` | Validation ou refus des filleuls inscrits |
| `/admin/parrains` | Onglets Parrains et Filleuls, recherche, repérage des « sans signature » |
| `/admin/journal` | Journal d'audit avec filtre par type d'action |
| `/admin/securite` | Parrainages verrouillés et déblocage manuel |

## Organisation du code

- `src/app/admin/layout.tsx` et `NavigationAdmin.tsx` : cadre et menu communs.
- `src/app/admin/loading.tsx` et `error.tsx` : écrans de chargement et d'erreur.
- `src/lib/admin/types.ts` : types qui reprennent les colonnes de la base.
- `src/lib/admin/csv.ts` : génération et téléchargement du CSV.
- `src/lib/admin/codes-retour.ts` : traduction des codes de retour SQL.

## Lancer le site

```
cd web
npm install
npm run dev
```

Il faut un fichier `web/.env.local` avec l'URL Supabase et la clé publishable (à demander à l'équipe, jamais sur GitHub).

## Reste à faire pour le branchement à la vraie base

- Remplacer chaque import `*-fictif*` par une requête Supabase.
- Protéger `/admin/*` : réservé aux profils `role = 'admin'` et `valide = true`.
- Fonctions SQL nécessaires : valider ou refuser un filleul, débloquer un parrainage verrouillé (avec inscription dans le journal).
- Aucune écriture directe dans les tables depuis le client : tout passe par les fonctions SQL.