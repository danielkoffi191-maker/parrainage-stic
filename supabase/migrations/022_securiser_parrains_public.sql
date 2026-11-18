-- =====================================================================
-- Migration 022 : vue parrains_public en lecture seule
--
-- Objectif : un filleul validé voit les parrains SANS leur nom ni prénom.
-- Il voit : id, genre, telephone, chambre, valide, promotion, nom_parrain.
--
-- 1) SÉCURITÉ (proposition KARAMOKO HASSAN, reprise)
--    La vue s'exécute avec les droits de son propriétaire. Sans correction,
--    le rôle authenticated peut UPDATE / DELETE sur la vue. On retire tout,
--    puis on ne redonne que SELECT.
--
-- 2) COLONNES
--    nom et prenom sont retirés. nom_parrain est ajouté (migration 016).
--    DROP + CREATE, car CREATE OR REPLACE ne peut pas supprimer de colonnes.
--
-- À valider par KOFFI avant déploiement.
-- Dépend de la migration 016 (colonne nom_parrain).
-- =====================================================================

-- Garde-fou : la colonne doit exister avant la vue
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS nom_parrain text;

DROP VIEW IF EXISTS public.parrains_public;

CREATE VIEW public.parrains_public
WITH (
    security_invoker = false,
    security_barrier = true
)
AS
SELECT
    p.id,
    p.genre,
    p.telephone,
    p.chambre,
    p.valide,
    p.promotion,
    p.nom_parrain
FROM public.profiles AS p
WHERE
    p.role = 'parrain'
    AND EXISTS (
        SELECT 1
        FROM public.profiles AS utilisateur
        WHERE utilisateur.id = (SELECT auth.uid())
          AND utilisateur.role IN ('filleul', 'admin')
          AND utilisateur.valide = TRUE
    );

-- Lecture seule : aucun droit d'écriture côté site
REVOKE ALL ON public.parrains_public FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.parrains_public TO authenticated;

-- Vérification : ni nom ni prenom ne doivent apparaître
SELECT column_name
FROM information_schema.columns
WHERE table_schema = 'public' AND table_name = 'parrains_public'
ORDER BY ordinal_position;