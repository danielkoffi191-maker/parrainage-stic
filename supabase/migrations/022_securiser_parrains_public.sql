-- Migration 022 : vue parrains_public en lecture seule (+ colonne promotion)
--
-- PROPOSITION (KARAMOKO HASSAN) — à valider par Koffi avant tout déploiement.
--
-- 1) FAILLE DE SÉCURITÉ
--    La vue parrains_public (migration 005) est une vue simple sur public.profiles,
--    donc modifiable automatiquement par PostgreSQL. Elle s'exécute avec les droits
--    de son propriétaire (security_invoker = false) : la RLS de profiles ne
--    s'applique pas. Or le rôle authenticated a reçu sur cette vue les droits
--    INSERT, UPDATE, DELETE, TRUNCATE… (droits par défaut du schéma public).
--    Constaté en local : un filleul validé peut exécuter
--      UPDATE public.parrains_public SET telephone = '…' WHERE id = '<parrain>';
--    et modifier le profil d'un parrain (idem pour DELETE).
--    Correction : retirer tous les droits puis ne redonner que SELECT.
--
-- 2) COLONNE promotion
--    La liste des parrains de l'espace filleul affiche et trie par promotion.
--    Ajout de p.promotion EN FIN de vue (CREATE OR REPLACE VIEW n'autorise que
--    l'ajout de colonnes à la fin). Aucune donnée sensible.

CREATE OR REPLACE VIEW public.parrains_public
WITH (
    security_invoker = false,
    security_barrier = true
)
AS
SELECT
    p.id,
    p.nom,
    p.prenom,
    p.genre,
    p.telephone,
    p.chambre,
    p.valide,
    p.promotion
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

-- Lecture seule : aucun droit d'écriture pour personne côté site.
REVOKE ALL ON public.parrains_public FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.parrains_public TO authenticated;
