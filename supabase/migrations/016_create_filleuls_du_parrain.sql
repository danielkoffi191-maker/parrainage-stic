-- Migration 016 : vue des filleuls d'un parrain
--
-- PROPOSITION (frontend parrain) — à relire et appliquer par le responsable base de données.
--
-- Problème : la politique "profiles_select_own" ne laisse un parrain lire que son
-- propre profil. Il voit ses parrainages mais pas le nom de ses filleuls.
-- Cette vue expose uniquement nom, prénom et promotion des filleuls du parrain
-- connecté (même principe que la vue parrains_public de la migration 005).
-- Aucune donnée sensible (email, téléphone, chambre, compteurs d'échecs, IP).

CREATE OR REPLACE VIEW public.filleuls_du_parrain
WITH (
    security_invoker = false,
    security_barrier = true
)
AS
SELECT
    pa.id AS parrainage_id,
    pa.statut,
    pa.date_creation,
    pa.date_signature,
    pa.date_revocation,
    f.id AS filleul_id,
    f.nom,
    f.prenom,
    f.promotion
FROM public.parrainages AS pa
JOIN public.profiles AS f
    ON f.id = pa.filleul_id
WHERE
    pa.parrain_id = (SELECT auth.uid())
    AND EXISTS (
        SELECT 1
        FROM public.profiles AS utilisateur
        WHERE utilisateur.id = (SELECT auth.uid())
          AND utilisateur.role = 'parrain'
          AND utilisateur.valide = TRUE
    );

REVOKE ALL ON public.filleuls_du_parrain
FROM PUBLIC, anon, authenticated;

GRANT SELECT ON public.filleuls_du_parrain TO authenticated;
